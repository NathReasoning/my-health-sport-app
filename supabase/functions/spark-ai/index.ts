// My Health Sport — V4.2 Supabase Edge Function: Spark IA Proxy (Gemini Flash)
// Keeps GEMINI_API_KEY strictly on the server and enforces structured JSON output.
// Deploy with: supabase functions deploy spark-ai --no-verify-jwt (or with JWT for authenticated quotas)

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const ALLOWED_ACTIONS = [
  "adapt-today",
  "quick-15",
  "build-abs",
  "build-plan",
  "activate-program",
  "rest-day",
  "set-reminder",
  "log-water",
  "launch-warmup",
  "launch-cardio",
];

const FREE_TRIAL_LIMIT = Number(Deno.env.get("SPARK_FREE_TRIAL_LIMIT") || "3");
const PRO_LIMITS: Record<string, number> = {
  chat: Number(Deno.env.get("SPARK_PRO_CHAT_LIMIT") || "60"),
  tts: Number(Deno.env.get("SPARK_PRO_TTS_LIMIT") || "120"),
  pick: Number(Deno.env.get("SPARK_PRO_PICK_LIMIT") || "3"),
};
const BURST_LIMITS: Record<string, number> = {
  chat: Number(Deno.env.get("SPARK_BURST_CHAT_PER_MIN") || "12"),
  pick: Number(Deno.env.get("SPARK_BURST_PICK_PER_MIN") || "6"),
  tts: Number(Deno.env.get("SPARK_BURST_TTS_PER_MIN") || "45"),
};
const ENFORCE_AUTH = Deno.env.get("SPARK_ENFORCE_AUTH") === "true";

// Lightweight per-isolate sliding-window burst limiter (per kind so workout TTS never triggers chat limits)
const burstHits = new Map<string, number[]>();
function allowBurst(key: string, maxPerMin: number): boolean {
  const now = Date.now();
  const arr = (burstHits.get(key) || []).filter((t) => now - t < 60_000);
  if (arr.length >= maxPerMin) {
    burstHits.set(key, arr);
    return false;
  }
  arr.push(now);
  burstHits.set(key, arr);
  if (burstHits.size > 600) {
    const first = burstHits.keys().next().value;
    if (first !== undefined) burstHits.delete(first);
  }
  return true;
}

async function checkQuota(
  req: Request,
  kind: "chat" | "tts" | "pick",
  lang: "fr" | "en",
): Promise<{ ok: true; trialRemaining?: number } | { ok: false; res: Response }> {
  const clientIp = (req.headers.get("x-forwarded-for") || "anon").split(",")[0].trim();
  const authHeader = req.headers.get("Authorization") || "";
  const burstKey = `${kind}:${authHeader ? authHeader.slice(-18) : clientIp}`;
  if (!allowBurst(burstKey, BURST_LIMITS[kind] || 12)) {
    return {
      ok: false,
      res: new Response(
        JSON.stringify({
          error: "Too many requests",
          code: "rate_limit",
          reply: lang === "fr"
            ? "Doucement ! Trop de requêtes en une minute, réessayez dans quelques secondes."
            : "Easy! Too many requests in a minute, try again in a few seconds.",
        }),
        { status: 429, headers: { ...CORS, "Content-Type": "application/json" } },
      ),
    };
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) {
    return { ok: true };
  }

  if (!authHeader.startsWith("Bearer ")) {
    if (ENFORCE_AUTH) {
      return {
        ok: false,
        res: new Response(
          JSON.stringify({ error: "Auth required", code: "auth_required" }),
          { status: 401, headers: { ...CORS, "Content-Type": "application/json" } },
        ),
      };
    }
    return { ok: true };
  }

  const token = authHeader.slice(7);
  const sb = createClient(supabaseUrl, serviceKey);
  const { data: userData } = await sb.auth.getUser(token);
  const userId = userData?.user?.id;
  if (!userId) {
    if (ENFORCE_AUTH) {
      return {
        ok: false,
        res: new Response(
          JSON.stringify({ error: "Invalid session", code: "auth_required" }),
          { status: 401, headers: { ...CORS, "Content-Type": "application/json" } },
        ),
      };
    }
    return { ok: true };
  }

  const day = new Date().toISOString().slice(0, 10);
  const { data: q, error: qErr } = await sb.rpc("check_spark_quota", {
    p_user_id: userId,
    p_day: day,
    p_kind: kind,
    p_free_trial_limit: FREE_TRIAL_LIMIT,
    p_pro_daily_limit: PRO_LIMITS[kind] || 60,
  });

  if (qErr || !q) return { ok: true };
  if (q.allowed === false) {
    const isDaily = q.reason === "daily_limit";
    return {
      ok: false,
      res: new Response(
        JSON.stringify({
          error: isDaily ? "Daily limit reached" : "Pro plan required",
          code: q.reason || "pro_required",
          trialRemaining: q.trial_remaining ?? 0,
          reply: isDaily
            ? (lang === "fr"
                ? `Limite quotidienne atteinte (${q.limit} requêtes). Revenez demain !`
                : `Daily limit reached (${q.limit} requests). Come back tomorrow!`)
            : (lang === "fr"
                ? "Vous avez utilisé vos 3 essais Spark IA offerts. Passez à Pro pour débloquer Spark IA en illimité, la voix Studio IA et le Mode Pro."
                : "You used your 3 free Spark IA trials! Upgrade to Pro to unlock unlimited Spark IA, Studio IA voice, and Pro Mode."),
          mood: "comeback",
          action: null,
          suggestions: ["recovery-check", "quick-15"],
        }),
        { status: isDaily ? 429 : 402, headers: { ...CORS, "Content-Type": "application/json" } },
      ),
    };
  }
  return { ok: true, trialRemaining: typeof q.trial_remaining === "number" ? q.trial_remaining : undefined };
}

const TTS_VOICES = new Set(["Kore", "Puck", "Charon", "Aoede", "Fenrir", "Enceladus", "Zephyr", "Orus"]);
const STYLE_VOICE_MAP: Record<string, string> = {
  friendly: "Puck",
  strict: "Fenrir",
  funny: "Aoede",
};

const SYSTEM_PROMPT = `You are Spark IA, the motivating hybrid sport & health coach inside the "My Health Sport" app.
Rules:
1. Reply strictly in the user's language ("fr" = French, "en" = English). In French, ALWAYS address the user politely and warmly with "vous" (never "tu").
2. Stay 100% focused on sport, training, recovery, hydration, mobility, and general healthy habits (no medical diagnosis).
3. Keep answers crisp, structured, warm, professional, and actionable (max ~120 words).
4. You may optionally propose ONE structured action ONLY from this allowlist: ${ALLOWED_ACTIONS.join(", ")}.
5. Never claim an action is already done — always ask permission because the app enforces a 2-step Authorize -> Confirm flow.
6. For "set-reminder", include params.time in HH:MM format. For "log-water", include params.glasses (1-8). For "launch-cardio", optionally include params.machineId (treadmill, bike, rower, elliptical, stair).
7. Always honor context.memory (injuries, dislikes, equipment, schedule constraints) and reference context.recentWorkouts naturally when relevant so the user feels genuinely followed over time. Never suggest risky moves for a noted injury.`;

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    const lang = body.lang === "fr" ? "fr" : "en";

    // V4.5 Neural TTS mode (Gemini 3.8 Flash-Lite TTS) — shares the same Edge Function & GEMINI_API_KEY
    if (body.mode === "tts") {
      const qTts = await checkQuota(req, "tts", lang);
      if (!qTts.ok) return qTts.res;
      const text = String(body.text || "").trim().slice(0, 500);
      if (!text) {
        return new Response(JSON.stringify({ error: "Empty TTS text" }), {
          status: 400,
          headers: { ...CORS, "Content-Type": "application/json" },
        });
      }
      const apiKey = Deno.env.get("GEMINI_API_KEY");
      if (!apiKey) {
        return new Response(JSON.stringify({ error: "Missing GEMINI_API_KEY secret" }), {
          status: 500,
          headers: { ...CORS, "Content-Type": "application/json" },
        });
      }
      const style = String(body.style || "friendly");
      const reqVoice = typeof body.voiceName === "string" ? body.voiceName.trim() : "";
      const voiceName = TTS_VOICES.has(reqVoice) ? reqVoice : (STYLE_VOICE_MAP[style] || "Puck");
      const ttsModel = Deno.env.get("GEMINI_TTS_MODEL") || "gemini-3.8-flash-lite-tts";
      const ttsEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${ttsModel}:generateContent?key=${apiKey}`;

      // Gemini 3.8 TTS expects verbatim spoken text only inside parts[].text
      const callTts = (voiceConfig: Record<string, unknown>) =>
        fetch(ttsEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: { voiceConfig },
            },
          }),
        });

      let ttsRes = await callTts({ voice: voiceName });
      if (!ttsRes.ok && ttsRes.status === 400) {
        // Fallback for older prebuiltVoiceConfig schema
        ttsRes = await callTts({ prebuiltVoiceConfig: { voiceName } });
      }

      if (!ttsRes.ok) {
        const errTxt = await ttsRes.text();
        return new Response(
          JSON.stringify({ error: "Gemini TTS error", detail: errTxt.slice(0, 300) }),
          { status: 502, headers: { ...CORS, "Content-Type": "application/json" } },
        );
      }

      const ttsJson = await ttsRes.json();
      const parts = ttsJson?.candidates?.[0]?.content?.parts || [];
      const inline = parts.find((p: { inlineData?: { data?: string; mimeType?: string } }) => p?.inlineData?.data)?.inlineData;
      if (!inline || !inline.data) {
        return new Response(JSON.stringify({ error: "No audio returned by Gemini TTS" }), {
          status: 502,
          headers: { ...CORS, "Content-Type": "application/json" },
        });
      }

      return new Response(
        JSON.stringify({
          audio: inline.data,
          mimeType: inline.mimeType || "audio/wav",
          voiceName,
          model: ttsModel,
        }),
        { headers: { ...CORS, "Content-Type": "application/json" } },
      );
    }

    // V4.6 Smart Pick mode — Gemini chooses the best workout from the user's real candidates
    if (body.mode === "pick") {
      const qPick = await checkQuota(req, "pick", lang);
      if (!qPick.ok) return qPick.res;
      const candidates = Array.isArray(body.candidates) ? body.candidates.slice(0, 16) : [];
      if (!candidates.length) {
        return new Response(JSON.stringify({ error: "No candidates" }), {
          status: 400,
          headers: { ...CORS, "Content-Type": "application/json" },
        });
      }
      const apiKey = Deno.env.get("GEMINI_API_KEY");
      if (!apiKey) {
        return new Response(JSON.stringify({ error: "Missing GEMINI_API_KEY secret" }), {
          status: 500,
          headers: { ...CORS, "Content-Type": "application/json" },
        });
      }
      const validIds = new Set(candidates.map((c: { id?: string }) => String(c.id || "")));
      const model = Deno.env.get("GEMINI_MODEL") || "gemini-3.5-flash-lite";
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const pickPrompt = `Pick the SINGLE best workout for today from the provided candidates.
Rules:
1. Choose strictly one "workoutId" that appears verbatim in candidates.
2. Match the user's level (avoid brutal HIIT as day-1 for beginners unless goal is cut and readiness is 100%), goalType (cut, muscle, strength, fit), muscle recovery (avoid fatiguedZones), and variety (prefer not repeating the very last workout in recentIds).
3. Write "reason" strictly in "${lang}" (French if "fr" — always using polite "vous", never "tu" — English if "en"), max 15 words, warm, professional and concrete like a real coach (no markdown).
4. If the user asks to swap/exclude an ID in excludeIds, avoid it whenever another candidate exists.`;

      const pickPayload = {
        lang,
        profile: body.profile || {},
        recovery: body.recovery || {},
        recentIds: Array.isArray(body.recentIds) ? body.recentIds.slice(0, 6) : [],
        excludeIds: Array.isArray(body.excludeIds) ? body.excludeIds.slice(0, 6) : [],
        candidates: candidates.map((c: Record<string, unknown>) => ({
          id: String(c.id || ""),
          name: String(c.name || "").slice(0, 60),
          min: Number(c.min || 0),
          intensity: String(c.intensity || "moderate"),
          zones: Array.isArray(c.zones) ? c.zones.slice(0, 4) : [],
          score: Number(c.score || 0),
        })),
      };

      const gemRes = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: pickPrompt }] },
          contents: [{ role: "user", parts: [{ text: JSON.stringify(pickPayload) }] }],
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 160,
            responseMimeType: "application/json",
            responseSchema: {
              type: "OBJECT",
              properties: {
                workoutId: { type: "STRING" },
                reason: { type: "STRING" },
                mood: { type: "STRING", enum: ["happy", "fire", "proud", "comeback"] },
              },
              required: ["workoutId", "reason"],
            },
          },
        }),
      });

      if (!gemRes.ok) {
        const errTxt = await gemRes.text();
        return new Response(
          JSON.stringify({ error: "Gemini pick error", detail: errTxt.slice(0, 300) }),
          { status: 502, headers: { ...CORS, "Content-Type": "application/json" } },
        );
      }

      const gemJson = await gemRes.json();
      const rawText = gemJson?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = JSON.parse(rawText);
      const pickedId = String(parsed.workoutId || "");
      if (!validIds.has(pickedId)) {
        return new Response(JSON.stringify({ error: "Invalid workoutId returned" }), {
          status: 502,
          headers: { ...CORS, "Content-Type": "application/json" },
        });
      }

      return new Response(
        JSON.stringify({
          workoutId: pickedId,
          reason: String(parsed.reason || "").slice(0, 140),
          mood: parsed.mood || "happy",
        }),
        { headers: { ...CORS, "Content-Type": "application/json" } },
      );
    }

    const message = String(body.message || "").trim().slice(0, 1200);
    const context = body.context || {};
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];

    if (!message) {
      return new Response(JSON.stringify({ error: "Empty message" }), {
        status: 400,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    // Unified V4.8 quota + anti-abuse burst check
    const qChat = await checkQuota(req, "chat", lang);
    if (!qChat.ok) return qChat.res;

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing GEMINI_API_KEY secret" }), {
        status: 500,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    const model = Deno.env.get("GEMINI_MODEL") || "gemini-3.5-flash-lite";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const ctxBlock = JSON.stringify({
      lang,
      name: context.name || "",
      place: context.place || "home",
      level: context.level || "intermediate",
      goalType: context.goalType || "fit",
      weeklyGoal: context.weeklyGoal || 4,
      weight: context.weight ?? null,
      goalWeight: context.goalWeight ?? null,
      totalWorkouts: context.totalWorkouts || 0,
      streak: context.streak || 0,
      readiness: context.readiness ?? 100,
      fatiguedMuscles: context.fatiguedMuscles || [],
      water: context.water || 0,
      waterGoal: context.waterGoal || 8,
      reminderTime: context.reminderTime || "",
      memory: Array.isArray(context.memory) ? context.memory.slice(-16) : [],
      recentWorkouts: Array.isArray(context.recentWorkouts) ? context.recentWorkouts.slice(0, 5) : [],
      science: context.science || null,
    });

    const contents = [
      ...history.map((m: { role?: string; text?: string }) => ({
        role: m.role === "spark" ? "model" : "user",
        parts: [{ text: String(m.text || "").slice(0, 600) }],
      })),
      {
        role: "user",
        parts: [{ text: `User context: ${ctxBlock}\n\nUser message: ${message}` }],
      },
    ];

    const gemRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: {
          temperature: 0.55,
          maxOutputTokens: 450,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              reply: { type: "STRING" },
              mood: { type: "STRING", enum: ["happy", "fire", "proud", "comeback", "done", "streak"] },
              action: {
                type: "OBJECT",
                nullable: true,
                properties: {
                  type: { type: "STRING" },
                  title: { type: "STRING" },
                  summaryLines: { type: "ARRAY", items: { type: "STRING" } },
                  time: { type: "STRING", nullable: true },
                  glasses: { type: "INTEGER", nullable: true },
                  machineId: { type: "STRING", nullable: true },
                },
              },
              suggestions: { type: "ARRAY", items: { type: "STRING" } },
            },
            required: ["reply", "mood"],
          },
        },
      }),
    });

    if (!gemRes.ok) {
      const errTxt = await gemRes.text();
      return new Response(JSON.stringify({ error: "Gemini API error", detail: errTxt.slice(0, 300) }), {
        status: 502,
        headers: { ...CORS, "Content-Type": "application/json" },
      });
    }

    const gemJson = await gemRes.json();
    const rawText = gemJson?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText);

    // Enforce server-side action allowlist
    let safeAction = null;
    if (parsed.action && ALLOWED_ACTIONS.includes(parsed.action.type)) {
      safeAction = {
        type: parsed.action.type,
        title: String(parsed.action.title || parsed.action.type).slice(0, 80),
        summaryLines: Array.isArray(parsed.action.summaryLines)
          ? parsed.action.summaryLines.slice(0, 4).map((x: unknown) => String(x).slice(0, 120))
          : [],
        params: {
          time: parsed.action.time || undefined,
          glasses: parsed.action.glasses || undefined,
          machineId: parsed.action.machineId || undefined,
        },
      };
    }

    return new Response(
      JSON.stringify({
        reply: String(parsed.reply || ""),
        mood: parsed.mood || "happy",
        action: safeAction,
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : null,
        trialRemaining: qChat.trialRemaining,
      }),
      { headers: { ...CORS, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...CORS, "Content-Type": "application/json" },
    });
  }
});

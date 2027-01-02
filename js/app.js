/* My Health Sport — app logic */
(function () {
  'use strict';

  const EX = window.EXERCISES;
  const PRESETS = window.PRESETS;
  const RANKS = window.RANKS;
  const COACH_LINES = window.COACH_LINES;
  const T = window.I18N.T, L = window.I18N.L, LANG = window.I18N.lang;
  const LOC = LANG === 'fr' ? 'fr-FR' : 'en-US';
  const U = window.UNITS;
  const SCI = window.SCIENCE;
  window.I18N.localizeData(EX, RANKS);

  /* ================= helpers ================= */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 10);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dk = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const mmss = (s) => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const fmtNum = (n) => Math.round(n).toLocaleString(LOC);

  const I = window.ICONS || {};
  const ic = (k, cls) => '<span class="ic' + (cls ? ' ' + cls : '') + '">' + (I[k] || '') + '</span>';
  const rankIcon = (idx) => ic(['sprout', 'flameDt', 'boltDt', 'shield', 'award', 'crown'][idx] || 'sprout', 'ic-accent ic-gap');
  const PROG_IC_MAP = { 'fit-4w': 'sprout', 'home-muscle-6w': 'muscle', 'burn-4w': 'flameDt', 'muscle-6w': 'barbell', 'core-3w': 'boltDt', 'upper-lower-6w': 'muscle', 'hybrid-cut-4w': 'flameDt', 'cardio-engine-4w': 'heartPulse' };
  const progIcon = (id) => I[PROG_IC_MAP[id] || 'boltDt'] || I.boltDt;
  const infoBtn = (k, cls) => '<button type="button" class="sci-info-btn' + (cls ? ' ' + cls : '') + '" data-action="sciInfo" data-k="' + esc(k) + '" aria-label="' + L('Formula info', 'Formule') + '">' + I.info + '</button>';
  function recSummary(rec) {
    const hasFat = rec.zoneList.some((z) => z.status === 'fatigued');
    if (rec.overall < 50) return { cls: 'is-fat', lbl: L('Fatigued', 'Fatigué') };
    if (hasFat) return { cls: 'is-rec', lbl: L('Partial', 'Partiel') };
    if (rec.overall < 75) return { cls: 'is-rec', lbl: L('Recovering', 'Récup.') };
    return { cls: 'is-fresh', lbl: L('Ready', 'Prêt') };
  }

  /* ================= state ================= */
  const KEY = 'mhs.v1';
  function defaults() {
    return {
      onboarded: false,
      tab: 'today',
      place: 'home',
      profile: { name: '', weight: 75, goalWeight: 70, weeklyGoal: 4, height: 175, age: 25, sex: 'unspecified', bio: '', avatar: '', goalType: 'fit', level: 'intermediate', equipment: 'bodyweight', waterGoal: 8, waterGoalAuto: true },
      settings: { voice: true, voiceMode: 'ai', lang: LANG, voiceLang: LANG, voiceName: '', rate: 1, sounds: true, haptics: true, defaultRest: 45, restAuto: true, coachStyle: 'friendly', musicUrl: '', musicSource: '', spotifyUrl: '', youtubeUrl: '', musicVol: 0.8, musicWaves: true, theme: 'default', outfit: 'none', reminderTime: '', proMode: false, figStyle: 'anatomy', units: U ? U.detect() : 'metric', sparkFab: true, sparkFabPos: null, sparkAiUrl: '', sparkAiKey: '', devHash: '', autoCloudBackup: true },
      workouts: clone(PRESETS),
      history: [],
      weights: [],
      xp: 0,
      freezes: 1,
      frozenDays: [],
      water: {},
      quests: {},
      measurements: [],
      plan: {},
      prs: {},
      program: null,
      customPrograms: [],
      customExercises: [],
      lastPerf: {},
      soreness: {},
      checkins: {},
      challenges: {},
      sparkChat: [],
      sparkMemory: [],
      planTier: 'free',
      aiTrialUsed: 0,
      v3PresetsAdded: true,
      v58PresetsAdded: true
    };
  }
  function load() {
    const d = defaults();
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s === 'object') {
        const out = Object.assign(d, s, {
          profile: Object.assign(d.profile, s.profile || {}),
          settings: Object.assign(d.settings, s.settings || {}),
          water: s.water || {},
          quests: s.quests || {},
          frozenDays: Array.isArray(s.frozenDays) ? s.frozenDays : [],
          measurements: Array.isArray(s.measurements) ? s.measurements : [],
          plan: s.plan && typeof s.plan === 'object' ? s.plan : {},
          prs: s.prs && typeof s.prs === 'object' ? s.prs : {},
          program: s.program && typeof s.program === 'object' ? s.program : null,
          customPrograms: Array.isArray(s.customPrograms) ? s.customPrograms : [],
          customExercises: Array.isArray(s.customExercises) ? s.customExercises : [],
          lastPerf: s.lastPerf && typeof s.lastPerf === 'object' ? s.lastPerf : {},
          soreness: s.soreness && typeof s.soreness === 'object' ? s.soreness : {},
          checkins: s.checkins && typeof s.checkins === 'object' ? s.checkins : {},
          challenges: s.challenges && typeof s.challenges === 'object' ? s.challenges : {},
          sparkChat: Array.isArray(s.sparkChat) ? s.sparkChat.slice(-40) : [],
          sparkMemory: Array.isArray(s.sparkMemory) ? s.sparkMemory.slice(-24) : [],
          planTier: s.planTier === 'pro' ? 'pro' : 'free',
          aiTrialUsed: clamp(parseInt(s.aiTrialUsed, 10) || 0, 0, 999)
        });
        out.profile.waterGoal = clamp(Math.round(out.profile.waterGoal) || 8, 4, 20);
        out.profile.waterGoalAuto = out.profile.waterGoalAuto !== false;
        if (out.profile.sex !== 'male' && out.profile.sex !== 'female') out.profile.sex = 'unspecified';
        if (out.profile.equipment !== 'bodyweight' && out.profile.equipment !== 'dumbbells' && out.profile.equipment !== 'gym') out.profile.equipment = out.place === 'gym' ? 'gym' : 'bodyweight';
        const st = out.settings;
        st.proMode = !!st.proMode;
        st.haptics = st.haptics !== false;
        st.restAuto = st.restAuto !== false;
        st.autoCloudBackup = st.autoCloudBackup !== false;
        st.sparkFab = st.sparkFab !== false;
        if (!st.sparkFabPos || typeof st.sparkFabPos !== 'object' || (st.sparkFabPos.side !== 'left' && st.sparkFabPos.side !== 'right') || !Number.isFinite(Number(st.sparkFabPos.y))) {
          st.sparkFabPos = null;
        }
        if (st.figStyle !== 'classic' && st.figStyle !== 'anatomy') st.figStyle = 'anatomy';
        if (st.units !== 'metric' && st.units !== 'imperial') st.units = U ? U.detect() : 'metric';
        if (st.theme === 'violet') st.theme = 'emerald';
        if (st.musicUrl) {
          if (!st.spotifyUrl && /spotify\.com/i.test(st.musicUrl)) st.spotifyUrl = st.musicUrl;
          else if (!st.youtubeUrl && /youtu(\.be|be\.com)/i.test(st.musicUrl)) st.youtubeUrl = st.musicUrl;
        }
        if (!st.musicSource) {
          st.musicSource = st.spotifyUrl ? 'spotify' : st.youtubeUrl ? 'youtube' : 'local';
        }
        if (st.musicWaves === undefined) st.musicWaves = true;
        if (typeof st.musicVol !== 'number' || isNaN(st.musicVol)) st.musicVol = 0.8;
        if (!s.v3PresetsAdded && Array.isArray(out.workouts)) {
          const have = new Set(out.workouts.map((w) => w.id));
          PRESETS.forEach((pr) => { if (!have.has(pr.id)) out.workouts.push(clone(pr)); });
          out.v3PresetsAdded = true;
        }
        if (!s.v58PresetsAdded && Array.isArray(out.workouts)) {
          const have = new Set(out.workouts.map((w) => w.id));
          PRESETS.forEach((pr) => { if (!have.has(pr.id)) out.workouts.push(clone(pr)); });
          const legacyUpper = out.workouts.find((w) => w.id === 'home-upper');
          const freshUpper = PRESETS.find((w) => w.id === 'home-upper');
          if (legacyUpper && freshUpper && Array.isArray(legacyUpper.items)) {
            const sig = legacyUpper.items.map((it) => it.ex).join(',');
            if (sig === 'pushup,chair-dip,mountain-climber,plank') {
              legacyUpper.items = clone(freshUpper.items);
            }
          }
          out.v58PresetsAdded = true;
        }
        return out;
      }
    } catch (e) { /* ignore */ }
    d.settings.musicSource = 'local';
    return d;
  }
  let S = load();
  S.settings.lang = LANG; S.settings.voiceLang = LANG;
  if (U) U.set(S.settings.units);
  if (window.SFX) window.SFX.configure({ sounds: () => S.settings.sounds !== false, haptics: () => S.settings.haptics !== false });
  if (window.FIG && window.FIG.setStyle) window.FIG.setStyle(S.settings.figStyle);
  let lastSaveWarnAt = 0;
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {
      const now = Date.now();
      if (now - lastSaveWarnAt > 15000) {
        lastSaveWarnAt = now;
        try {
          if (typeof toast === 'function') {
            toast(L('Local storage full — please export a backup.', 'Stockage local plein — exportez une sauvegarde.'));
          }
        } catch (err) { /* ignore */ }
      }
    }
  }

  function syncCustomExercises() {
    Object.keys(EX).forEach((k) => { if (k.indexOf('custom-') === 0) delete EX[k]; });
    const grpLabel = {
      cardio: L('Cardio', 'Cardio'),
      legs: L('Legs', 'Jambes'),
      upper: L('Upper body', 'Haut du corps'),
      core: L('Core', 'Gainage'),
      mobility: L('Mobility', 'Mobilité')
    };
    (S.customExercises || []).forEach((c) => {
      if (!c || !c.id || !c.name) return;
      const calcMode = c.calcMode === 'none' ? 'none' : 'estimated';
      const intMet = c.intensity === 'light' ? 3.5 : c.intensity === 'hard' ? 8.0 : 5.5;
      EX[c.id] = {
        name: c.name,
        place: c.place || 'both',
        group: c.group || 'upper',
        muscles: (c.muscles || grpLabel[c.group] || L('Custom', 'Perso')) + (calcMode === 'none' ? ' · ' + L('Free', 'Libre') : ' · ~'),
        type: c.type === 'time' ? 'time' : 'reps',
        value: c.value || (c.type === 'time' ? 30 : 10),
        anim: c.anim || 'squat',
        met: calcMode === 'none' ? 0 : (c.met || intMet),
        calcMode,
        intensity: c.intensity || 'mod',
        equip: !!c.equip,
        kg: c.equip ? (c.kg || 0) : 0,
        cues: c.cue ? [c.cue] : [L('Control each rep and breathe steadily.', 'Contrôle chaque rep et respire régulièrement.')],
        custom: true
      };
    });
  }
  syncCustomExercises();

  /* ================= derived data ================= */
  const workSec = (it) => (it.type === 'time' ? it.value : it.value * 3);

  function estimate(w) {
    const kg = S.profile.weight || 75;
    let sec = 0, kcal = 0;
    w.items.forEach((it) => {
      const ex = EX[it.ex]; if (!ex) return;
      const ws = workSec(it) * it.sets;
      const rs = it.rest * it.sets;
      sec += ws + rs;
      if (ex.calcMode !== 'none' && ex.met > 0) {
        kcal += (ex.met * kg * ws) / 3600 + (2 * kg * rs) / 3600;
      }
    });
    const r = w.rounds || 1;
    return { min: Math.max(1, Math.round((sec * r + 10) / 60)), kcal: Math.round(kcal * r) };
  }

  function musclesOf(w) {
    const set = [];
    w.items.forEach((it) => {
      const ex = EX[it.ex]; if (!ex) return;
      ex.muscles.split(' · ').forEach((m) => { if (set.indexOf(m) < 0) set.push(m); });
    });
    return set.slice(0, 3);
  }

  const placeWorkouts = () => S.workouts.filter((w) => !w.kind && (w.place === S.place || (S.place === 'home' && S.profile && S.profile.equipment === 'dumbbells' && (w.id === 'gym-legs' || w.id === 'gym-full'))));
  const mobilityWorkouts = () => S.workouts.filter((w) => w.kind === 'warmup' || w.kind === 'stretch');
  const todayDow = () => (new Date().getDay() + 6) % 7;
  const FULL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const SHORT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  function lastDone(id) {
    const h = S.history.find((x) => x.workoutId === id);
    return h ? new Date(h.date).getTime() : 0;
  }

  let smartPickIdx = 0;
  let smartPickInflight = '';
  let restOverride = false;

  const GOAL_REST_MAP = { cut: 30, fit: 45, muscle: 75, strength: 120 };
  function recommendedRest(goalType) {
    return GOAL_REST_MAP[goalType] || 45;
  }

  function effectiveWaterGoal() {
    const ws = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date));
    const curW = ws.length ? ws[ws.length - 1].kg : (S.profile.weight || 75);
    const todayMin = (S.history || [])
      .filter((h) => h.day === dk() && h.kind !== 'warmup' && h.kind !== 'stretch')
      .reduce((a, h) => a + (h.duration || 0) / 60, 0);
    const baseManual = clamp(Math.round(S.profile.waterGoal) || 8, 4, 20);
    if (SCI && typeof SCI.waterRec === 'function') {
      const wr = SCI.waterRec(curW, todayMin);
      const baseWr = SCI.waterRec(curW, 0);
      const extra = Math.max(0, wr.glasses - baseWr.glasses);
      if (S.profile.waterGoalAuto !== false) {
        return { glasses: wr.glasses, baseGlasses: baseWr.glasses, extra, auto: true, totalL: wr.totalL, recGlasses: wr.glasses };
      }
      return { glasses: baseManual, baseGlasses: baseManual, extra: 0, auto: false, totalL: Math.round(baseManual * 0.25 * 100) / 100, recGlasses: wr.glasses };
    }
    return { glasses: baseManual, baseGlasses: baseManual, extra: 0, auto: false, totalL: Math.round(baseManual * 0.25 * 100) / 100, recGlasses: baseManual };
  }

  function recentWorkoutIds(n) {
    const out = [];
    const hist = (S.history || []).slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    for (let i = 0; i < hist.length && out.length < (n || 5); i++) {
      const id = hist[i].workoutId;
      if (id && out[out.length - 1] !== id) out.push(id);
    }
    return out;
  }

  function smartPickContext(rec) {
    const recentIds = recentWorkoutIds(5);
    const lastW = recentIds.length ? S.workouts.find((w) => w.id === recentIds[0]) : null;
    const lastZones = (lastW && window.RECOVERY && window.RECOVERY.workoutZones)
      ? Object.keys(window.RECOVERY.workoutZones(lastW, EX) || {}).filter((k) => window.RECOVERY.workoutZones(lastW, EX)[k] >= 0.45)
      : [];
    const lastDoneMap = {};
    placeWorkouts().forEach((w) => { lastDoneMap[w.id] = lastDone(w.id); });
    return {
      goalType: (S.profile && S.profile.goalType) || 'fit',
      level: (S.profile && S.profile.level) || 'intermediate',
      recentIds,
      lastZones,
      lastDoneMap,
      fatigueKey: (rec && Array.isArray(rec.fatiguedZones) ? rec.fatiguedZones.map((z) => z.id).sort().join(',') : '')
    };
  }

  function smartPickCacheKey(ctx) {
    return dk() + '|' + S.place + '|' + ctx.goalType + '|' + ctx.level + '|' + ctx.fatigueKey + '|' + (ctx.recentIds[0] || '');
  }

  function suggestedRanked(rec) {
    const list = placeWorkouts().filter((w) => w.items.length);
    if (!list.length) return [];
    if (window.RECOVERY && typeof window.RECOVERY.smartRank === 'function') {
      const r = rec || getRecovery();
      return window.RECOVERY.smartRank(list, smartPickContext(r), r, EX);
    }
    return list.slice().sort((a, b) => lastDone(a.id) - lastDone(b.id)).map((w) => ({
      workout: w, score: 50, intensity: 'moderate', zones: [], analysis: null, reasonEn: '', reasonFr: ''
    }));
  }

  function maybeFetchGeminiPick(ranked, rec, forceSwap, excludeIds) {
    if (!isProUser()) return;
    if (!ranked || ranked.length < 2) return;
    if (typeof syncSparkAICloud === 'function') syncSparkAICloud();
    if (!window.SPARK_AI || typeof window.SPARK_AI.pickTodayAsync !== 'function' || !window.SPARK_AI.isCloudReady()) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const ctx = smartPickContext(rec);
    const cacheKey = smartPickCacheKey(ctx);
    const cached = S.smartPickCache;
    if (!forceSwap && cached && cached.key === cacheKey && cached.workoutId) return;
    const inflightKey = cacheKey + (forceSwap ? '|swap|' + (excludeIds || []).join(',') : '');
    if (smartPickInflight === inflightKey) return;
    smartPickInflight = inflightKey;

    const payload = {
      lang: LANG,
      profile: {
        level: ctx.level,
        goalType: ctx.goalType,
        place: S.place,
        weeklyGoal: (S.profile && S.profile.weeklyGoal) || 4
      },
      recovery: {
        overall: rec ? rec.overall : 100,
        fatiguedZones: rec && Array.isArray(rec.fatiguedZones) ? rec.fatiguedZones.map((z) => ({ id: z.id, readiness: z.readiness })) : []
      },
      recentIds: ctx.recentIds,
      excludeIds: Array.isArray(excludeIds) ? excludeIds.slice(0, 6) : [],
      candidates: ranked.slice(0, 12).map((r) => ({
        id: r.workout.id,
        name: r.workout.name,
        min: estimate(r.workout).min,
        intensity: r.intensity,
        zones: r.zones,
        score: r.score
      }))
    };

    window.SPARK_AI.pickTodayAsync(payload).then((res) => {
      if (smartPickInflight === inflightKey) smartPickInflight = '';
      if (!res || !res.workoutId) return;
      S.smartPickCache = {
        key: cacheKey,
        workoutId: res.workoutId,
        reason: res.reason || '',
        mood: res.mood || 'happy',
        ts: Date.now()
      };
      smartPickIdx = 0;
      save();
      if (S.tab === 'today' && !activeModalOpen()) render(true);
    }).catch(() => {
      if (smartPickInflight === inflightKey) smartPickInflight = '';
    });
  }

  function activeModalOpen() {
    return !!document.querySelector('.modal.open, .sheet.open, #sai-modal.open, .player.open');
  }

  function suggestedMeta(rec) {
    const planned = S.plan && S.plan[todayDow()];
    if (planned === 'rest' && !restOverride) {
      const stW = S.workouts.find((w) => w.kind === 'stretch' && w.items.length);
      if (stW) {
        const rList = suggestedRanked(rec || getRecovery());
        return {
          workout: stW,
          source: 'rest',
          reason: L('Planned rest day — active recovery protects gains', 'Jour de repos prévu — récup active idéale'),
          canSwap: rList.length > 0,
          ranked: rList
        };
      }
    }
    if (planned && planned !== 'rest') {
      const pw = S.workouts.find((w) => w.id === planned && w.items.length);
      if (pw) return { workout: pw, source: 'plan', reason: L('Scheduled in your weekly plan', 'Prévue dans votre planning de la semaine'), canSwap: false, ranked: [] };
    }
    if (S.program && window.PROGRAMS) {
      const pr = window.PROGRAMS.progress(S.program, S.customPrograms);
      if (pr && !pr.finished && pr.nextWorkoutId) {
        const nw = S.workouts.find((w) => w.id === pr.nextWorkoutId && w.items.length);
        if (nw) return { workout: nw, source: 'program', reason: L('Next session in your active program', 'Prochaine séance de votre programme actif'), canSwap: false, ranked: [] };
      }
    }
    const r = rec || getRecovery();
    const ranked = suggestedRanked(r);
    if (!ranked.length) return { workout: null, source: 'none', reason: '', canSwap: false, ranked: [] };

    const ctx = smartPickContext(r);
    const cacheKey = smartPickCacheKey(ctx);
    const cached = S.smartPickCache;
    if (smartPickIdx === 0 && cached && cached.key === cacheKey && cached.workoutId) {
      const cw = ranked.find((x) => x.workout.id === cached.workoutId);
      if (cw) {
        return {
          workout: cw.workout,
          source: 'ai',
          reason: cached.reason || (LANG === 'fr' ? cw.reasonFr : cw.reasonEn),
          canSwap: ranked.length > 1,
          ranked
        };
      }
    }
    const idx = ((smartPickIdx % ranked.length) + ranked.length) % ranked.length;
    const item = ranked[idx];
    return {
      workout: item.workout,
      source: 'local',
      reason: LANG === 'fr' ? item.reasonFr : item.reasonEn,
      canSwap: ranked.length > 1,
      ranked
    };
  }

  function suggested() {
    return suggestedMeta().workout;
  }

  const daySet = () => new Set(S.history.map((h) => h.day).concat(S.frozenDays || []));

  function checkAutoFreeze() {
    if (!S.freezes || S.freezes <= 0) return;
    const set = daySet();
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yk = dk(y);
    const b = new Date(); b.setDate(b.getDate() - 2);
    const bk = dk(b);
    if (!set.has(yk) && set.has(bk)) {
      S.frozenDays.push(yk);
      S.freezes = Math.max(0, S.freezes - 1);
      save();
      setTimeout(() => toast('❄️ Streak Freeze saved your streak!'), 700);
    }
  }

  function streak() {
    const set = daySet();
    const d = new Date();
    if (!set.has(dk(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (set.has(dk(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function bestStreak() {
    const days = Array.from(daySet()).sort();
    let best = 0, cur = 0, prev = null;
    days.forEach((k) => {
      const t = new Date(k + 'T12:00:00').getTime();
      cur = prev && Math.round((t - prev) / 86400000) === 1 ? cur + 1 : 1;
      best = Math.max(best, cur);
      prev = t;
    });
    return best;
  }

  /* ================= V2: XP, Quests, Water, Mini Coach ================= */
  function rankInfo(xp) {
    xp = xp || 0;
    let idx = 0;
    for (let i = 0; i < RANKS.length; i++) if (xp >= RANKS[i].min) idx = i;
    const cur = RANKS[idx];
    const next = RANKS[idx + 1] || null;
    const pct = next ? clamp(Math.round(((xp - cur.min) / (next.min - cur.min)) * 100), 0, 100) : 100;
    return { idx, cur, next, pct, xp };
  }

  function addXP(pts, silent) {
    if (!pts) return false;
    const before = rankInfo(S.xp).idx;
    S.xp = (S.xp || 0) + pts;
    const after = rankInfo(S.xp);
    let leveled = false;
    if (after.idx > before) {
      leveled = true;
      S.freezes = Math.min(3, (S.freezes || 0) + 1);
      save();
      if (!silent) {
        fanfare();
        confetti();
        toast('Level up! ' + after.cur.icon + ' ' + after.cur.name + ' (+1 Freeze ❄️)');
      }
    } else {
      save();
    }
    return leveled;
  }

  function todayQuests() {
    const day = dk();
    if (!S.quests[day]) S.quests[day] = { workout: false, water: false, track: false, bonus: false };
    const q = S.quests[day];
    if (q.track === undefined) q.track = !!q.english; // V2 -> V3 migration
    return q;
  }

  function completeQuest(key) {
    const q = todayQuests();
    if (q[key]) return;
    q[key] = true;
    const lv = addXP(30, false);
    if (q.workout && q.water && q.track && !q.bonus) {
      q.bonus = true;
      const lv2 = addXP(50, false);
      if (!lv && !lv2) { if (window.SFX) window.SFX.success(); confetti(); toast('All 3 quests done! +80 XP 🔥'); }
    } else if (!lv) {
      if (window.SFX) window.SFX.success();
      toast('Quest complete! +30 XP ✨');
    }
    save();
  }

  const todayWater = () => S.water[dk()] || 0;

  let currentSparkText = '';

  function getRecovery() {
    return window.RECOVERY ? window.RECOVERY.compute(S, EX) : null;
  }

  function sparkCtx() {
    const plannedId = S.plan && S.plan[todayDow()];
    const isRestDay = plannedId === 'rest';
    const plannedW = (!isRestDay && plannedId) ? S.workouts.find((x) => x.id === plannedId) : null;
    const ws = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date));
    const curW = ws.length ? ws[ws.length - 1].kg : S.profile.weight;
    const rec = getRecovery();
    return {
      name: S.profile.name || '',
      lang: LANG,
      style: S.settings.coachStyle || 'friendly',
      outfit: S.settings.outfit || 'none',
      streak: streak(),
      todayDone: S.history.some((h) => h.day === dk()),
      quests: todayQuests(),
      water: todayWater(),
      waterGoal: clamp(Math.round(S.profile.waterGoal) || 8, 4, 20),
      weight: curW,
      goalWeight: S.profile.goalWeight,
      plannedName: plannedW ? T(plannedW.name) : '',
      isRestDay,
      rankIdx: rankInfo(S.xp).idx,
      totalWorkouts: S.history.length,
      hour: new Date().getHours(),
      hasWarmup: S.workouts.some((x) => x.kind === 'warmup'),
      hasStretch: S.workouts.some((x) => x.kind === 'stretch'),
      readiness: rec ? rec.overall : 100,
      fatiguedMuscles: rec ? rec.fatiguedZones.map((z) => window.RECOVERY.zoneLabel(z.id, LANG)) : [],
      recentTrigger: (rec && rec.recentTrigger) ? rec.recentTrigger.name : ''
    };
  }

  function coachState() {
    if (window.SPARK) return window.SPARK.state(sparkCtx());
    const todayDone = S.history.some((h) => h.day === dk());
    const st = streak();
    let mood = todayDone ? 'done' : st >= 2 ? 'streak' : (S.history.length > 0 && st === 0 ? 'comeback' : 'ready');
    const style = COACH_LINES[S.settings.coachStyle] ? S.settings.coachStyle : 'friendly';
    const pool = COACH_LINES[style][mood] || COACH_LINES.friendly.ready;
    const seed = Math.floor(Date.now() / 86400000) + S.history.length;
    const raw = pool[seed % pool.length];
    const fill = (s) => s.replace(/\{name\}/g, S.profile.name || L('Athlete', 'Athlète')).replace(/\{streak\}/g, st);
    return { mood, badge: L('Ready', 'Prêt'), text: fill(LANG === 'fr' ? raw.fr : raw.en), cta: null };
  }

  const THEMES = [
    { id: 'default', name: 'Ignition', xp: 0, sw: ['#ff5e3a', '#c8f53b'] },
    { id: 'titanium', name: 'Starship', xp: 0, sw: ['#38bdf8', '#e2e8f0'] },
    { id: 'ocean', name: 'Ocean', xp: 300, sw: ['#06b6d4', '#2dd4bf'] },
    { id: 'gold', name: 'Solar Gold', xp: 800, sw: ['#f59e0b', '#fde047'] },
    { id: 'emerald', name: 'Aurora', xp: 1600, sw: ['#10b981', '#a3e635'] },
    { id: 'crimson', name: 'Infrared', xp: 2800, sw: ['#fb4764', '#38bdf8'] }
  ];
  const OUTFITS = [
    { id: 'none', name: 'Classic', xp: 0, icon: I.flameDt },
    { id: 'headband', name: 'Headband', xp: 300, icon: I.band },
    { id: 'shades', name: 'Shades', xp: 800, icon: I.glasses },
    { id: 'cape', name: 'Hero Cape', xp: 1600, icon: I.shield },
    { id: 'crown', name: 'Crown', xp: 2800, icon: I.crown }
  ];

  function mascotSVG(mood) {
    if (window.SPARK) {
      return window.SPARK.svg(mood, { outfit: S.settings.outfit || 'none', rankIdx: rankInfo(S.xp).idx });
    }
    return '';
  }

  const DOW = LANG === 'fr' ? ['L', 'M', 'M', 'J', 'V', 'S', 'D'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  function mondayOf(d) {
    const m = new Date(d); m.setHours(0, 0, 0, 0);
    m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
    return m;
  }

  function weekInfo() {
    const now = new Date();
    const mon = mondayOf(now);
    const set = daySet();
    const labels = DOW;
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(mon); d.setDate(mon.getDate() + i);
      days.push({ l: labels[i], done: set.has(dk(d)), today: dk(d) === dk(now) });
    }
    let count = 0, min = 0, kcal = 0;
    S.history.forEach((h) => {
      if (new Date(h.date) >= mon) { count++; min += h.duration / 60; kcal += h.kcal; }
    });
    return { days, count, min: Math.round(min), kcal: Math.round(kcal) };
  }

  function totals() {
    let min = 0, kcal = 0;
    S.history.forEach((h) => { min += h.duration / 60; kcal += h.kcal; });
    return { total: S.history.length, min: Math.round(min), kcal: Math.round(kcal), best: bestStreak() };
  }

  function greeting() {
    if (S.history.some((h) => h.day === dk())) {
      return L('Workout crushed today', 'Séance validée aujourd’hui');
    }
    if (S.history.length > 0 && streak() === 0) {
      return L('Welcome back', 'Ravi de vous revoir');
    }
    const h = new Date().getHours();
    if (h < 5) return L('Late night session', 'Session nocturne');
    if (h < 12) return L('Good morning', 'Bonjour');
    if (h < 18) return L('Good afternoon', 'Bon après-midi');
    return L('Good evening', 'Bonsoir');
  }

  /* ================= audio & voice ================= */
  function initAudio() { if (window.SFX) window.SFX.init(); }
  function beep(freq, dur, vol) {
    if (!window.SFX) return;
    if (freq >= 1100) window.SFX.work();
    else window.SFX.tick(freq > 800 ? 1 : 2);
  }
  function fanfare() { if (window.SFX) window.SFX.fanfare(); }

  const VOICE = {
    en: {
      ready: 'Get ready. First up: {name}.',
      reps: '{name}. {set}{v} reps.',
      time: '{name}. {set}{v} seconds. Go!',
      setOf: 'Set {s} of {n}. ',
      half: 'Halfway there. Keep pushing!',
      ten: 'Ten seconds left.',
      rest: 'Rest, {secs} seconds. Next up: {name}.',
      done: 'Workout complete. Amazing job, {user}!',
      test: 'Hi {user}! I am your coach. Let\'s get fit this year.'
    },
    fr: {
      ready: 'Préparez-vous. On commence par : {name}.',
      reps: '{name}. {set}{v} répétitions.',
      time: '{name}. {set}{v} secondes. C\'est parti !',
      setOf: 'Série {s} sur {n}. ',
      half: 'À mi-chemin. Continuez !',
      ten: 'Plus que dix secondes.',
      rest: 'Repos, {secs} secondes. Ensuite : {name}.',
      done: 'Séance terminée. Bravo {user}, excellent travail !',
      test: 'Bonjour {user} ! Je suis votre coach. Ensemble, passons au niveau supérieur.'
    }
  };

  let voicesCache = [];
  function loadVoices() { try { voicesCache = window.speechSynthesis ? speechSynthesis.getVoices() : []; } catch (e) { voicesCache = []; } }
  if ('speechSynthesis' in window) {
    loadVoices();
    speechSynthesis.onvoiceschanged = () => { loadVoices(); if (window.__mhsReady && S.tab === 'settings' && !PL) render(true); };
  }

  function voicesFor(lang) {
    const pre = lang === 'fr' ? 'fr' : 'en';
    return voicesCache.filter((v) => v.lang && v.lang.replace('_', '-').toLowerCase().indexOf(pre) === 0);
  }
  function voiceScore(v, lang) {
    const n = v.name || '';
    let sc = 0;
    if (/natural|neural|online/i.test(n)) sc += 10;
    if (/premium|enhanced|améliorée|siri/i.test(n)) sc += 8;
    if (/google/i.test(n)) sc += 6;
    if (/amélie|amelie|thomas|audrey|denise|henri|samantha|daniel|karen|serena|aaron|nicky|jenny|guy|aria/i.test(n)) sc += 3;
    if (!v.localService) sc += 2;
    if (/espeak|compact|robot|novelty|bad news|bahh|bells|boing|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|fred|junior|kathy|ralph/i.test(n)) sc -= 20;
    const vl = v.lang.replace('_', '-').toLowerCase();
    if (lang === 'fr' && vl === 'fr-fr') sc += 2;
    if (lang === 'en' && (vl === 'en-us' || vl === 'en-gb')) sc += 2;
    return sc;
  }
  function pickVoice(lang) {
    const list = voicesFor(lang);
    if (!list.length) return null;
    if (S.settings.voiceName) {
      const chosen = list.find((v) => v.name === S.settings.voiceName);
      if (chosen) return chosen;
    }
    return list.slice().sort((a, b) => voiceScore(b, lang) - voiceScore(a, lang))[0];
  }

  let speechSeq = 0;

  function cancelSpeech() {
    speechSeq++;
    try {
      if (window.SPARK_AI && typeof window.SPARK_AI.stopAudio === 'function') window.SPARK_AI.stopAudio();
      if (window.NATIVE && typeof window.NATIVE.stopSpeak === 'function' && window.NATIVE.stopSpeak()) return;
      if ('speechSynthesis' in window) speechSynthesis.cancel();
    } catch (e) { /* ignore */ }
  }

  function speakDevice(text, lang) {
    if (window.NATIVE && typeof window.NATIVE.hasTTS === 'function' && window.NATIVE.hasTTS()) {
      window.NATIVE.speak(
        text,
        lang,
        S.settings.rate || 1,
        () => { if (window.MUSIC) window.MUSIC.duck(true); },
        () => { if (window.MUSIC) window.MUSIC.duck(false); }
      );
      return;
    }
    if (!('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'fr' ? 'fr-FR' : 'en-US';
      const v = pickVoice(lang);
      if (v) { u.voice = v; u.lang = v.lang; }
      u.rate = S.settings.rate || 1;
      u.pitch = 1;
      u.onstart = () => { if (window.MUSIC) window.MUSIC.duck(true); };
      u.onend = u.onerror = () => { if (window.MUSIC) window.MUSIC.duck(false); };
      speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  function speak(text, lang, force) {
    if (!S.settings.voice && !force) return;
    const clean = String(text || '').trim();
    if (!clean) return;
    cancelSpeech();
    const mySeq = speechSeq;
    if (typeof syncSparkAICloud === 'function') syncSparkAICloud();
    const useAI = !!force
      && isProUser()
      && S.settings.voiceMode !== 'device'
      && window.SPARK_AI
      && typeof window.SPARK_AI.synthesizeAsync === 'function'
      && window.SPARK_AI.isCloudReady()
      && (typeof navigator === 'undefined' || navigator.onLine !== false);
    if (useAI) {
      const style = S.settings.coachStyle || 'friendly';
      const cached = (typeof window.SPARK_AI.getCached === 'function')
        ? window.SPARK_AI.getCached(clean, lang, style)
        : null;
      if (cached && cached.audio) {
        if (force) toast(L('Studio IA voice ⚡', 'Voix Studio IA ⚡'));
        window.SPARK_AI.playAudioBase64(
          cached.audio,
          cached.mimeType,
          S.settings.rate || 1,
          () => { if (window.MUSIC) window.MUSIC.duck(true); },
          () => { if (window.MUSIC) window.MUSIC.duck(false); }
        );
        return;
      }
      window.SPARK_AI.synthesizeAsync(clean, lang, style)
        .then((clip) => {
          if (mySeq !== speechSeq) return;
          if (clip && clip.audio) {
            if (force) toast(L('Studio IA voice ✨', 'Voix Studio IA ✨'));
            window.SPARK_AI.playAudioBase64(
              clip.audio,
              clip.mimeType,
              S.settings.rate || 1,
              () => { if (window.MUSIC) window.MUSIC.duck(true); },
              () => { if (window.MUSIC) window.MUSIC.duck(false); }
            );
          } else {
            if (force) {
              const err = (window.SPARK_AI.getLastTtsError && window.SPARK_AI.getLastTtsError()) || '';
              toast(L('Instant voice', 'Voix instantanée') + (err ? ' · ' + err.slice(0, 75) : ''));
            }
            speakDevice(clean, lang);
          }
        })
        .catch(() => {
          if (mySeq === speechSeq) {
            if (force) toast(L('Instant voice · Offline', 'Voix instantanée · Hors-ligne'));
            speakDevice(clean, lang);
          }
        });
      return;
    }
    if (force && S.settings.voiceMode !== 'device' && isProUser()) {
      toast(L('Device voice (connect Cloud for Studio IA)', 'Voix appareil (connectez-vous pour Studio IA)'));
    }
    speakDevice(clean, lang);
  }

  function formatVoiceLine(key, vars) {
    const lang = LANG;
    let t = (VOICE[lang] && VOICE[lang][key]) || '';
    vars = Object.assign({ user: S.profile.name || '' }, vars || {});
    return t.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
  }

  function prefetchWorkoutSpeech(steps) {
    if (!isProUser() || S.settings.voiceMode === 'device' || !S.settings.voice) return;
    if (!window.SPARK_AI || typeof window.SPARK_AI.prefetchList !== 'function') return;
    if (typeof syncSparkAICloud === 'function') syncSparkAICloud();
    if (!window.SPARK_AI.isCloudReady()) return;
    const lines = [
      formatVoiceLine('half'),
      formatVoiceLine('ten'),
      formatVoiceLine('done')
    ];
    if (Array.isArray(steps) && steps.length) {
      const firstEx = EX[steps[0].it.ex];
      if (firstEx) lines.push(formatVoiceLine('ready', { name: firstEx.name }));
      for (let i = 0; i < steps.length && lines.length < 18; i++) {
        const st = steps[i];
        if (st.kind === 'work') {
          const ex = EX[st.it.ex];
          if (!ex) continue;
          const setTxt = st.it.sets > 1 ? VOICE[LANG].setOf.replace('{s}', st.set).replace('{n}', st.it.sets) : '';
          lines.push(formatVoiceLine(st.it.type === 'time' ? 'time' : 'reps', { name: ex.name, set: setTxt, v: st.it.value }));
        } else if (st.kind === 'rest') {
          const nx = steps[nextWorkIndex(i)];
          lines.push(formatVoiceLine('rest', { secs: st.dur, name: nx && EX[nx.it.ex] ? EX[nx.it.ex].name : '' }));
        }
      }
    }
    window.SPARK_AI.prefetchList(lines, LANG, S.settings.coachStyle || 'friendly');
  }

  function say(key, vars) {
    speak(formatVoiceLine(key, vars), LANG);
  }

  /* ================= UI bits ================= */
  const slot = (anim, cls, group) => '<div class="fig-slot ' + (cls || '') + '" data-anim="' + esc(anim) + '"' + (group ? ' data-group="' + esc(group) + '"' : '') + '></div>';

  function figStylePill(exId) {
    const isAnat = S.settings.figStyle !== 'classic';
    return '<button type="button" class="fig-style-pill" data-action="toggleFigStyle"' + (exId ? ' data-ex="' + esc(exId) + '"' : '') + '>' +
      (isAnat ? I.dna + L('Anatomy', 'Anatomie') : I.runner + L('Minimal', 'Épuré')) + '</button>';
  }

  function mountFigures(root) {
    $$('.fig-slot', root).forEach((s) => {
      if (s.firstChild) return;
      s.appendChild(window.FIG.create(s.dataset.anim, { group: s.dataset.group || '' }));
    });
  }

  function placeSwitch(current, action) {
    current = current || S.place;
    action = action || 'place';
    return '<div class="seg is-' + current + '" role="tablist">' +
      '<button class="' + (current === 'home' ? 'on' : '') + '" data-action="' + action + '" data-v="home" role="tab">' + I.home + 'Home</button>' +
      '<button class="' + (current === 'gym' ? 'on' : '') + '" data-action="' + action + '" data-v="gym" role="tab">' + I.dumbbell + 'Gym</button>' +
      '<i class="seg-thumb"></i></div>';
  }

  function ring(v, max, size) {
    size = size || 84;
    const r = 36, c = 2 * Math.PI * r, pct = max ? Math.min(1, v / max) : 0;
    return '<svg class="ring" viewBox="0 0 84 84" width="' + size + '" height="' + size + '">' +
      '<circle cx="42" cy="42" r="' + r + '" class="ring-bg"/>' +
      '<circle cx="42" cy="42" r="' + r + '" class="ring-fg" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - pct)).toFixed(1) + '"/></svg>';
  }

  let toastTimer = null;
  function toast(msg) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // V4.8 Freemium / Pro gate (3 lifetime Spark IA chat trials for Free users; Pro unlocks everything)
  const FREE_AI_TRIALS = 3;
  const isProUser = () => S.planTier === 'pro';
  const aiTrialsLeft = () => Math.max(0, FREE_AI_TRIALS - (parseInt(S.aiTrialUsed, 10) || 0));

  function closeProSheet() {
    closeLayer('pro');
  }

  function openProSheet(reason) {
    const titles = {
      chat: L('Unlock unlimited Spark IA', 'Débloquez Spark IA en illimité'),
      voice: L('Unlock Studio IA voice', 'Débloquez la voix Studio IA'),
      mode: L('Unlock Pro Control mode', 'Débloquez le mode Contrôle Pro'),
      default: L('Upgrade to My Health Sport Pro', 'Passez à My Health Sport Pro')
    };
    const subs = {
      chat: L('You used your 3 free Spark IA trials. Local quick actions remain 100% free!', 'Vous avez utilisé vos 3 essais Spark IA offerts. Les 12 actions locales restent 100 % gratuites.'),
      voice: L('Enjoy ultra-natural Studio IA coaching voices that match Spark’s mood.', 'Profitez de voix neurales Studio IA ultra-naturelles adaptées à Spark.'),
      mode: L('Create custom exercises, supersets, tempo, notes, and live kg/reps tracking.', 'Créez vos propres exercices, supersets, tempos, notes et suivis kg/reps en direct.'),
      default: L('Train smarter with unlimited AI coaching, neural voice, and full Pro customization.', 'Entraînez-vous plus intelligemment avec le coaching IA illimité, la voix Studio IA et le Mode Pro complet.')
    };
    const t = titles[reason] || titles.default;
    const sub = subs[reason] || subs.default;
    openLayer('pro',
      '<div class="panel pro-sheet-card"><div class="grabber"></div>' +
        '<div class="pro-sheet-badge">' + I.crown + '<span>PRO</span></div>' +
        '<h3 class="pro-sheet-title">' + esc(t) + '</h3>' +
        '<p class="muted small" style="margin:6px 0 14px">' + esc(sub) + '</p>' +
        '<ul class="pro-perk-list">' +
          '<li>' + I.sparkles + '<span>' + L('Spark IA chat & smart daily pick', 'Chat Spark IA & Smart Pick intelligent') + '</span></li>' +
          '<li>' + I.sound + '<span>' + L('Studio IA neural voice', 'Voix neurale Studio IA') + '</span></li>' +
          '<li>' + I.sliders + '<span>' + L('Pro Mode: custom exercises, tempo & supersets', 'Mode Pro : exos perso, tempo & supersets') + '</span></li>' +
          '<li>' + I.shield + '<span>' + L('Generous daily access · Cloud backup ready', 'Accès quotidien généreux · Sauvegarde Cloud incluse') + '</span></li>' +
        '</ul>' +
        '<button type="button" class="btn btn-accent wide" data-action="proComingSoon">' + I.crown + L('Start 7-day free trial (Google Play)', 'Essai gratuit 7 jours (Google Play)') + '</button>' +
        '<button type="button" class="btn btn-soft wide" style="margin-top:8px" data-action="closeProSheet">' + L('Continue with Free', 'Continuer en gratuit') + '</button>' +
      '</div>', true);
    if (window.SFX) window.SFX.tap();
  }

  // V5.3 Optional Email Account Bottom Sheet (zero forced login; local mode always works)
  let authMode = 'signup';
  let authBusy = false;

  function closeAuthSheet() {
    closeLayer('auth');
  }

  let cloudSyncBusy = false;

  function formatBackupTime(iso) {
    try {
      const d = new Date(iso);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleString(LANG === 'fr' ? 'fr-FR' : 'en-US', {
        day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
      });
    } catch (e) { return ''; }
  }

  function openAuthSheet(mode, errMsg, okMsg) {
    if (mode === 'signin' || mode === 'signup') authMode = mode;
    const isUp = authMode === 'signup';
    const acc = (window.SPARK_AI && typeof window.SPARK_AI.getAccount === 'function')
      ? window.SPARK_AI.getAccount()
      : { signedIn: false, email: '' };

    if (acc.signedIn) {
      const bMeta = (window.SPARK_AI && typeof window.SPARK_AI.getLastBackupMeta === 'function')
        ? window.SPARK_AI.getLastBackupMeta() : null;
      const bTxt = bMeta && bMeta.updatedAt
        ? L('Last backup: ', 'Dernière sauvegarde : ') + formatBackupTime(bMeta.updatedAt)
        : L('No Cloud backup yet.', 'Aucune sauvegarde Cloud pour le moment.');
      openLayer('auth',
        '<div class="panel auth-sheet-card"><div class="grabber"></div>' +
          '<p class="eyebrow">' + L('Account', 'Compte') + '</p>' +
          '<h3 class="pro-sheet-title">' + L('Connected ✓', 'Connecté ✓') + '</h3>' +
          '<p class="muted small" style="margin:6px 0 14px">' + esc(acc.email) + '</p>' +
          '<div class="auth-status-box">' + I.shield + '<span>' + esc(bTxt) + '</span></div>' +
          '<div class="cloud-sync-actions">' +
            '<button type="button" class="btn btn-accent wide" data-action="cloudBackupNow"' + (cloudSyncBusy ? ' disabled' : '') + '>' +
              (cloudSyncBusy ? L('Syncing…', 'Synchronisation…') : L('Back up to Cloud', 'Sauvegarder sur le Cloud')) +
            '</button>' +
            '<button type="button" class="btn btn-soft wide" data-action="cloudRestoreNow"' + (cloudSyncBusy ? ' disabled' : '') + '>' +
              L('Restore from Cloud', 'Restaurer depuis le Cloud') +
            '</button>' +
          '</div>' +
          '<button type="button" class="btn btn-danger wide" style="margin-top:12px" data-action="authSignOut">' + L('Sign out', 'Se déconnecter') + '</button>' +
          '<button type="button" class="btn btn-soft wide" style="margin-top:8px" data-action="closeAuthSheet">' + L('Close', 'Fermer') + '</button>' +
        '</div>', true);
      return;
    }

    openLayer('auth',
      '<div class="panel auth-sheet-card"><div class="grabber"></div>' +
        '<p class="eyebrow">' + L('Optional account', 'Compte optionnel') + '</p>' +
        '<h3 class="pro-sheet-title">' + (isUp ? L('Create your account', 'Créer votre compte') : L('Welcome back', 'Ravi de vous revoir')) + '</h3>' +
        '<p class="muted small" style="margin:6px 0 12px">' + L('Save your progress across devices and keep your Pro access anywhere. Local mode stays free.', 'Sauvegardez vos progrès sur tous vos appareils et retrouvez votre accès Pro partout. Le mode local reste gratuit.') + '</p>' +
        '<div class="seg small ' + (!isUp ? 'is-right' : '') + '" style="margin-bottom:12px">' +
          '<button type="button" class="' + (isUp ? 'on' : '') + '" data-action="authTab" data-v="signup">' + L('Sign up', 'Inscription') + '</button>' +
          '<button type="button" class="' + (!isUp ? 'on' : '') + '" data-action="authTab" data-v="signin">' + L('Sign in', 'Connexion') + '</button>' +
          '<i class="seg-thumb"></i>' +
        '</div>' +
        '<label class="field"><span>Email</span><input class="input" id="auth-email" type="email" autocomplete="email" inputmode="email" placeholder="alex@email.com"></label>' +
        '<label class="field"><span>' + L('Password', 'Mot de passe') + '</span><input class="input" id="auth-pass" type="password" autocomplete="' + (isUp ? 'new-password' : 'current-password') + '" placeholder="••••••••"></label>' +
        (errMsg ? '<p class="auth-msg is-err">' + esc(errMsg) + '</p>' : '') +
        (okMsg ? '<p class="auth-msg is-ok">' + esc(okMsg) + '</p>' : '') +
        '<button type="button" class="btn btn-accent wide" style="margin-top:8px" data-action="authSubmit"' + (authBusy ? ' disabled' : '') + '>' +
          (authBusy ? L('Please wait…', 'Connexion…') : (isUp ? L('Create account', 'Créer mon compte') : L('Sign in', 'Se connecter'))) +
        '</button>' +
        '<button type="button" class="btn btn-soft wide" style="margin-top:8px" data-action="closeAuthSheet">' + L('Continue locally (no account)', 'Continuer en local (sans compte)') + '</button>' +
      '</div>', true);
    if (window.SFX) window.SFX.tap();
  }

  let confirmCb = null;
  function uiConfirm(msg, onYes, opts) {
    opts = opts || {};
    confirmCb = onYes;
    const yesLbl = opts.yes || L('Confirm', 'Confirmer');
    const noLbl = opts.no || L('Cancel', 'Annuler');
    const title = opts.title || L('Please confirm', 'Confirmation');
    const danger = opts.danger !== false;
    openLayer('confirm', '<div class="panel"><div class="grabber"></div>' +
      '<p class="eyebrow">' + esc(title) + '</p>' +
      '<p style="font-size:15px;font-weight:700;line-height:1.4;margin:8px 0 18px">' + esc(msg) + '</p>' +
      '<div class="row2"><button type="button" class="btn btn-soft" data-action="confirmCancel">' + esc(noLbl) + '</button>' +
      '<button type="button" class="btn ' + (danger ? 'btn-danger' : 'btn-accent') + '" data-action="confirmOk">' + esc(yesLbl) + '</button></div></div>', true);
  }

  function valueLabel(it) {
    return it.type === 'time' ? it.value + 's' : it.value + ' reps';
  }

  function modePill() {
    const isPro = !!S.settings.proMode;
    return '<button type="button" class="mode-pill ' + (isPro ? 'is-pro' : 'is-guided') + '" data-action="proMode" data-v="' + (isPro ? '0' : '1') + '" aria-label="' + L('Switch training mode', 'Changer le mode') + '">' +
      (isPro ? I.sliders + '<span>PRO</span>' : I.compass + '<span>' + L('Guided', 'Guidé') + '</span>') + '</button>';
  }

  /* ================= views ================= */
  function viewToday() {
    const p = S.profile;
    const isPro = !!S.settings.proMode;
    const rec = getRecovery();
    const sMeta = suggestedMeta(rec);
    const wBase = sMeta.workout;
    if (sMeta.source === 'local' && sMeta.ranked && sMeta.ranked.length > 1) {
      maybeFetchGeminiPick(sMeta.ranked, rec, false, []);
    }
    const stW = S.workouts.find((x) => x.kind === 'stretch');
    const wu = S.workouts.find((x) => x.kind === 'warmup');
    const pick = (rec && window.RECOVERY && wBase)
      ? window.RECOVERY.smartPick(wBase, placeWorkouts(), stW, rec, EX)
      : { workout: wBase, analysis: { status: 'optimal', conflictingZones: [], triggerName: '' }, switched: false, alt: null, original: wBase };
    const w = pick.workout;
    const st = streak();
    const wk = weekInfo();
    const rk = rankInfo(S.xp);
    const cs = coachState();
    const q = todayQuests();
    const qDone = (q.workout ? 1 : 0) + (q.water ? 1 : 0) + (q.track ? 1 : 0);
    const wat = todayWater();
    const watVol = U ? U.fmtVol(wat * 0.25) : ((wat * 0.25).toFixed(2).replace(/\.00$/, '') + ' L');

    let html = '<header class="top"><div><p class="eyebrow">' + greeting() + '</p><h1 class="title">' + esc(p.name || L('Athlete', 'Athlète')) + '</h1></div>' +
      '<div class="top-chips">' +
      modePill() +
      '<div class="freeze-chip" title="Streak Freezes">' + I.snowflake + '<span>' + (S.freezes || 0) + '</span></div>' +
      '<div class="streak-chip ' + (st ? 'on' : '') + '">' + I.flame + '<b>' + st + '</b><span>' + (LANG === 'fr' ? (st <= 1 ? 'jour' : 'jours') : (st === 1 ? 'day' : 'days')) + '</span></div></div></header>';
    html += placeSwitch();

    // Spark 2.0 Spotlight + slim XP telemetry
    currentSparkText = cs.text;
    html += '<section class="card coach-card"><div class="coach-top">' +
      '<button type="button" class="mascot-wrap mood-' + cs.mood + '" id="spark-btn" data-action="pokeSpark" aria-label="' + L('Tap Spark', 'Toucher Spark') + '">' + mascotSVG(cs.mood) + '</button>' +
      '<div class="coach-body"><div class="coach-meta"><div class="coach-title-row"><span class="coach-name">Spark</span><span class="coach-badge mood-' + cs.mood + '" id="spark-badge">' + esc(cs.badge) + '</span></div>' +
      '<div class="coach-acts"><button type="button" class="spark-ai-pill" data-action="openSparkAI">' + I.sparkles + '<span>Spark IA</span></button><button class="icon-btn sm" data-action="sayCoach" aria-label="Listen to Spark">' + I.sound + '</button></div></div>' +
      '<p class="coach-msg" id="spark-msg">“' + esc(cs.text) + '”</p>' +
      (cs.cta ? '<button class="btn btn-accent btn-sm spark-cta" data-action="' + esc(cs.cta.action) + '">' + esc(cs.cta.label) + '</button>' : '') +
      '</div></div>' +
      '<div class="xp-strip"><div class="xp-head"><span class="xp-rank">' + rankIcon(rk.idx) + '<b>' + rk.cur.name + '</b></span>' +
      '<span class="xp-nums">' + fmtNum(rk.xp) + (rk.next ? ' / ' + fmtNum(rk.next.min) + ' XP' : ' XP · MAX') + '</span></div>' +
      '<div class="xp-bar"><i style="width:' + rk.pct + '%"></i></div></div></section>';

    const isRestDayToday = S.plan && S.plan[todayDow()] === 'rest';
    if (w) {
      const e = estimate(w);
      const firstEx = EX[w.items[0].ex] || {};
      const firstAnim = firstEx.anim || 'squat';
      const isPlanned = S.plan && S.plan[todayDow()] === w.id;
      const isRestDay = isRestDayToday;
      const placeTag = w.kind === 'stretch' ? L('Active recovery', 'Récupération active') : (w.place === 'gym' ? 'Gym' : 'Home');
      const pickTag = pick.switched
        ? L('Smart adapted', 'Adapté intelligemment') + ' · ' + placeTag
        : (sMeta.source === 'rest'
          ? L('Rest day', 'Jour de repos') + ' · ' + placeTag
          : (isPlanned ? L('Planned for today', 'Prévue aujourd’hui') : isRestDay ? L('Rest day', 'Jour de repos') : L('Today\'s pick', 'Séance du jour')) + ' · ' + placeTag);

      let adaptHtml = '';
      if (pick.switched && pick.analysis && pick.analysis.conflictingZones.length) {
        const cz = pick.analysis.conflictingZones[0];
        const zName = window.RECOVERY.zoneLabel(cz.id, LANG);
        const trig = pick.analysis.triggerName ? L(' after ' + pick.analysis.triggerName, ' après ' + T(pick.analysis.triggerName)) : '';
        adaptHtml = '<div class="adapt-banner"><p>' + esc(L(
          zName + ' fatigued (' + cz.readiness + '%)' + trig + ' → fresh session picked.',
          'Fatigue : ' + zName + ' (' + cz.readiness + '%)' + trig + ' → séance fraîche recommandée.'
        )) + '</p>' +
        (pick.original && pick.original.id !== w.id
          ? '<button type="button" class="adapt-link" data-action="startAdapt" data-id="' + esc(pick.original.id) + '">' + L('Do original adapted', 'Faire l\'originale adaptée') + ' →</button>'
          : '') +
        '</div>';
      } else if (!pick.switched && pick.analysis && pick.analysis.status === 'overload') {
        const cz = pick.analysis.conflictingZones[0];
        const zName = cz ? window.RECOVERY.zoneLabel(cz.id, LANG) : '';
        adaptHtml = '<div class="adapt-banner"><p>' + esc(L(
          (zName ? zName + ' fatigued (' + cz.readiness + '%)' : 'High fatigue') + ' — lighter version ready.',
          (zName ? 'Fatigue : ' + zName + ' (' + cz.readiness + '%)' : 'Fatigue élevée') + ' — version allégée prête.'
        )) + '</p><button type="button" class="adapt-link" data-action="startAdapt" data-id="' + esc(w.id) + '">' + L('Launch adapted', 'Lancer en mode Adapté') + ' →</button></div>';
      }

      const reasonRow = (sMeta.reason || sMeta.canSwap)
        ? '<div class="hero-reason-row">' +
          '<p class="hero-reason">' +
            (sMeta.source === 'ai' ? '<span class="hero-ai-badge">' + I.sparkles + 'Spark IA</span>' : '') +
            '<span>' + esc(sMeta.reason || '') + '</span>' +
          '</p>' +
          (sMeta.canSwap ? '<button type="button" class="hero-swap-btn" data-action="swapTodayPick" aria-label="' + L('Another workout', 'Autre séance') + '">' + I.repeat + L('Swap', 'Autre') + '</button>' : '') +
        '</div>'
        : '';

      html += '<section class="card hero"><div class="hero-fig"><span class="hero-tag' + (pick.switched ? ' is-adapted' : (sMeta.source === 'ai' ? ' is-ai' : '')) + '">' + esc(pickTag) + '</span>' + slot(firstAnim, '', firstEx.group || '') + '</div><div class="hero-body">' +
        '<h2 class="hero-title">' + esc(w.name) + '</h2>' +
        '<div class="meta"><span>' + I.clock + e.min + ' min</span><span>' + I.flame + '~' + e.kcal + ' kcal</span><span>' + I.layers + w.items.length + ' moves' + ((w.rounds || 1) > 1 ? ' × ' + w.rounds : '') + '</span></div>' +
        reasonRow +
        adaptHtml +
        '<button class="btn btn-accent btn-lg" data-action="start" data-id="' + w.id + '">' + I.play + (sMeta.source === 'rest' ? L('Start recovery', 'Lancer la récup') : L('Start workout', 'Démarrer la séance')) + '</button></div></section>';
      if (wu || stW) {
        const boost = !!(rec && rec.fatiguedZones.length);
        html += '<div class="mob-bar">' +
          (wu ? '<button class="mob-chip" data-action="start" data-id="' + wu.id + '">' + I.flameDt + '<b>' + L('Warm-up 3 min', 'Échauffement 3 min') + '</b></button>' : '') +
          (stW ? '<button class="mob-chip' + (boost ? ' is-boost' : '') + '" data-action="start" data-id="' + stW.id + '">' + I.stretch + '<b>' + L('Stretch 3 min', 'Étirements 3 min') + '</b>' + (boost ? '<small class="boost-tag">+12%</small>' : '') + '</button>' : '') +
          '</div>';
      }
    } else {
      html += '<section class="card empty">No ' + S.place + ' workout yet.<br><br><button class="btn btn-accent" data-action="newWorkout">' + I.plus + 'Create one</button></section>';
    }

    // Unified Readiness Card: Recovery strip + daily energy check-in
    if (rec && window.RECOVERY) {
      const rs = recSummary(rec);
      const fatTop = rec.fatiguedZones[0];
      const rSub = isPro
        ? (fatTop
          ? window.RECOVERY.zoneLabel(fatTop.id, LANG) + ' ' + fatTop.readiness + '% · ' + window.RECOVERY.formatEta(fatTop.etaH, LANG)
          : (rec.recoveringZones.length
            ? window.RECOVERY.zoneLabel(rec.recoveringZones[0].id, LANG) + ' ' + rec.recoveringZones[0].readiness + '%'
            : L('All muscles fresh', 'Tous les muscles prêts')))
        : (fatTop ? L('Take it easy today', 'Journée adaptée en douceur') : L('Ready to train', 'Prêt pour votre séance'));
      const curChk = rec.checkin || '';
      const chkBtn = (v, em, lbl) => '<button type="button" class="chk-pill' + (curChk === v ? ' on' : '') + '" data-action="setCheckin" data-v="' + v + '"><span>' + em + '</span>' + lbl + '</button>';
      html += '<section class="card readiness-card">' +
        '<button type="button" class="rec-strip is-embedded" data-action="openRecovery">' +
        '<span class="rec-strip-ic ' + rs.cls + '">' + I.heartPulse + '</span>' +
        '<span class="rec-strip-body"><b>' + L('Recovery', 'Récupération') + '</b><small>' + esc(rSub) + '</small></span>' +
        '<span class="rec-pill ' + rs.cls + '">' + rec.overall + '%</span>' +
        '<span class="rec-chev">›</span></button>' +
        '<div class="checkin-bar is-embedded"><span class="checkin-lbl">' + L('Today’s energy', 'Énergie du jour') + '</span>' +
        '<div class="checkin-pills">' +
          chkBtn('low', '😴', L('Tired', 'Fatigué')) +
          chkBtn('ok', '🙂', L('Normal', 'Normal')) +
          chkBtn('high', '⚡', L('Fresh', 'En forme')) +
        '</div></div></section>';
    }

    if (S.program && window.PROGRAMS) {
      const pr = window.PROGRAMS.progress(S.program, S.customPrograms);
      if (pr) {
        const pName = LANG === 'fr' ? pr.prog.name.fr : pr.prog.name.en;
        const pSub = pr.finished
          ? L('Completed! Pick a new challenge', 'Terminé ! Choisissez un nouveau défi')
          : L('Week ' + pr.week + '/' + pr.prog.weeks + ' · Session ' + pr.completed + '/' + pr.total, 'Semaine ' + pr.week + '/' + pr.prog.weeks + ' · Séance ' + pr.completed + '/' + pr.total) +
            (pr.isDeloadWeek ? L(' · Deload week', ' · Semaine allégée') : '');
        html += '<button class="card prog-banner" data-action="openProg" data-id="' + esc(pr.prog.id) + '">' +
          '<span class="prog-ic">' + progIcon(pr.prog.id) + '</span>' +
          '<div class="prog-bbody"><div class="prog-btop"><b>' + esc(pName) + '</b><small>' + pr.pct + '%</small></div>' +
          '<p class="muted small">' + esc(pSub) + '</p>' +
          '<div class="prog-bar"><i style="width:' + pr.pct + '%"></i></div></div></button>';
      }
    }

    // Unified Daily Habits & Hydration card (clean iOS divider rows, zero card-in-card nesting)
    const wgObj = effectiveWaterGoal();
    const wg = wgObj.glasses;
    const wBonusTxt = (wgObj.auto && wgObj.extra > 0) ? ' · +' + wgObj.extra + ' ' + L('workout', 'séance') : (wgObj.auto ? ' · auto' : '');
    const qRow = (done, label, xp) => '<div class="quest-row ' + (done ? 'is-done' : '') + '"><span class="quest-chk">' + (done ? I.check : '') + '</span><span class="quest-txt">' + label + '</span><span class="quest-xp">' + (done ? '✓' : '+' + xp + ' XP') + '</span></div>';
    html += '<section class="card habits-card"><div class="quests-head"><p class="eyebrow">' + L('Daily quests', 'Quêtes du jour') + ' · ' + qDone + '/3</p><span class="quests-bonus">' + (q.bonus ? L('Bonus claimed ✓', 'Bonus validé ✓') : '3/3 → +50 XP') + '</span></div>' +
      '<div class="quest-list">' +
      qRow(q.workout, isRestDayToday ? L('Do 1 workout or active recovery', '1 séance ou récup active') : L('Finish 1 workout', 'Terminer 1 séance'), 30) +
      qRow(q.water, L('Drink ' + wg + ' glasses of water', 'Boire ' + wg + ' verres d’eau'), 30) +
      qRow(q.track, L('Log your weight or measurements', 'Noter votre poids ou vos mensurations'), 30) +
      '</div>' +
      '<div class="habits-water"><div class="water-top"><div><p class="eyebrow">' + ic('droplet', 'ic-water ic-gap') + L('Hydration', 'Hydratation') + '</p><p class="water-val">' + wat + ' <small>/ ' + wg + ' ' + L('glasses', 'verres') + ' (' + watVol + wBonusTxt + ')</small></p></div>' +
      '<div class="water-ctls"><button class="icon-btn sm" data-action="water" data-d="-1" aria-label="Remove glass"' + (wat <= 0 ? ' disabled' : '') + '>' + I.minus + '</button>' +
      '<button class="water-btn" data-action="water" data-d="1"' + (wat >= 20 ? ' disabled' : '') + '>' + I.plus + '1 glass</button></div></div>' +
      '<div class="water-bar"><i style="width:' + Math.min(100, Math.round((wat / wg) * 100)) + '%"></i></div></div></section>';

    // Unified Weekly Activity card (Ring + 7-day dots + Minutes & Burned telemetry)
    html += '<section class="card week"><div class="week-row"><div class="ring-wrap">' + ring(wk.count, p.weeklyGoal, 76) + '<div class="ring-label">' + Math.min(100, Math.round((wk.count / (p.weeklyGoal || 1)) * 100)) + '%</div></div>' +
      '<div><p class="eyebrow">Weekly goal</p><p class="big">' + wk.count + '<small> / ' + p.weeklyGoal + '</small></p><p class="muted small">workouts this week</p></div></div>' +
      '<div class="week-dots">' + wk.days.map((d) => '<span class="' + (d.done ? 'done ' : '') + (d.today ? 'today' : '') + '">' + d.l + '</span>').join('') + '</div>' +
      '<div class="week-tele"><div><span class="eyebrow">Minutes</span><b>' + wk.min + '<small> min</small></b></div>' +
      '<div><span class="eyebrow">Burned</span><b>' + fmtNum(wk.kcal) + '<small> kcal</small></b></div></div></section>';

    const others = placeWorkouts().filter((x) => !w || x.id !== w.id);
    if (others.length) {
      html += '<h2 class="section-title">More workouts <small>' + (S.place === 'home' ? 'Home' : 'Gym') + '</small></h2><div class="hscroll">' +
        others.map((o) => {
          const e = estimate(o);
          const fex = EX[(o.items[0] || {}).ex] || {};
          return '<button class="card mini" data-action="start" data-id="' + o.id + '">' + slot(fex.anim || 'squat', '', fex.group || '') +
            '<div class="mini-body"><b>' + esc(o.name) + '</b><span>' + e.min + ' min · ' + o.items.length + ' moves</span></div></button>';
        }).join('') + '</div>';
    }
    return html;
  }

  let libFilter = 'all';
  let libQuery = '';
  let libEquip = 'all';
  function libraryList(place, filter, action, query, equip) {
    const q = (query || '').trim().toLowerCase();
    const eq = equip || 'all';
    const items = Object.keys(EX).filter((id) => {
      const e = EX[id];
      if (place === 'home' && e.place === 'gym') return false;
      if (place === 'gym' && e.place === 'home') return false;
      if (filter !== 'all' && e.group !== filter) return false;
      if (eq === 'body' && e.equip) return false;
      if (eq === 'equip' && !e.equip) return false;
      if (q && (e.name + ' ' + (e.muscles || '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    }).map((id) => {
      const e = EX[id];
      return '<button class="card lib-item" data-action="' + action + '" data-ex="' + id + '">' + slot(e.anim, '', e.group) +
        '<div class="mini-body"><b>' + esc(e.name) + '</b><span>' + esc(e.muscles) + '</span></div></button>';
    });
    return items.length ? items.join('') : '<div class="card empty" style="grid-column:1/-1;padding:22px">' + L('No matching exercise.', 'Aucun exercice trouvé.') + '</div>';
  }

  function filterChips(current, action) {
    const f = [['all', 'All'], ['cardio', 'Cardio'], ['legs', 'Legs'], ['upper', 'Upper body'], ['core', 'Core'], ['mobility', 'Mobility']];
    return '<div class="chips">' + f.map((x) => '<button class="chip ' + (current === x[0] ? 'on' : '') + '" data-action="' + action + '" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  }

  function viewWorkouts() {
    const isPro = !!S.settings.proMode;
    const list = placeWorkouts();
    const rec = getRecovery();
    let html = '<header class="top"><div><p class="eyebrow">' + (isPro ? L('Pro space', 'Espace Pro') : L('Training', 'Entraînement')) + '</p><h1 class="title">Workouts</h1></div>' +
      '<div class="top-chips">' + modePill() +
      '<button class="icon-btn accent" data-action="newWorkout" aria-label="New workout">' + I.plus + '</button></div></header>';
    html += placeSwitch();
    // Compact weekly planner strip (supports workouts & cardio machines)
    const td = todayDow();
    const planLabel = (v) => {
      if (v === 'rest') return L('Rest day', 'Jour de repos');
      if (v && String(v).indexOf('machine:') === 0 && SCI) {
        const m = SCI.getMachine(String(v).slice(8));
        return m ? (LANG === 'fr' ? m.name.fr : m.name.en) : '';
      }
      const pw = v ? S.workouts.find((x) => x.id === v) : null;
      return pw ? T(pw.name) : '';
    };
    const todayPlanLbl = planLabel(S.plan[td]);
    html += '<section class="card plan-card"><div class="plan-head"><div><p class="eyebrow">Weekly planner</p><p class="muted small">' + (todayPlanLbl ? esc(todayPlanLbl) : 'Plan your week') + '</p></div>' +
      '<button class="btn btn-soft btn-sm" data-action="openPlan">' + I.calendar + 'Edit plan</button></div>' +
      '<div class="plan-strip">' + SHORT_DAYS.map((d, idx) => {
        const v = S.plan[idx];
        const hasW = v && v !== 'rest' && ((String(v).indexOf('machine:') === 0 && !!SCI) || S.workouts.some((x) => x.id === v));
        return '<button class="plan-day ' + (idx === td ? 'today ' : '') + (hasW ? 'has' : v === 'rest' ? 'rest' : '') + '" data-action="openPlan"><span>' + d + '</span><i>' + (hasW ? '●' : v === 'rest' ? I.moon : '—') + '</i></button>';
      }).join('') + '</div></section>';

    const isGym = S.place === 'gym';
    const pr = (S.program && window.PROGRAMS) ? window.PROGRAMS.progress(S.program, S.customPrograms) : null;
    const placeProgs = window.PROGRAMS ? window.PROGRAMS.all(S.customPrograms).filter((pg) => pg.place === 'both' || pg.place === S.place).length : 0;
    const progSub = pr ? (pr.pct + '% · ' + L('Wk ', 'Sem. ') + pr.week) : (placeProgs + ' ' + L('plans', 'plans'));
    const placeChList = window.BONUS ? window.BONUS.CHALLENGES.filter((ch) => !ch.place || ch.place === 'both' || ch.place === S.place) : [];
    const totalCh = placeChList.length;
    const doneCh = placeChList.filter((ch) => S.challenges && S.challenges[ch.id]).length;
    const chSub = doneCh > 0 ? (doneCh + '/' + totalCh + ' ' + L('done', 'faits')) : (totalCh + ' ' + L('flash', 'flash'));
    const mCount = SCI ? SCI.MACHINES.length : 5;
    const tileCount = 2 + (isGym ? 1 : 0) + (isPro ? 1 : 0);
    const gridCls = tileCount === 4 ? 'is-2x2' : tileCount === 3 ? 'is-3' : 'is-2';
    html += '<div class="hub-grid ' + gridCls + '">' +
      '<button type="button" class="card hub-tile" data-action="openProgramsPage">' +
        '<span class="hub-ic">' + I.award + '</span>' +
        '<div class="hub-txt"><b>' + L('Programs', 'Programmes') + '</b><small>' + esc(progSub) + '</small></div></button>' +
      '<button type="button" class="card hub-tile" data-action="openChallengesPage">' +
        '<span class="hub-ic">' + I.trophy + '</span>' +
        '<div class="hub-txt"><b>' + L('Challenges', 'Défis') + '</b><small>' + esc(chSub) + '</small></div></button>' +
      (isGym ? '<button type="button" class="card hub-tile" data-action="openMachinesPage">' +
        '<span class="hub-ic">' + I.gauge + '</span>' +
        '<div class="hub-txt"><b>' + L('Machines', 'Machines') + '</b><small>' + mCount + ' cardio</small></div></button>' : '') +
      (isPro ? '<button type="button" class="card hub-tile" data-action="openTimersPage">' +
        '<span class="hub-ic">' + I.timer + '</span>' +
        '<div class="hub-txt"><b>' + L('Timers', 'Chronos') + '</b><small>Tabata · EMOM</small></div></button>' : '') +
      '</div>';

    html += '<h2 class="section-title">Your workouts <small>' + (S.place === 'home' ? 'Home' : 'Gym') + '</small></h2>';
    html += '<div class="wlist">' + list.map((w) => {
      const e = estimate(w);
      const an = (isPro && rec && window.RECOVERY) ? window.RECOVERY.analyzeWorkout(w, rec, EX) : null;
      const recBadge = !an ? ''
        : an.status === 'overload' ? '<span class="wcard-rec is-fat">' + L('Fatigued', 'Fatigué') + ' · ' + an.score + '%</span>'
        : an.status === 'caution' ? '<span class="wcard-rec is-rec">' + L('Recovering', 'Récup.') + ' · ' + an.score + '%</span>'
        : '<span class="wcard-rec is-fresh">' + L('Ready', 'Prêt') + '</span>';
      return '<article class="card wcard">' + slot((EX[(w.items[0] || {}).ex] || {}).anim || 'squat', '', (EX[(w.items[0] || {}).ex] || {}).group || '') +
        '<div class="wcard-body"><div class="wcard-hrow"><h3>' + esc(w.name) + '</h3>' + recBadge + '</div>' +
        '<div class="meta"><span>' + I.clock + e.min + ' min</span><span>' + I.flame + '~' + e.kcal + ' kcal</span><span>' + w.items.length + ' moves' + ((w.rounds || 1) > 1 ? ' × ' + w.rounds : '') + '</span></div>' +
        '<div class="wcard-foot"><div class="tags">' + musclesOf(w).map((m) => '<span class="tag">' + esc(m) + '</span>').join('') + '</div>' +
        '<div class="wcard-actions"><button class="icon-btn sm" data-action="edit" data-id="' + w.id + '" aria-label="Edit">' + I.edit + '</button>' +
        '<button class="icon-btn sm accent" data-action="start" data-id="' + w.id + '" aria-label="Start">' + I.play + '</button></div></div></div></article>';
    }).join('') + '<button class="btn btn-ghost wide create-card" data-action="newWorkout">' + I.plus + 'Create a custom workout</button></div>';

    if (!isPro) {
      html += '<button type="button" class="card pro-upsell" style="margin-top:12px" data-action="proMode" data-v="1">' +
        '<span class="pro-upsell-ic">' + I.sliders + '</span>' +
        '<span class="pro-upsell-body"><b>' + L('Unlock Pro Tools', 'Débloquer les outils Pro') + '</b><small>' + L('Tabata / EMOM / AMRAP timers, custom exercises, tempo & live kg/reps.', 'Chronos Tabata / EMOM / AMRAP, exos perso, tempo & suivi kg/reps.') + '</small></span>' +
        '<span class="pro-upsell-tag">PRO</span></button>';
    }

    const mobs = mobilityWorkouts();
    if (mobs.length) {
      html += '<h2 class="section-title">Warm-up & Stretch</h2><div class="grid2" style="margin-bottom:6px">' +
        mobs.map((m) => {
          const e = estimate(m);
          return '<button class="card mob-card" data-action="start" data-id="' + m.id + '">' + slot((EX[(m.items[0] || {}).ex] || {}).anim || 'march') +
            '<div class="mini-body"><b>' + esc(m.name) + '</b><span>' + e.min + ' min · ' + m.items.length + ' moves</span></div></button>';
        }).join('') + '</div>';
    }
    html += '<div class="lib-head-row"><h2 class="section-title">Exercise library</h2><div class="lib-head-acts">' +
      (isPro ? '<button type="button" class="fig-style-pill" data-action="openCustomEx" aria-label="Create custom exercise">' + I.plus + L('Custom', 'Perso') + '</button>' : '') +
      figStylePill() + '</div></div>';
    html += '<div class="lib-search-wrap">' + I.search +
      '<input class="input lib-search" id="lib-search" type="search" placeholder="' + L('Search exercise or muscle…', 'Rechercher un exercice ou muscle…') + '" value="' + esc(libQuery) + '"></div>';
    html += filterChips(libFilter, 'libFilter');
    html += '<div class="chips lib-eq-chips">' +
      [['all', L('All gear', 'Tout matériel')], ['body', L('Bodyweight', 'Poids du corps')], ['equip', L('Weights / Gear', 'Charge / Matériel')]]
        .map(([v, lbl]) => '<button type="button" class="chip sm' + (libEquip === v ? ' on' : '') + '" data-action="libEquip" data-v="' + v + '">' + lbl + '</button>').join('') +
      '</div>';
    html += '<div class="lib-grid" id="lib-grid">' + libraryList(S.place, libFilter, 'exInfo', libQuery, libEquip) + '</div>';
    return html;
  }

  const FEEL = [{ e: '😮‍💨', l: 'Brutal' }, { e: '😅', l: 'Hard' }, { e: '🙂', l: 'Good' }, { e: '😎', l: 'Easy' }, { e: '🔥', l: 'On fire' }];

  function heatmap() {
    const counts = {};
    S.history.forEach((h) => { counts[h.day] = (counts[h.day] || 0) + 1; });
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const start = mondayOf(today); start.setDate(start.getDate() - 28);
    let cells = '';
    for (let i = 0; i < 35; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      const k = dk(d), c = counts[k] || 0;
      const cls = d > today ? 'future' : c >= 2 ? 'l2' : c === 1 ? 'l1' : '';
      cells += '<span class="' + cls + (k === dk(today) ? ' today' : '') + '" title="' + k + '"></span>';
    }
    return '<div class="heat-head">' + DOW.map((x) => '<span>' + x + '</span>').join('') + '</div><div class="heat">' + cells + '</div>';
  }

  function weightChart() {
    const pts = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
    if (pts.length < 2) return '<div class="chart-empty">' + L('Log your weight a few times to see your curve', 'Notez votre poids quelques fois pour afficher la courbe') + '</div>';
    const W = 320, H = 150, pl = 34, pr = 12, pt = 14, pb = 18;
    const toW = (kg) => U ? U.toWeight(kg, 1) : kg;
    const goalKg = S.profile.goalWeight;
    const goal = goalKg ? toW(goalKg) : 0;
    const vals = pts.map((p) => toW(p.kg)).concat(goal ? [goal] : []);
    const min = Math.min.apply(null, vals) - 1, max = Math.max.apply(null, vals) + 1;
    const x = (i) => pl + (i * (W - pl - pr)) / (pts.length - 1);
    const y = (v) => pt + ((max - v) * (H - pt - pb)) / (max - min);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(toW(p.kg)).toFixed(1)).join('');
    const area = line + 'L' + x(pts.length - 1).toFixed(1) + ',' + (H - pb) + 'L' + pl + ',' + (H - pb) + 'Z';
    let g = '';
    if (goalKg) {
      const gy = y(goal).toFixed(1);
      g = '<line class="chart-goal" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + gy + '" y2="' + gy + '"/><text class="chart-label" x="' + (W - pr) + '" y="' + (gy - 5) + '" text-anchor="end">' + L('Goal ', 'Obj. ') + (U ? U.fmtWeight(goalKg, 1) : goalKg + ' kg') + '</text>';
    }
    const last = pts[pts.length - 1];
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '"><defs><linearGradient id="wg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".35"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>' +
      '<text class="chart-label" x="0" y="' + (pt + 4) + '">' + max.toFixed(0) + '</text><text class="chart-label" x="0" y="' + (H - pb) + '">' + min.toFixed(0) + '</text>' +
      g + '<path d="' + area + '" fill="url(#wg)"/><path class="chart-line" d="' + line + '"/>' +
      '<circle class="chart-dot" r="4.5" cx="' + x(pts.length - 1).toFixed(1) + '" cy="' + y(toW(last.kg)).toFixed(1) + '"/>' +
      '<text class="chart-label" x="' + pl + '" y="' + H + '">' + pts[0].date.slice(5) + '</text><text class="chart-label" x="' + (W - pr) + '" y="' + H + '" text-anchor="end">' + last.date.slice(5) + '</text></svg>';
  }

  function advancedStats() {
    const now = new Date();
    const ym = (d) => d.getFullYear() * 12 + d.getMonth();
    const curYM = ym(now), prevYM = curYM - 1;
    let curM = { n: 0, min: 0, kcal: 0, vol: 0 }, prevM = { n: 0, min: 0, kcal: 0, vol: 0 };
    let totalVol = 0;
    const grp = { cardio: 0, legs: 0, upper: 0, core: 0, mobility: 0 };
    S.history.forEach((h) => {
      const m = ym(new Date(h.date));
      const v = h.volume || 0;
      totalVol += v;
      if (m === curYM) { curM.n++; curM.min += h.duration / 60; curM.kcal += h.kcal; curM.vol += v; }
      else if (m === prevYM) { prevM.n++; prevM.min += h.duration / 60; prevM.kcal += h.kcal; prevM.vol += v; }
      if (h.groups) {
        Object.keys(h.groups).forEach((g) => { if (grp[g] != null) grp[g] += h.groups[g]; });
      } else {
        const w = S.workouts.find((x) => x.id === h.workoutId);
        if (w) w.items.forEach((it) => { const e = EX[it.ex]; if (e && grp[e.group] != null) grp[e.group] += it.sets; });
      }
    });
    const grpSum = Object.values(grp).reduce((a, b) => a + b, 0);
    const grpLabels = [['cardio', 'Cardio'], ['legs', 'Legs'], ['upper', 'Upper body'], ['core', 'Core'], ['mobility', 'Mobility']];
    const diffBadge = (a, b) => {
      const d = Math.round(a - b);
      if (!b && !a) return '';
      if (!b) return '<span class="delta up">+' + Math.round(a) + '</span>';
      return '<span class="delta ' + (d >= 0 ? 'up' : 'dn') + '">' + (d >= 0 ? '+' : '') + d + '</span>';
    };

    let html = '<section class="card stat insights-card"><p class="eyebrow">This month vs last</p>' +
      '<div class="mom-grid">' +
      '<div><span class="muted small">Workouts</span><b>' + curM.n + ' ' + diffBadge(curM.n, prevM.n) + '</b><small class="muted">' + prevM.n + ' last</small></div>' +
      '<div><span class="muted small">Minutes</span><b>' + Math.round(curM.min) + ' ' + diffBadge(curM.min, prevM.min) + '</b><small class="muted">' + Math.round(prevM.min) + ' last</small></div>' +
      '<div><span class="muted small">Volume</span><b>' + (U ? U.fmtTotalVol(totalVol, LOC) : (totalVol >= 1000 ? (totalVol / 1000).toFixed(1) + ' t' : fmtNum(totalVol) + ' kg')) + '</b><small class="muted">Total lifted</small></div>' +
      '</div>';

    // Muscle balance
    html += '<div class="ins-div"><p class="eyebrow">Muscle balance</p>';
    if (!grpSum) {
      html += '<p class="muted small" style="margin-top:8px">No workouts yet this month.</p>';
    } else {
      html += '<div class="bal-list">' + grpLabels.map(([k, lbl]) => {
        const pct = Math.round((grp[k] / grpSum) * 100);
        return '<div class="bal-row"><span>' + lbl + '</span><div class="bal-bar"><i style="width:' + pct + '%"></i></div><b>' + pct + '%</b></div>';
      }).join('') + '</div>';
    }
    html += '</div>';

    // Workload Balance (ACWR)
    if (SCI) {
      const aw = SCI.acwr(S.history);
      const pinPct = aw.ratio != null ? clamp((aw.ratio / 2.0) * 100, 3, 97) : null;
      const awLbl = LANG === 'fr' ? aw.label.fr : aw.label.en;
      const awTip = LANG === 'fr' ? aw.tip.fr : aw.tip.en;
      html += '<div class="ins-div"><div class="sci-head"><p class="eyebrow">' + L('Workload balance (ACWR)', 'Ratio de charge (ACWR)') + ' ' + infoBtn('acwr') + '</p>' +
        '<span class="acwr-pill is-' + aw.zone + '">' + esc(awLbl) + '</span></div>' +
        '<div class="acwr-box">' +
        '<div class="acwr-top"><span class="acwr-ratio">' + (aw.ratio != null ? aw.ratio.toFixed(2) : '—') + '</span>' +
        '<div class="acwr-nums"><span>7d <b>' + aw.acute + '</b></span>&nbsp;·&nbsp;<span>28d avg <b>' + aw.chronic + '</b></span></div></div>' +
        '<div class="acwr-bar"><span class="acwr-seg z-under"></span><span class="acwr-seg z-opt"></span><span class="acwr-seg z-caut"></span><span class="acwr-seg z-over"></span>' +
        (pinPct != null ? '<i class="acwr-pin" style="left:' + pinPct.toFixed(1) + '%"></i>' : '') + '</div>' +
        '<div class="acwr-scale"><span>0</span><span>0.8</span><span>1.3</span><span>1.5</span><span>2.0</span></div>' +
        '<p class="muted small">' + esc(awTip) + '</p></div></div>';
    }

    // Personal records (+ Epley 1RM)
    const prKeys = Object.keys(S.prs || {}).filter((id) => EX[id]);
    html += '<div class="ins-div"><p class="eyebrow">' + L('Personal records', 'Records personnels') + ' ' + infoBtn('oneRM') + '</p>';
    if (!prKeys.length) {
      html += '<p class="muted small" style="margin-top:8px">Complete weighted workouts to track volume & PRs.</p>';
    } else {
      html += '<div class="pr-grid">' + prKeys.slice(0, 6).map((id) => {
        const pr = S.prs[id], ex = EX[id];
        const val = pr.kg ? (U ? U.fmtWeight(pr.kg, 1) : pr.kg + ' kg') : pr.sec ? pr.sec + 's' : pr.reps + ' reps';
        const rm = pr.oneRM || (pr.kg && pr.reps && SCI ? SCI.epley1RM(pr.kg, pr.reps) : 0);
        const rmHtml = rm > 0 ? '<small class="pr-1rm">1RM ~' + (U ? U.fmtWeight(rm, 1) : rm + ' kg') + '</small>' : '';
        return '<div class="pr-item"><span>' + esc(ex.name) + '</span><b>' + val + '</b>' + rmHtml + '</div>';
      }).join('') + '</div>';
    }
    html += '</div></section>';
    return html;
  }

  let progTab = 'overview';
  let badgeCat = 'all';
  function viewProgress() {
    const t = totals();
    const st = streak();
    const ws = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date));
    const cur = ws.length ? ws[ws.length - 1].kg : S.profile.weight;
    const first = ws.length ? ws[0].kg : cur;
    const diff = cur - first;
    const toGoal = S.profile.goalWeight ? cur - S.profile.goalWeight : 0;

    const rk = rankInfo(S.xp);
    const ms = S.measurements.slice().sort((a, b) => a.date.localeCompare(b.date));
    const latestM = ms.length ? ms[ms.length - 1] : null;
    const firstM = ms.length ? ms[0] : null;
    const mBox = (label, key, preferDown) => {
      const v = latestM && latestM[key] ? latestM[key] : null;
      const f = firstM && firstM[key] ? firstM[key] : v;
      const d = v != null && f != null ? (U ? U.toLen(v - f, 1) : (v - f)) : 0;
      const vDisp = v != null ? (U ? U.toLen(v, 1) : v) : null;
      const lu = U ? U.lenUnit() : 'cm';
      const good = preferDown ? d <= 0 : d >= 0;
      const dTxt = v == null ? L('Not logged', 'Non saisi') : d === 0 ? L('Baseline', 'Référence') : (d > 0 ? '+' : '') + d.toFixed(1) + ' ' + lu;
      return '<div class="meas-box"><p class="eyebrow">' + label + '</p><b>' + (vDisp != null ? vDisp.toFixed(1) : '—') + '<small>' + (vDisp != null ? ' ' + lu : '') + '</small></b>' +
        '<p class="meas-delta" style="color:' + (v == null || d === 0 ? 'var(--muted)' : good ? 'var(--gym)' : 'var(--home)') + '">' + dTxt + '</p></div>';
    };

    const isPro = !!S.settings.proMode;
    let html = '<header class="top"><div><p class="eyebrow">' + (isPro ? L('Analytics', 'Analyses') : L('Your journey', 'Votre progression')) + '</p><h1 class="title">Progress</h1></div>' +
      '<div class="top-chips">' + modePill() +
      '<div class="freeze-chip" title="Streak Freezes">' + I.snowflake + '<span>' + (S.freezes || 0) + '</span></div></div></header>';

    html += '<div class="seg3 prog-tabs">' +
      '<button class="' + (progTab === 'overview' ? 'on' : '') + '" data-action="progTab" data-v="overview">' + L('Overview', 'Bilan') + '</button>' +
      '<button class="' + (progTab === 'body' ? 'on' : '') + '" data-action="progTab" data-v="body">' + L('Body', 'Corps') + '</button>' +
      '<button class="' + (progTab === 'history' ? 'on' : '') + '" data-action="progTab" data-v="history">' + L('History', 'Historique') + '</button>' +
      '</div>';

    if (progTab === 'overview') {
      // Unified Rank + Telemetry KPI Hero Card
      html += '<section class="card stat prog-hero"><div class="xp-head" style="margin-bottom:8px"><span class="xp-rank">' + rankIcon(rk.idx) + '<b>' + rk.cur.name + '</b></span>' +
        '<span class="xp-nums">' + fmtNum(rk.xp) + (rk.next ? ' / ' + fmtNum(rk.next.min) + ' XP' : ' XP · MAX') + '</span></div>' +
        '<div class="xp-bar"><i style="width:' + rk.pct + '%"></i></div>' +
        '<div class="prog-kpis">' +
        '<div><span class="eyebrow">Streak</span><b>' + st + '<small> ' + (st === 1 ? 'day' : 'days') + '</small></b><span class="muted small">Best: ' + t.best + '</span></div>' +
        '<div><span class="eyebrow">Workouts</span><b>' + t.total + '</b><span class="muted small">' + fmtNum(t.min) + ' min</span></div>' +
        '<div><span class="eyebrow">Burned</span><b>' + fmtNum(t.kcal) + '</b><span class="muted small">kcal</span></div>' +
        '</div></section>';

      html += '<section class="card stat" style="margin-bottom:14px"><p class="eyebrow">Last 5 weeks</p>' + heatmap() + '</section>';
      const wkR = weekInfo();
      const wkGoal = S.profile.weeklyGoal || 4;
      const wkPct = Math.min(100, Math.round((wkR.count / wkGoal) * 100));
      html += '<section class="card stat week-recap-card" style="margin-bottom:14px">' +
        '<div class="week-recap-top"><div><p class="eyebrow">' + L('Weekly recap', 'Bilan de la semaine') + '</p><b>' + wkR.count + ' / ' + wkGoal + ' ' + L('workouts', 'séances') + ' (' + wkPct + '%)</b></div>' +
        '<button type="button" class="btn btn-soft btn-sm" data-action="shareWeek">' + I.share + L('Share', 'Partager') + '</button></div>' +
        '<div class="week-recap-kpis">' +
          '<div><span>' + L('Time', 'Durée') + '</span><b>' + wkR.min + ' min</b></div>' +
          '<div><span>' + L('Burned', 'Brûlé') + '</span><b>' + fmtNum(wkR.kcal) + ' kcal</b></div>' +
          '<div><span>' + L('Streak', 'Série') + '</span><b>' + st + ' ' + L(st === 1 ? 'day' : 'days', st <= 1 ? 'jour' : 'jours') + '</b></div>' +
        '</div></section>';

      if (isPro) {
        html += '<h2 class="section-title">' + L('Advanced stats', 'Stats avancées') + '</h2>' + advancedStats();
      } else {
        html += '<button type="button" class="card pro-upsell" style="margin-bottom:14px" data-action="proMode" data-v="1">' +
          '<span class="pro-upsell-ic">' + I.chart + '</span>' +
          '<span class="pro-upsell-body"><b>' + L('Unlock Advanced Stats', 'Débloquer les Stats avancées') + '</b><small>' + L('Tonnage, muscle balance, month-vs-month & personal records.', 'Tonnage, équilibre musculaire, mois vs mois et records.') + '</small></span>' +
          '<span class="pro-upsell-tag">PRO</span></button>';
      }

      if (window.BADGES_SYS) {
        const BS = window.BADGES_SYS;
        const bs = BS.summary(S, t);
        const curCat = badgeCat || 'all';
        const filtered = curCat === 'all' ? bs.items : bs.items.filter((x) => x.cat === curCat);
        const fmtTierCnt = (tierKey) => '<span class="tier-pill is-' + tierKey + '">' + (LANG === 'fr' ? BS.TIERS[tierKey].fr : BS.TIERS[tierKey].en) + ' ' + bs.byTier[tierKey] + '</span>';
        html += '<h2 class="section-title">Badges <small>' + bs.unlocked + '/' + bs.total + '</small></h2>' +
          '<div class="tier-summary">' + fmtTierCnt('bronze') + fmtTierCnt('silver') + fmtTierCnt('gold') + fmtTierCnt('titanium') + '</div>' +
          '<div class="chips" style="margin:0 0 12px">' + BS.CATS.map((c) =>
            '<button type="button" class="chip' + (curCat === c.id ? ' on' : '') + '" data-action="badgeCat" data-v="' + c.id + '">' + esc(LANG === 'fr' ? c.fr : c.en) + '</button>'
          ).join('') + '</div>' +
          '<div class="badges badges-v2">' + filtered.map((b) => {
            const bName = LANG === 'fr' ? b.name.fr : b.name.en;
            const bDesc = LANG === 'fr' ? b.desc.fr : b.desc.en;
            const tLbl = LANG === 'fr' ? BS.TIERS[b.tier].fr : BS.TIERS[b.tier].en;
            const progTxt = b.unlocked ? tLbl : (b.metric === 'volKg' ? (b.cur >= 1000 ? (b.cur / 1000).toFixed(1) + 't' : b.cur + 'kg') + '/' + (b.target / 1000) + 't' : b.cur + '/' + b.target);
            return '<div class="card badge is-' + b.tier + ' ' + (b.unlocked ? 'got' : 'locked') + '">' +
              '<span class="b-tier">' + esc(tLbl) + '</span>' +
              '<div class="em badge-icon">' + (I[b.icon] || I.award) + '</div>' +
              '<b>' + esc(bName) + '</b>' +
              '<span>' + esc(bDesc) + '</span>' +
              '<div class="b-prog"><i style="width:' + b.pct + '%"></i></div>' +
              '<small class="b-meta">' + esc(progTxt) + '</small></div>';
          }).join('') + '</div>';
      }
    } else if (progTab === 'body') {
      const rec = getRecovery();
      if (rec && window.RECOVERY) {
        const rs = recSummary(rec);
        const boosts = [];
        if (rec.hydrationBoost) boosts.push('<span class="rec-boost">' + I.droplet + L('Hydration +6%', 'Hydratation +6%') + '</span>');
        if (rec.stretchBoost) boosts.push('<span class="rec-boost">' + I.stretch + L('Stretch +12%', 'Étirement +12%') + '</span>');
        html += '<section class="card stat rec-card">' +
          '<div class="rec-head"><div><p class="eyebrow">' + L('Muscle recovery', 'Récupération musculaire') + '</p>' +
          '<p class="big">' + rec.overall + '<small>%</small></p></div>' +
          '<span class="rec-pill ' + rs.cls + '">' + esc(rs.lbl) + '</span></div>' +
          (boosts.length ? '<div class="rec-boosts">' + boosts.join('') + '</div>' : '') +
          window.RECOVERY.bodySvg(rec, LANG) +
          (rec.recentTrigger ? '<p class="muted small rec-trigger">' + L('Last heavy effort: ', 'Dernier effort intense : ') + '<b>' + esc(rec.recentTrigger.name) + '</b></p>' : '') +
          '<div class="rec-legend"><span class="is-fresh">' + L('Fresh', 'Frais') + '</span><span class="is-rec">' + L('Recovering', 'Récup.') + '</span><span class="is-fat">' + L('Fatigued', 'Fatigué') + '</span></div>' +
          '<div class="rec-zones">' + rec.zoneList.map((z) => {
            const zCls = z.status === 'fresh' ? 'is-fresh' : z.status === 'recovering' ? 'is-rec' : 'is-fat';
            const sLbl = z.manualLvl === 2 ? L('Sore', 'Courbatures') : z.manualLvl === 1 ? L('Tight', 'Tendue') : z.manualLvl === -1 ? L('Fresh', 'Frais') : L('Auto', 'Auto');
            return '<div class="rec-zone">' +
              '<div class="rec-z-top"><b>' + esc(window.RECOVERY.zoneLabel(z.id, LANG)) + '</b>' +
              '<span class="rec-z-meta">' + z.readiness + '% · ' + window.RECOVERY.formatEta(z.etaH, LANG) + '</span>' +
              (isPro ? '<button type="button" class="rec-sore-btn' + (z.manualLvl ? ' on' : '') + '" data-action="cycleSoreness" data-zone="' + esc(z.id) + '">' + esc(sLbl) + '</button>' : '') + '</div>' +
              '<div class="rec-bar ' + zCls + '"><i style="width:' + z.readiness + '%"></i></div></div>';
          }).join('') + '</div>' +
          (rec.zoneList.some((z) => z.readiness < 60) && S.workouts.some((x) => x.kind === 'stretch')
            ? '<button type="button" class="btn btn-soft wide" style="margin-top:12px" data-action="quickStretch">' + I.stretch + L('3-min recovery stretch (+12%)', 'Étirements récup 3 min (+12%)') + '</button>'
            : '') +
          '</section>';
      }
      const wu = U ? U.wUnit() : 'kg';
      const curDisp = U ? U.toWeight(cur, 1) : (+cur);
      const diffTxt = U ? U.fmtWeightDelta(diff, 1) : ((diff > 0 ? '+' : '') + diff.toFixed(1) + ' kg');
      const gKg = Number(S.profile.goalWeight) || 0;
      const gRem = gKg ? Math.abs(cur - gKg) : 0;
      const wantGain = gKg
        ? (gKg > first + 0.5 || (Math.abs(gKg - first) <= 0.5 && gKg > cur + 0.5))
        : (S.profile.goalType === 'muscle' || S.profile.goalType === 'strength');
      const goalTxt = !gKg
        ? ''
        : gRem <= 0.5
          ? L('Goal reached ✓', 'Objectif atteint ✓')
          : (cur > gKg
            ? (U ? U.fmtWeight(gRem, 1) : gRem.toFixed(1) + ' kg') + L(' to lose', ' à perdre')
            : (U ? U.fmtWeight(gRem, 1) : gRem.toFixed(1) + ' kg') + L(' to gain', ' à prendre'));
      const diffColor = Math.abs(diff) < 0.05
        ? 'var(--muted)'
        : ((wantGain ? diff > 0 : diff < 0) ? 'var(--gym)' : 'var(--home)');
      const minW = U && U.isImp() ? 66 : 30, maxW = U && U.isImp() ? 550 : 250;
      html += '<section class="card stat" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px"><div><p class="eyebrow">Weight</p><p class="big">' + curDisp.toFixed(1) + '<small> ' + wu + '</small></p></div>' +
        '<div style="text-align:right"><p class="small" style="font-weight:800;color:' + diffColor + '">' + diffTxt + '</p><p class="muted small">' + goalTxt + '</p></div></div>' +
        weightChart() +
        '<div class="weight-log"><input class="input" id="wt-input" type="number" inputmode="decimal" step="0.1" min="' + minW + '" max="' + maxW + '" placeholder="' + L('Today\'s weight (', 'Poids du jour (') + wu + ')" value=""><button class="btn btn-accent" data-action="logWeight">Log</button></div></section>';

      if (SCI) {
        const td = SCI.tdee(S.profile, S.history);
        const todayMin = S.history.filter((h) => h.day === dk() && h.kind !== 'warmup' && h.kind !== 'stretch').reduce((a, h) => a + (h.duration || 0) / 60, 0);
        const wr = SCI.waterRec(cur, todayMin);
        const actLbl = LANG === 'fr' ? td.actLabel.fr : td.actLabel.en;
        html += '<section class="card stat sci-card">' +
          '<div class="sci-head"><p class="eyebrow">' + L('Metabolism & Hydration', 'Métabolisme & Hydratation') + ' ' + infoBtn('tdee') + '</p>' +
          '<span class="mach-badge">' + esc(actLbl) + '</span></div>' +
          '<div class="sci-kpis">' +
          '<div><span class="eyebrow">BMR ' + infoBtn('bmr') + '</span><b>' + fmtNum(td.bmr) + '</b><small>kcal / ' + L('day', 'jour') + '</small></div>' +
          '<div><span class="eyebrow">TDEE</span><b>' + fmtNum(td.tdee) + '</b><small>kcal / ' + L('day', 'jour') + '</small></div>' +
          '<div><span class="eyebrow">' + L('Water', 'Eau') + ' ' + infoBtn('water') + '</span><b>' + (U ? U.fmtVol(wr.totalL) : wr.totalL + ' L') + '</b><small>' + wr.glasses + ' ' + L('glasses', 'verres') + '</small></div>' +
          '</div>' +
          (() => {
            if (typeof SCI.proteinTarget !== 'function') return '';
            const prT = SCI.proteinTarget(cur, S.profile.goalType);
            return '<div class="sci-protein-row"><span>' + L('Protein / day', 'Protéines / jour') + ' ' + infoBtn('protein') + '</span><b>' + prT.minG + '–' + prT.maxG + ' g</b></div>';
          })() +
          (isPro ? '<div class="sci-targets">' +
            '<div><span>' + L('Cut', 'Sèche') + '</span><b>' + fmtNum(td.cut) + ' kcal</b></div>' +
            '<div><span>' + L('Maintain', 'Maintien') + '</span><b>' + fmtNum(td.maintain) + ' kcal</b></div>' +
            '<div><span>' + L('Bulk', 'Masse') + '</span><b>' + fmtNum(td.bulk) + ' kcal</b></div>' +
            '</div>' : '') +
          '</section>';
      }
      html += '<section class="card stat"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><p class="eyebrow">Body measurements</p><p class="muted small">' + (latestM ? 'Last: ' + latestM.date : 'Track fat loss & muscle gain') + '</p></div>' +
        '<button class="btn btn-soft btn-sm" data-action="openMeas">' + I.plus + 'Log</button></div>' +
        '<div class="meas-grid">' + mBox('Waist', 'waist', true) + mBox('Chest', 'chest', false) + mBox('Arms', 'arms', false) + mBox('Thighs', 'thighs', false) + '</div></section>';
    } else {
      if (!S.history.length) {
        html += '<div class="card empty">' + L('Your finished workouts will show up here.', 'Vos séances terminées apparaîtront ici.') + '<br>' + L('Start your first workout to begin your history!', 'Lancez votre première séance pour démarrer votre historique !') + '</div>';
      } else {
        html += '<div class="hist">' + S.history.slice(0, 30).map((h) => {
          const d = new Date(h.date);
          const kcalTxt = h.kcal > 0 ? (h.kcal + ' kcal') : L('Free', 'Libre');
          return '<div class="card hist-item"><div class="hist-em">' + (h.feeling != null ? FEEL[h.feeling].e : I.checkCircle) + '</div><div class="hist-body"><b><i class="place-dot" style="background:var(--' + h.place + ')"></i>' + esc(h.name) + '</b>' +
            '<span>' + d.toLocaleDateString(LOC, { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + mmss(h.duration) + ' · ' + kcalTxt + '</span></div>' +
            '<div class="hist-acts"><button class="icon-btn sm" data-action="shareHist" data-id="' + h.id + '" aria-label="' + L('Share', 'Partager') + '">' + I.share + '</button>' +
            '<button class="icon-btn sm" data-action="delHist" data-id="' + h.id + '" aria-label="Delete">' + I.trash + '</button></div></div>';
        }).join('') + '</div>';
      }
    }
    return html;
  }

  function langSeg(action) {
    action = action || 'setLang';
    return '<div class="seg small ' + (LANG === 'fr' ? '' : 'is-right') + '"><button class="' + (LANG === 'fr' ? 'on' : '') + '" data-action="' + action + '" data-v="fr">🇫🇷 Français</button><button class="' + (LANG === 'en' ? 'on' : '') + '" data-action="' + action + '" data-v="en">🇬🇧 English</button><i class="seg-thumb"></i></div>';
  }

  function unitsSeg(action) {
    action = action || 'setUnits';
    const imp = U && U.isImp();
    return '<div class="seg small ' + (imp ? 'is-right' : '') + '"><button type="button" class="' + (!imp ? 'on' : '') + '" data-action="' + action + '" data-v="metric">' + L('Metric · kg/cm/L', 'Métrique · kg/cm/L') + '</button><button type="button" class="' + (imp ? 'on' : '') + '" data-action="' + action + '" data-v="imperial">' + L('Imperial · lbs/in/oz', 'Impérial · lbs/in/oz') + '</button><i class="seg-thumb"></i></div>';
  }

  function voicePicker() {
    if (typeof syncSparkAICloud === 'function') syncSparkAICloud();
    const aiOn = isProUser() && S.settings.voiceMode !== 'device';
    const cloudReady = !!(window.SPARK_AI && window.SPARK_AI.isCloudReady());
    let head = '<div class="toggle-row" style="display:block"><div style="margin-bottom:10px"><b>' + L('Voice engine', 'Moteur vocal') + '</b>' +
      '<span>' + (aiOn
        ? (cloudReady
            ? L('Studio IA voice for Spark IA, demos & coach tests; instant offline voice for live workout timers.', 'Voix Studio IA pour Spark IA, démos et tests ; voix instantanée hors-ligne pendant les chronos de séance.')
            : L('Studio IA selected — activates automatically when online (instant offline voice during workouts).', 'Studio IA sélectionné — s’active automatiquement en ligne (voix instantanée hors-ligne en séance).'))
        : L('Device voice active (100% offline, instant, zero data usage).', 'Voix système active (100 % hors-ligne, instantanée, sans données).')) + '</span></div>' +
      '<div class="seg small ' + (!aiOn ? 'is-right' : '') + '">' +
        '<button type="button" class="' + (aiOn ? 'on' : '') + '" data-action="voiceMode" data-v="ai">' + I.sparkles + L('Studio IA', 'Studio IA') + '</button>' +
        '<button type="button" class="' + (!aiOn ? 'on' : '') + '" data-action="voiceMode" data-v="device">' + L('System · Offline', 'Système · Hors-ligne') + '</button>' +
        '<i class="seg-thumb"></i>' +
      '</div></div>';
    if (window.NATIVE && typeof window.NATIVE.hasTTS === 'function' && window.NATIVE.hasTTS()) {
      return head + '<div class="toggle-row" style="display:block"><b>' + L('Instant workout voice', 'Voix instantanée de séance') + '</b>' +
        '<span>' + L('Used during live workout timers for zero delay, even offline.', 'Utilisée pendant vos chronos en direct pour zéro délai, même hors-ligne.') + '</span></div>';
    }
    const list = voicesFor(LANG).slice().sort((a, b) => voiceScore(b, LANG) - voiceScore(a, LANG));
    const cur = S.settings.voiceName;
    let html = head + '<div class="toggle-row" style="display:block"><div style="margin-bottom:10px"><b>' + L('Instant workout voice', 'Voix instantanée de séance') + '</b><span>' +
      (list.length ? L('Used when offline or in System mode. Pick the most natural voice on your device.', 'Utilisée hors-ligne ou en mode Système. Choisis la voix la plus naturelle.') : L('No voice found for this language on this device.', 'Aucune voix trouvée pour cette langue sur cet appareil.')) + '</span></div>';
    if (list.length) {
      html += '<select class="input" data-bind="settings.voiceName"><option value="">' + L('Automatic (best available)', 'Automatique (meilleure disponible)') + '</option>' +
        list.map((v) => '<option value="' + esc(v.name) + '"' + (v.name === cur ? ' selected' : '') + '>' + esc(v.name.replace(/^(Microsoft|Google)\s+/i, '$1 ')) + ' · ' + esc(v.lang) + '</option>').join('') + '</select>';
    }
    return html + '</div>';
  }

  let meTab = 'profile';
  function viewSettings() {
    const p = S.profile, s = S.settings;
    const sw = (bind, on) => '<label class="switch"><input type="checkbox" data-bind="' + bind + '" ' + (on ? 'checked' : '') + '><i></i></label>';
    let html = '<header class="top"><div><p class="eyebrow">' + L('Athlete hub', 'Espace athlète') + '</p><h1 class="title">' + L('Me', 'Moi') + '</h1></div></header>';

    html += '<div class="seg3 me-tabs">' +
      '<button class="' + (meTab === 'profile' ? 'on' : '') + '" data-action="meTab" data-v="profile">' + L('Profile', 'Profil') + '</button>' +
      '<button class="' + (meTab === 'settings' ? 'on' : '') + '" data-action="meTab" data-v="settings">' + L('Settings', 'Réglages') + '</button>' +
      '<button class="' + (meTab === 'other' ? 'on' : '') + '" data-action="meTab" data-v="other">' + L('Other', 'Autre') + '</button>' +
      '</div>';

    if (meTab === 'profile') {
      const t = totals();
      const st = streak();
      const rk = rankInfo(S.xp);
      const ws = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date));
      const curW = ws.length ? ws[ws.length - 1].kg : (p.weight || 80);
      const ht = p.height || 175;
      const bmi = ht > 80 ? curW / Math.pow(ht / 100, 2) : 0;
      const bmiLabel = !bmi ? '—' : bmi < 18.5 ? L('Underweight', 'Léger') : bmi < 25 ? L('Optimal', 'Optimal') : bmi < 30 ? L('Overweight', 'Élevé') : L('High', 'Haut');
      const initials = (p.name || L('Athlete', 'Athlète')).trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'A';
      const avShow = p.avatar || initials;
      const lvlMap = { beginner: L('Beginner', 'Débutant'), intermediate: L('Intermediate', 'Intermédiaire'), advanced: L('Advanced', 'Avancé') };
      const goalMeta = {
        cut: { ic: 'flameDt', label: L('Lose fat', 'Sèche') },
        muscle: { ic: 'muscle', label: L('Build muscle', 'Muscle') },
        fit: { ic: 'boltDt', label: L('Fitness', 'Forme') },
        strength: { ic: 'barbell', label: L('Strength', 'Force') }
      };
      const curLvl = p.level || 'intermediate';
      const curGoal = p.goalType || 'fit';
      const gCur = goalMeta[curGoal] || goalMeta.fit;
      const _bs = window.BADGES_SYS ? window.BADGES_SYS.summary(S, t) : null;
      const badgeCount = _bs ? _bs.unlocked : 0;
      const badgeTotal = _bs ? _bs.total : 0;
      const prCount = Object.keys(S.prs || {}).length;
      const wgObj = effectiveWaterGoal();
      const wg = wgObj.glasses;
      const avMap = { bolt: 'boltDt', flame: 'flameDt', target: 'target', rocket: 'rocket', trophy: 'trophy', crown: 'crown' };
      const avKey = avMap[p.avatar] ? avMap[p.avatar] : null;
      const avHtml = avKey ? I[avKey] : (p.avatar ? esc(p.avatar) : esc(initials));

      // Athlete ID Hero Card
      html += '<section class="card me-hero">' +
        '<div class="me-id-row">' +
          '<div class="me-avatar' + (p.avatar ? ' is-em' : '') + '">' + avHtml + '</div>' +
          '<div class="me-id-meta">' +
            '<h2 class="me-name">' + esc(p.name || L('Athlete', 'Athlète')) + '</h2>' +
            '<p class="me-sub">' + esc(lvlMap[curLvl] || lvlMap.intermediate) + ' · ' + ic(gCur.ic, 'ic-accent ic-gap') + esc(gCur.label) + '</p>' +
            (p.bio ? '<p class="me-bio">“' + esc(p.bio) + '”</p>' : '') +
          '</div>' +
          '<div class="me-spark" title="Spark">' + mascotSVG('happy') + '</div>' +
        '</div>' +
        '<div class="me-rank">' +
          '<div class="me-rank-top"><span>' + rankIcon(rk.idx) + 'Lv ' + (rk.idx + 1) + ' · ' + rk.cur.name + '</span><span class="muted small">' + fmtNum(S.xp) + ' XP' + (rk.next ? ' / ' + fmtNum(rk.next.min) : ' · MAX') + '</span></div>' +
          '<div class="xp-bar"><i style="width:' + rk.pct + '%"></i></div>' +
        '</div>' +
        '<div class="prog-kpis">' +
          '<div><span class="eyebrow">' + L('BMI', 'IMC') + '</span><b>' + (bmi ? bmi.toFixed(1) : '—') + '<small> ' + bmiLabel + '</small></b></div>' +
          '<div><span class="eyebrow">' + L('Streak', 'Série') + '</span><b>' + st + '<small> ' + L('d', 'j') + '</small></b></div>' +
          '<div><span class="eyebrow">' + L('Workouts', 'Séances') + '</span><b>' + t.total + '<small> · ' + t.min + 'm</small></b></div>' +
        '</div></section>';

      // Identity & Biometrics
      const avatars = [
        { id: '', label: esc(initials), title: initials },
        { id: 'bolt', label: I.boltDt, title: 'Bolt' },
        { id: 'flame', label: I.flameDt, title: 'Flame' },
        { id: 'target', label: I.target, title: 'Target' },
        { id: 'rocket', label: I.rocket, title: 'Rocket' },
        { id: 'trophy', label: I.trophy, title: 'Trophy' }
      ];
      html += '<h2 class="section-title">' + L('Identity & Biometrics', 'Identité & Biométrie') + '</h2>' +
        '<section class="card settings-card pad">' +
        '<div class="field"><span>' + L('Avatar', 'Avatar') + '</span><div class="me-av-row">' +
        avatars.map((a) => '<button type="button" class="me-av-opt' + ((p.avatar || '') === a.id ? ' on' : '') + '" data-action="setAvatar" data-v="' + esc(a.id) + '" aria-label="' + esc(a.title) + '">' + a.label + '</button>').join('') +
        '</div></div>' +
        '<label class="field"><span>' + L('Name', 'Prénom') + '</span><input class="input" maxlength="40" data-bind="profile.name" value="' + esc(p.name) + '"></label>' +
        '<label class="field"><span>' + L('Personal motto', 'Devise / Bio') + '</span><input class="input" maxlength="60" placeholder="' + L('e.g. Discipline > Motivation', 'ex. Discipline > Motivation') + '" data-bind="profile.bio" value="' + esc(p.bio || '') + '"></label>' +
        '<div class="row2">' +
          '<label class="field"><span>' + L('Age', 'Âge') + '</span><input class="input" type="number" min="10" max="100" inputmode="numeric" data-bind="profile.age" value="' + (p.age || 25) + '"></label>' +
          '<label class="field"><span>' + L('Height', 'Taille') + ' (' + (U ? U.lenUnit() : 'cm') + (U && U.isImp() ? ' · ' + U.fmtHeight(ht) : '') + ')</span><input class="input" type="number" step="' + (U && U.isImp() ? '0.1' : '1') + '" min="' + (U && U.isImp() ? '39' : '100') + '" max="' + (U && U.isImp() ? '98' : '250') + '" inputmode="decimal" data-bind="profile.height" value="' + (U ? U.toLen(ht, U.isImp() ? 1 : 0) : ht) + '"></label>' +
        '</div>' +
        '<div class="row2">' +
          '<label class="field" style="margin:0"><span>' + L('Weight', 'Poids') + ' (' + (U ? U.wUnit() : 'kg') + ')</span><input class="input" type="number" step="0.1" inputmode="decimal" data-bind="profile.weight" value="' + (U ? U.toWeight(p.weight, 1) : p.weight) + '"></label>' +
          '<label class="field" style="margin:0"><span>' + L('Goal', 'Objectif') + ' (' + (U ? U.wUnit() : 'kg') + ')</span><input class="input" type="number" step="0.1" inputmode="decimal" data-bind="profile.goalWeight" value="' + (U ? U.toWeight(p.goalWeight, 1) : p.goalWeight) + '"></label>' +
        '</div>' +
        '<div class="field" style="margin:10px 0 0"><span>' + L('Biological sex (BMR)', 'Sexe biologique (BMR)') + ' ' + infoBtn('bmr') + '</span><div class="seg3">' +
          '<button type="button" class="' + (p.sex === 'male' ? 'on' : '') + '" data-action="setSex" data-v="male">' + L('Male', 'Homme') + '</button>' +
          '<button type="button" class="' + (p.sex === 'female' ? 'on' : '') + '" data-action="setSex" data-v="female">' + L('Female', 'Femme') + '</button>' +
          '<button type="button" class="' + (p.sex !== 'male' && p.sex !== 'female' ? 'on' : '') + '" data-action="setSex" data-v="unspecified">' + L('Neutral', 'Neutre') + '</button>' +
        '</div></div></section>';

      // Fitness Goals & Level
      const todayActiveMin = S.history.filter((h) => h.day === dk() && h.kind !== 'warmup' && h.kind !== 'stretch').reduce((a, h) => a + (h.duration || 0) / 60, 0);
      const wRec = SCI ? SCI.waterRec(curW, todayActiveMin) : null;
      html += '<h2 class="section-title">' + L('Goals & Level', 'Objectifs & Niveau') + '</h2>' +
        '<section class="card settings-card pad">' +
        '<div class="field"><span>' + L('Primary goal', 'Objectif principal') + '</span><div class="me-goal-grid">' +
        Object.keys(goalMeta).map((k) => '<button type="button" class="me-goal-btn' + (curGoal === k ? ' on' : '') + '" data-action="setGoalType" data-v="' + k + '">' + I[goalMeta[k].ic] + '<span>' + goalMeta[k].label + '</span></button>').join('') +
        '</div></div>' +
        '<div class="field"><span>' + L('Fitness level', 'Niveau sportif') + '</span><div class="seg3">' +
        Object.keys(lvlMap).map((k) => '<button type="button" class="' + (curLvl === k ? 'on' : '') + '" data-action="setLevel" data-v="' + k + '">' + lvlMap[k] + '</button>').join('') +
        '</div></div>' +
        '<div class="field"><span>' + L('Equipment', 'Matériel') + '</span><div class="seg3">' +
          '<button type="button" class="' + (p.equipment === 'bodyweight' ? 'on' : '') + '" data-action="setEquipment" data-v="bodyweight">' + L('Bodyweight', 'Sans mat.') + '</button>' +
          '<button type="button" class="' + (p.equipment === 'dumbbells' ? 'on' : '') + '" data-action="setEquipment" data-v="dumbbells">' + L('Dumbbells', 'Haltères') + '</button>' +
          '<button type="button" class="' + (p.equipment === 'gym' ? 'on' : '') + '" data-action="setEquipment" data-v="gym">' + L('Full gym', 'Salle') + '</button>' +
        '</div></div>' +
        '<div class="row2">' +
          '<label class="field" style="margin:0"><span>' + L('Weekly workouts', 'Séances / sem.') + '</span><input class="input" type="number" min="1" max="14" inputmode="numeric" data-bind="profile.weeklyGoal" value="' + p.weeklyGoal + '"></label>' +
          '<label class="field" style="margin:0"><span>' + L('Water (glasses/d)', 'Eau (verres/j)') + '</span><input class="input" type="number" min="4" max="20" inputmode="numeric" data-bind="profile.waterGoal" value="' + wg + '"></label>' +
        '</div>' +
        (wRec ? '<div class="sci-water-rec"><span>' + infoBtn('water') + '<span>' +
          (wgObj.auto
            ? L('Auto target:', 'Objectif auto :') + ' <b>' + (U ? U.fmtVol(wRec.totalL) : wRec.totalL + ' L') + '</b> (' + wRec.glasses + ' ' + L('glasses', 'verres') + (wgObj.extra > 0 ? ' · +' + wgObj.extra + ' ' + L('workout', 'séance') : '') + ')'
            : L('Recommended:', 'Recommandé :') + ' <b>' + (U ? U.fmtVol(wRec.totalL) : wRec.totalL + ' L') + '</b> (' + wRec.glasses + ' ' + L('glasses', 'verres') + ')') +
          '</span></span>' +
          (!wgObj.auto ? '<button type="button" class="sci-water-apply" data-action="applyWaterRec" data-v="' + wRec.glasses + '">' + L('Use Auto', 'Passer en auto') + '</button>' : '') + '</div>' : '') +
        '</section>';

      // Quick Milestones
      html += '<h2 class="section-title">' + L('Milestones', 'Palmarès') + '</h2>' +
        '<section class="card settings-card pad me-miles">' +
        '<div class="me-mile-grid">' +
          '<div><span class="eyebrow">Badges</span><b>' + badgeCount + '<small>/' + badgeTotal + '</small></b></div>' +
          '<div><span class="eyebrow">' + L('Records', 'Records') + '</span><b>' + prCount + '</b></div>' +
          '<div><span class="eyebrow">' + L('Freezes', 'Gels') + '</span><b>' + I.snowflake + (S.freezes || 0) + '</b></div>' +
        '</div>' +
        '<button class="btn btn-soft wide" data-action="goProgress">' + L('Open full Progress →', 'Voir tous mes Progrès →') + '</button></section>';

      // Optional Cloud Account card (V5.3)
      const accInfo = (window.SPARK_AI && typeof window.SPARK_AI.getAccount === 'function')
        ? window.SPARK_AI.getAccount()
        : { signedIn: false, email: '' };
      const accMeta = (accInfo.signedIn && window.SPARK_AI && typeof window.SPARK_AI.getLastBackupMeta === 'function')
        ? window.SPARK_AI.getLastBackupMeta() : null;
      const accSub = accMeta && accMeta.updatedAt
        ? L('Last backup: ', 'Dernière sauvegarde : ') + formatBackupTime(accMeta.updatedAt)
        : L('Signed in · Ready for Cloud backup', 'Connecté · Prêt pour le Cloud');
      html += '<h2 class="section-title">' + L('Account', 'Compte') + '</h2>' +
        '<section class="card settings-card pad auth-profile-card">' +
        (accInfo.signedIn
          ? '<div class="auth-profile-row"><div><b>' + esc(accInfo.email) + '</b><p class="muted small" style="margin:2px 0 0">' + esc(accSub) + '</p></div>' +
            '<button type="button" class="btn btn-soft btn-sm" data-action="openAuthSheet">' + L('Manage', 'Gérer') + '</button></div>' +
            '<div class="cloud-sync-row">' +
              '<button type="button" class="btn btn-accent btn-sm" data-action="cloudBackupNow"' + (cloudSyncBusy ? ' disabled' : '') + '>' + L('Back up', 'Sauvegarder') + '</button>' +
              '<button type="button" class="btn btn-soft btn-sm" data-action="cloudRestoreNow"' + (cloudSyncBusy ? ' disabled' : '') + '>' + L('Restore', 'Restaurer') + '</button>' +
            '</div>' +
            '<div class="cloud-auto-row"><span>' + L('Auto-backup after workouts', 'Auto-sauvegarde après séance') + '</span>' + sw('settings.autoCloudBackup', S.settings.autoCloudBackup !== false) + '</div>'
          : '<p class="muted small" style="margin:0 0 10px">' + L('Using local mode. Create an optional account to save progress across devices.', 'Vous utilisez le mode local. Créez un compte optionnel pour sauvegarder vos progrès sur tous vos appareils.') + '</p>' +
            '<button type="button" class="btn btn-soft wide" data-action="openAuthSheet">' + I.shield + L('Sign up / Sign in', 'Créer un compte / Se connecter') + '</button>') +
        '</section>';
    } else if (meTab === 'settings') {
      const isPro = !!s.proMode;
      const isAnat = s.figStyle !== 'classic';
      const cStyle = s.coachStyle || 'friendly';
      const mState = window.MUSIC ? window.MUSIC.getState() : { tracks: [] };
      const mParts = [];
      if (mState.tracks.length) mParts.push(mState.tracks.length + ' ' + L(mState.tracks.length === 1 ? 'MP3 track' : 'MP3 tracks', mState.tracks.length === 1 ? 'titre MP3' : 'titres MP3'));
      if (s.youtubeUrl) mParts.push('YouTube');
      if (s.spotifyUrl) mParts.push('Spotify');
      const mSummary = mParts.length ? mParts.join(' · ') : 'MP3, YouTube or Spotify';

      // Training & Visuals
      html += '<h2 class="section-title">' + L('Training & Visuals', 'Entraînement & Visuels') + '</h2><section class="card settings-card">' +
        '<div class="toggle-row" style="display:block"><div style="margin-bottom:10px"><b>' + L('Guided vs Pro Control', 'Mode Guidé vs Contrôle Pro') + '</b><span>' +
        L('Pro unlocks custom exercises, notes, tempo, supersets & live kg/reps logging.', 'Pro débloque les exos perso, notes, tempo, supersets et saisie kg/reps en séance.') + '</span></div>' +
        '<div class="seg small ' + (isPro ? 'is-right' : '') + '"><button class="' + (!isPro ? 'on' : '') + '" data-action="proMode" data-v="0">' + I.compass + L('Guided', 'Guidé') + '</button><button class="' + (isPro ? 'on' : '') + '" data-action="proMode" data-v="1">' + I.sliders + L('Pro', 'Pro') + '</button><i class="seg-thumb"></i></div></div>' +
        '<div class="toggle-row" style="display:block"><div style="margin-bottom:10px"><b>Exercise visuals</b><span>Switch between clean minimal figures and sculpted anatomy with active muscles.</span></div>' +
        '<div class="seg small ' + (isAnat ? 'is-right' : '') + '"><button class="' + (!isAnat ? 'on' : '') + '" data-action="setFigStyle" data-v="classic">' + I.runner + L('Minimal', 'Épuré') + '</button><button class="' + (isAnat ? 'on' : '') + '" data-action="setFigStyle" data-v="anatomy">' + I.dna + L('Anatomy', 'Anatomie') + '</button><i class="seg-thumb"></i></div></div>' +
        '<div class="toggle-row" style="display:block"><label class="field" style="margin:0"><span>' + L('Default rest for new exercises (sec)', 'Repos par défaut des nouveaux exos (sec)') + '</span><input class="input" type="number" min="0" max="300" step="5" inputmode="numeric" data-bind="settings.defaultRest" value="' + s.defaultRest + '"></label>' +
        (() => {
          const recR = recommendedRest(p.goalType || 'fit');
          const gLbl = p.goalType === 'cut' ? L('Fat loss', 'Sèche') : p.goalType === 'muscle' ? L('Muscle', 'Muscle') : p.goalType === 'strength' ? L('Strength', 'Force') : L('Fitness', 'Forme');
          return '<div class="sci-water-rec" style="margin-top:8px"><span>' + (s.restAuto !== false ? L('Auto-calibrated for ', 'Calibré auto pour ') : L('Suggested for ', 'Conseillé pour ')) + gLbl + ': <b>' + recR + ' s</b></span>' +
            ((s.restAuto === false || s.defaultRest !== recR) ? '<button type="button" class="sci-water-apply" data-action="applyRestRec">' + L('Use Auto', 'Auto') + '</button>' : '') + '</div>';
        })() +
        '</div></section>';

      // Coach & Audio
      html += '<h2 class="section-title">' + L('Coach & Audio', 'Coach & Audio') + '</h2><section class="card settings-card">' +
        '<div class="toggle-row" style="display:block"><div style="margin-bottom:10px"><b>Spark\'s personality</b><span>How your mini coach talks to you</span></div>' +
        '<div class="seg3">' +
        '<button class="' + (cStyle === 'friendly' ? 'on' : '') + '" data-action="coachStyle" data-v="friendly">' + I.smile + L('Friendly', 'Sympa') + '</button>' +
        '<button class="' + (cStyle === 'strict' ? 'on' : '') + '" data-action="coachStyle" data-v="strict">' + I.strict + L('Strict', 'Strict') + '</button>' +
        '<button class="' + (cStyle === 'funny' ? 'on' : '') + '" data-action="coachStyle" data-v="funny">' + I.funny + L('Funny', 'Drôle') + '</button></div></div>' +
        '<div class="toggle-row"><div><b>Voice coach</b><span>Announces exercises, sets and rest</span></div>' + sw('settings.voice', s.voice) + '</div>' +
        voicePicker() +
        '<div class="toggle-row" style="display:block"><div style="display:flex;justify-content:space-between"><b>Speech speed</b><span id="rate-val">' + (+s.rate).toFixed(1) + '×</span></div><input type="range" min="0.6" max="1.4" step="0.1" data-bind="settings.rate" value="' + s.rate + '"></div>' +
        '<div class="toggle-row"><div><b>Sound effects</b><span>Telemetry tones, countdown & completions</span></div>' + sw('settings.sounds', s.sounds) + '</div>' +
        '<div class="toggle-row"><div><b>Haptic feedback</b><span>Subtle vibration on actions & timers</span></div>' + sw('settings.haptics', s.haptics !== false) + '</div>' +
        '<div class="toggle-row"><div><b>' + L('Floating Spark IA button', 'Bouton flottant Spark IA') + '</b><span>' + L('Drag to move, drop on × to hide', 'Glisse pour déplacer, × pour masquer') + '</span></div>' + sw('settings.sparkFab', s.sparkFab !== false) + '</div>' +
        (s.sparkFab !== false && s.sparkFabPos ? '<div class="toggle-row"><button class="btn btn-soft wide" data-action="resetSparkFab">' + I.undo + L('Reset button position', 'Réinitialiser la position') + '</button></div>' : '') +
        '<div class="toggle-row"><button class="btn btn-soft wide" data-action="testVoice">' + I.sound + 'Test the coach</button></div></section>';

      // Workout Music
      html += '<h2 class="section-title">Workout music</h2><section class="card settings-card">' +
        '<div class="toggle-row"><div><b>Audio waves</b><span>Animated equalizer & glow during workouts</span></div>' + sw('settings.musicWaves', s.musicWaves !== false) + '</div>' +
        '<div class="toggle-row" style="display:block"><p class="muted small" style="margin-bottom:10px">' + esc(mSummary) + '</p>' +
        '<button class="btn btn-soft wide" data-action="plMusic">' + I.music + 'Configure music</button></div></section>';

      // Language, Units & Reminders
      html += '<h2 class="section-title">' + L('Language, Units & Reminders', 'Langue, Unités & Rappels') + '</h2><section class="card settings-card">' +
        '<div class="toggle-row" style="display:block"><div style="margin-bottom:10px"><b>Language</b><span>App & coach language</span></div>' + langSeg() + '</div>' +
        '<div class="toggle-row" style="display:block"><div style="margin-bottom:10px"><b>' + L('Units', 'Unités') + '</b><span>' + L('Stored in metric internally, displayed in your system', 'Stockées en métrique, affichées selon votre choix') + '</span></div>' + unitsSeg() + '</div>' +
        '<div class="toggle-row" style="display:grid;grid-template-columns:minmax(0,1fr);gap:10px"><label class="field" style="margin:0;min-width:0"><span>Reminder time</span><input class="input" type="time" data-bind="settings.reminderTime" value="' + esc(s.reminderTime || '') + '"></label>' +
        '<button class="btn btn-soft wide" data-action="enableNotif">' + I.bell + L('Enable notifications', 'Activer les notifications') + '</button>' +
        '<button class="btn btn-soft wide" data-action="testNotif">' + I.sparkles + L('Test notification', 'Tester la notification') + '</button></div></section>';
    } else {
      // Other: Appearance & Spark, Data & Backup, Install, About
      html += '<h2 class="section-title">Themes & Spark</h2><section class="card settings-card">' +
        '<div class="toggle-row" style="display:block"><div style="margin-bottom:10px"><b>App theme</b><span>Unlock with XP as you level up</span></div>' +
        '<div class="swatch-row">' + THEMES.map((th) => {
          const unlocked = (S.xp || 0) >= th.xp;
          const on = (s.theme || 'default') === th.id;
          return '<button class="swatch ' + (on ? 'on ' : '') + (unlocked ? '' : 'locked') + '" data-action="setTheme" data-v="' + th.id + '">' +
            '<span class="sw-dot" style="background:linear-gradient(135deg,' + th.sw[0] + ',' + th.sw[1] + ')"></span>' +
            '<b>' + th.name + '</b><small>' + (unlocked ? (on ? '✓' : '') : I.lock + th.xp + ' XP') + '</small></button>';
        }).join('') + '</div></div>' +
        '<div class="toggle-row" style="display:block"><div style="margin-bottom:10px"><b>Spark outfit</b><span>Unlock with XP as you level up</span></div>' +
        '<div class="swatch-row">' + OUTFITS.map((of) => {
          const unlocked = (S.xp || 0) >= of.xp;
          const on = (s.outfit || 'none') === of.id;
          return '<button class="swatch ' + (on ? 'on ' : '') + (unlocked ? '' : 'locked') + '" data-action="setOutfit" data-v="' + of.id + '">' +
            '<span class="sw-em">' + of.icon + '</span><b>' + of.name + '</b><small>' + (unlocked ? (on ? '✓' : '') : I.lock + of.xp + ' XP') + '</small></button>';
        }).join('') + '</div></div></section>';

      html += '<h2 class="section-title">' + L('Data & Backup', 'Données & Sauvegarde') + '</h2><section class="card settings-card pad" style="display:grid;gap:10px">' +
        '<p class="muted small">Everything stays private on this phone. Export a backup from time to time.</p>' +
        '<div class="row2"><button class="btn btn-soft" data-action="export">Export</button><button class="btn btn-soft" data-action="import">Import</button></div>' +
        '<button class="btn btn-soft" data-action="resetPresets">Restore default workouts</button>' +
        '<button class="btn btn-soft" data-action="openPrivacy">' + I.shield + L('Privacy & Local Data', 'Confidentialité & Données') + '</button>' +
        '<button class="btn btn-danger" data-action="eraseAll">Erase all data</button>' +
        '<input type="file" id="import-file" accept="application/json" hidden></section>';

      if (!(window.NATIVE && window.NATIVE.isNative)) {
        html += '<h2 class="section-title">Install on your phone</h2><section class="card settings-card pad">' +
          '<p class="small muted">iPhone: Safari → Share → <b style="color:var(--text)">Add to Home Screen</b>.<br>Android: Chrome → ⋮ → <b style="color:var(--text)">Install app</b>.<br>It works offline once installed.</p></section>';
      }

      html += '<section class="card settings-card pad me-about">' +
        '<p class="eyebrow">' + L('About', 'À propos') + '</p>' +
        '<p class="small" style="font-weight:700;margin-top:4px">My Health Sport v6.0 · ' + L('Training & Health', 'Sport & Santé') + '</p>' +
        '<p class="muted small" style="margin-top:4px">' + L('Offline-ready · Zero trackers · Private data.', 'Fonctionne hors-ligne · Zéro traceur · Données privées.') + '</p></section>';
    }

    return html;
  }

  const VIEWS = { today: viewToday, workouts: viewWorkouts, progress: viewProgress, settings: viewSettings };

  function render(keepScroll) {
    document.body.dataset.place = S.place;
    document.body.dataset.theme = S.settings.theme || 'default';
    document.body.dataset.mode = S.settings.proMode ? 'pro' : 'guided';
    const v = $('#view');
    const y = window.scrollY;
    if (!keepScroll) {
      v.className = 'view';
      void v.offsetWidth;
    } else {
      v.className = 'view no-anim';
    }
    v.innerHTML = VIEWS[S.tab]();
    mountFigures(v);
    $$('.nav button').forEach((b) => {
      const on = b.dataset.tab === S.tab;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    syncSparkFab();
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }

  /* ================= layers & back-button navigation ================= */
  const layerStack = [];
  let popBypass = 0;
  let exitArmedUntil = 0;
  let exitGuardTimer = null;

  function armExitGuard() {
    try {
      if (!history.state || !history.state.mhs) {
        history.pushState({ mhs: 'guard' }, '');
      }
    } catch (e) { /* ignore */ }
  }

  function openLayer(name, html, sheet) {
    let l = $('.layer-' + name);
    const isNew = !l;
    if (!l) {
      l = document.createElement('div');
      l.className = 'layer layer-' + name + (sheet ? ' sheet' : '');
      l.setAttribute('role', 'dialog');
      l.setAttribute('aria-modal', 'true');
      l.setAttribute('tabindex', '-1');
      l._opener = (document.activeElement && document.activeElement !== document.body) ? document.activeElement : null;
      $('#layers').appendChild(l);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        l.classList.add('open');
        if (!l.contains(document.activeElement)) {
          try { l.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
        }
      }));
    }
    l.innerHTML = html;
    mountFigures(l);
    document.body.style.overflow = 'hidden';
    document.body.classList.add('has-layer');
    if (isNew && name !== 'onb') {
      if (layerStack.indexOf(name) < 0) layerStack.push(name);
      try { history.pushState({ mhs: 'layer', name }, ''); } catch (e) { /* ignore */ }
    }
    return l;
  }
  function closeLayer(name, fromPop) {
    if (name === 'sparkai') saiOpen = false;
    const idx = layerStack.lastIndexOf(name);
    if (idx >= 0) layerStack.splice(idx, 1);
    if (!layerStack.length && !$('.layer-onb')) {
      document.body.classList.remove('has-layer');
    }
    const l = $('.layer-' + name);
    if (!l) return;
    const opener = l._opener;
    l.classList.remove('open');
    setTimeout(() => {
      l.remove();
      if (!$('#layers').children.length) {
        document.body.style.overflow = '';
        document.body.classList.remove('has-layer');
        if (opener && opener.isConnected && typeof opener.focus === 'function') {
          try { opener.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
        }
      }
    }, 380);
    if (!fromPop && name !== 'onb') {
      try {
        if (history.state && history.state.mhs === 'layer' && history.state.name === name) {
          popBypass++;
          history.back();
        }
      } catch (e) { /* ignore */ }
    }
  }

  /* ================= exercise info sheet ================= */
  function openExInfo(id) {
    const e = EX[id]; if (!e) return;
    const where = e.place === 'both' ? 'Home & Gym' : e.place === 'home' ? 'Home' : 'Gym';
    const delBtn = e.custom ? '<button class="btn btn-danger wide" style="margin-top:10px" data-action="delCustomEx" data-ex="' + esc(id) + '">' + I.trash + 'Delete</button>' : '';
    let legend = '';
    if (S.settings.figStyle !== 'classic' && window.ANATOMY) {
      const m = window.ANATOMY.musclesFor(e.anim, e.group);
      const pri = (m.p || []).map((k) => '<span class="m-pill pri"><i></i>' + esc(window.ANATOMY.label(k, LANG)) + ' <small>' + L('Primary', 'Primaire') + '</small></span>');
      const sec = (m.s || []).map((k) => '<span class="m-pill sec"><i></i>' + esc(window.ANATOMY.label(k, LANG)) + ' <small>' + L('Secondary', 'Secondaire') + '</small></span>');
      if (pri.length || sec.length) legend = '<div class="muscle-legend">' + pri.concat(sec).join('') + '</div>';
    }
    openLayer('info', '<div class="panel"><div class="grabber"></div><div class="sheet-fig">' + figStylePill(id) + slot(e.anim, '', e.group) + '</div>' +
      '<p class="eyebrow">' + where + ' · ' + esc(e.muscles) + (e.custom ? ' · ' + L('Custom', 'Perso') : '') + '</p><h2 class="hero-title" style="margin:6px 0 0">' + esc(e.name) + '</h2>' +
      '<p class="muted small">Default: ' + (e.type === 'time' ? e.value + ' seconds' : e.value + ' reps') + (e.kg ? ' · ' + e.kg + ' kg' : '') + '</p>' +
      legend +
      '<ul class="cues">' + e.cues.map((c, i) => '<li><b>' + (i + 1) + '</b><span>' + esc(c) + '</span></li>').join('') + '</ul>' +
      '<div class="row2"><button class="btn btn-soft" data-action="hearEx" data-ex="' + id + '">' + I.sound + 'Listen</button><button class="btn btn-accent" data-action="closeInfo">Got it</button></div>' +
      delBtn + '</div>', true);
  }

  /* ================= editor ================= */
  let E = null; // working copy

  function syncEditorInputs() {
    if (!E) return;
    const nameEl = $('#ed-name');
    if (nameEl) E.name = nameEl.value;
    $$('[data-ed-note]').forEach((el) => {
      const idx = +el.dataset.edNote;
      if (E.items[idx]) E.items[idx].note = el.value;
    });
    $$('[data-ed-tempo]').forEach((el) => {
      const idx = +el.dataset.edTempo;
      if (E.items[idx]) E.items[idx].tempo = el.value;
    });
  }

  function openEditor(id, fromPreset) {
    if (id) {
      const w = S.workouts.find((x) => x.id === id);
      if (!w) return;
      E = clone(w);
      E.__isNew = false;
    } else {
      E = { id: uid(), name: '', place: S.place, rounds: 1, items: [], __isNew: true };
    }
    renderEditor();
  }

  function stepper(label, val, unit, idx, field, extra) {
    return '<div class="stepper"><span class="st-label">' + label + (extra || '') + '</span><div class="st-row">' +
      '<button data-action="edStep" data-idx="' + idx + '" data-field="' + field + '" data-d="-1" aria-label="Decrease">' + I.minus + '</button>' +
      '<output>' + val + '<small>' + unit + '</small></output>' +
      '<button data-action="edStep" data-idx="' + idx + '" data-field="' + field + '" data-d="1" aria-label="Increase">' + I.plus + '</button></div></div>';
  }

  function editorItem(it, i) {
    const e = EX[it.ex];
    if (!e) return '';
    const typeToggle = ' <button class="type-toggle" data-action="edType" data-idx="' + i + '">' + (it.type === 'time' ? 'TIME ⇄' : 'REPS ⇄') + '</button>';
    const showPro = !!(S.settings.proMode || it.note || it.tempo || it.superset);
    let proHtml = '';
    if (showPro) {
      proHtml = '<div class="ed-pro">' +
        '<input class="input ed-note-in" data-ed-note="' + i + '" placeholder="' + L('Note (e.g. 30° bench, narrow grip)', 'Note (ex. banc 30°, prise serrée)') + '" value="' + esc(it.note || '') + '">' +
        '<div class="ed-pro-row">' +
        '<input class="input ed-tempo-in" data-ed-tempo="' + i + '" placeholder="Tempo (ex. 3-1-1)" value="' + esc(it.tempo || '') + '">' +
        (i < E.items.length - 1 ? '<button type="button" class="chip ' + (it.superset ? 'on' : '') + '" data-action="edSuperset" data-idx="' + i + '">⚡ Superset</button>' : '<span></span>') +
        '</div></div>';
    }
    return '<div class="card ed-item"><div class="ed-top"><span class="ed-num">' + (i + 1) + '</span><div class="ed-fig">' + slot(e.anim) + '</div>' +
      '<div class="ed-name"><b>' + esc(e.name) + '</b><span>' + esc(e.muscles) + '</span></div>' +
      '<div class="ed-move"><button class="icon-btn sm" data-action="edMove" data-idx="' + i + '" data-d="-1" aria-label="Move up">' + I.up + '</button>' +
      '<button class="icon-btn sm" data-action="edMove" data-idx="' + i + '" data-d="1" aria-label="Move down">' + I.down + '</button>' +
      '<button class="icon-btn sm" data-action="edRemove" data-idx="' + i + '" aria-label="Remove">' + I.trash + '</button></div></div>' +
      '<div class="ed-controls">' +
      stepper('Sets', it.sets, '', i, 'sets') +
      stepper(it.type === 'time' ? 'Time' : 'Reps', it.value, it.type === 'time' ? 's' : '', i, 'value', typeToggle) +
      stepper('Rest', it.rest, 's', i, 'rest') +
      (e.equip ? stepper('Weight', U ? U.toWeight(it.kg, 1) : it.kg, U ? U.wUnit() : 'kg', i, 'kg') : '<div></div>') +
      '</div>' + proHtml + '</div>';
  }

  function editorEstimate() {
    const e = estimate(E);
    return '≈ ' + e.min + ' min · ~' + e.kcal + ' kcal · ' + E.items.reduce((a, it) => a + it.sets, 0) * (E.rounds || 1) + ' sets total';
  }

  function renderEditor() {
    const y = ($('.layer-editor') || {}).scrollTop || 0;
    const isPro = !!S.settings.proMode;
    const html = '<div class="layer-head"><div class="layer-head-inner"><button class="icon-btn" data-action="closeEditor" aria-label="Close">' + I.back + '</button>' +
      '<h2>' + (E.__isNew ? 'New workout' : 'Edit workout') + '</h2><button class="btn btn-accent btn-sm" data-action="saveWorkout">Save</button></div></div>' +
      '<div class="layer-inner">' +
      '<label class="field"><span>' + L('Name', 'Nom') + '</span><input class="input" id="ed-name" placeholder="e.g. Morning Shred" value="' + esc(T(E.name)) + '"></label>' +
      '<div class="row2"><div class="field"><span>Workshop</span>' + placeSwitch(E.place, 'edPlace').replace('class="seg ', 'class="seg small ') + '</div>' +
      '<div class="field"><span>Rounds (circuit)</span>' + stepper('', E.rounds || 1, '×', -1, 'rounds').replace('<span class="st-label"></span>', '') + '</div></div>' +
      '<div class="ed-meta-row"><p class="muted small" id="ed-est">' + editorEstimate() + '</p>' +
      '<button type="button" class="chip ' + (isPro ? 'on' : '') + '" data-action="toggleEdPro">🎛️ Pro: ' + (isPro ? 'ON' : 'OFF') + '</button></div>' +
      '<div class="ed-list">' + (E.items.length ? E.items.map(editorItem).join('') : '<div class="card empty">No exercises yet. Add your first move 👇</div>') + '</div>' +
      '<button class="btn btn-ghost wide btn-lg" data-action="openPicker">' + I.plus + 'Add exercise</button>' +
      (!E.__isNew ? '<div class="row2" style="margin-top:24px"><button class="btn btn-soft" data-action="dupWorkout">' + I.copy + 'Duplicate</button><button class="btn btn-danger" data-action="delWorkout">' + I.trash + 'Delete</button></div>' : '') +
      '</div>';
    const l = openLayer('editor', html);
    l.scrollTop = y;
    // editor colours follow the workout's workshop while inheriting active theme ink
    l.style.setProperty('--accent', E.place === 'gym' ? 'var(--gym)' : 'var(--home)');
    l.style.removeProperty('--accent-ink');
  }

  function edStep(btn) {
    const idx = +btn.dataset.idx, field = btn.dataset.field, d = +btn.dataset.d;
    if (idx === -1) {
      E.rounds = clamp((E.rounds || 1) + d, 1, 10);
      btn.parentElement.querySelector('output').innerHTML = E.rounds + '<small>×</small>';
    } else {
      const it = E.items[idx];
      if (field === 'kg') {
        const imp = U && U.isImp();
        if (imp) {
          const curLb = U.toWeight(it.kg, 1);
          const nextLb = clamp(Math.round((curLb + d * 5) * 10) / 10, 0, 660);
          it.kg = U.fromWeight(nextLb);
          btn.parentElement.querySelector('output').innerHTML = nextLb + '<small>lbs</small>';
        } else {
          it.kg = clamp(Math.round((it.kg + d * 2.5) * 10) / 10, 0, 300);
          btn.parentElement.querySelector('output').innerHTML = it.kg + '<small>kg</small>';
        }
      } else {
        const steps = { sets: [1, 1, 10], rest: [5, 0, 300] };
        let cfg = steps[field];
        if (field === 'value') cfg = it.type === 'time' ? [5, 5, 600] : [1, 1, 100];
        it[field] = clamp(Math.round((it[field] + d * cfg[0]) * 10) / 10, cfg[1], cfg[2]);
        const unit = field === 'rest' ? 's' : field === 'value' && it.type === 'time' ? 's' : '';
        btn.parentElement.querySelector('output').innerHTML = it[field] + '<small>' + unit + '</small>';
      }
    }
    const est = $('#ed-est'); if (est) est.textContent = editorEstimate();
  }

  function openPicker() {
    pickerFilter = 'all';
    renderPicker();
  }
  let pickerFilter = 'all';
  function renderPicker() {
    const l = openLayer('picker', '<div class="layer-head"><div class="layer-head-inner"><button class="icon-btn" data-action="closePicker" aria-label="Back">' + I.back + '</button><h2>Add exercise</h2></div></div>' +
      '<div class="layer-inner">' + filterChips(pickerFilter, 'pickFilter') +
      '<button class="btn btn-soft btn-sm" style="margin:0 0 10px" data-action="openCustomEx">' + I.plus + 'Create custom exercise</button>' +
      '<div class="lib-grid">' + libraryList(E.place, pickerFilter, 'pickEx') + '</div></div>');
    l.style.setProperty('--accent', E.place === 'gym' ? 'var(--gym)' : 'var(--home)');
  }

  function saveWorkout() {
    syncEditorInputs();
    E.name = (E.name || '').trim() || L('My Workout', 'Ma séance');
    if (!E.items.length) { toast('Add at least one exercise'); return; }
    const w = clone(E); delete w.__isNew;
    const i = S.workouts.findIndex((x) => x.id === w.id);
    if (i >= 0) S.workouts[i] = w; else S.workouts.push(w);
    S.place = w.place;
    save();
    closeLayer('editor');
    render(true);
    if (window.SFX) window.SFX.success();
    toast('Workout saved ✓');
  }

  /* ================= player ================= */
  let PL = null, plTimer = null, plLast = 0, wakeLock = null;

  function buildSteps(w) {
    const steps = [];
    const R = w.rounds || 1;
    const items = (w.items || []).filter((it) => EX[it.ex]);
    for (let r = 1; r <= R; r++) {
      let i = 0;
      while (i < items.length) {
        const A = items[i];
        if (A.superset && i + 1 < items.length) {
          const B = items[i + 1];
          const maxS = Math.max(A.sets || 1, B.sets || 1);
          for (let s = 1; s <= maxS; s++) {
            if (s <= (A.sets || 1)) steps.push({ kind: 'work', it: A, set: s, round: r, superset: true });
            if (s <= (B.sets || 1)) steps.push({ kind: 'work', it: B, set: s, round: r, superset: true });
            steps.push({ kind: 'rest', it: B, dur: B.rest != null ? B.rest : (A.rest || 0) });
          }
          i += 2;
        } else {
          for (let s = 1; s <= (A.sets || 1); s++) {
            steps.push({ kind: 'work', it: A, set: s, round: r });
            steps.push({ kind: 'rest', it: A, dur: A.rest });
          }
          i += 1;
        }
      }
    }
    if (steps.length && steps[steps.length - 1].kind === 'rest') steps.pop();
    return steps.filter((s) => !(s.kind === 'rest' && s.dur <= 0));
  }

  function stepActual(idx) {
    const st = PL && PL.steps[idx];
    if (!st || !st.it) return { value: 0, kg: 0 };
    if (!PL.actuals[idx]) PL.actuals[idx] = { value: st.it.value, kg: st.it.kg || 0 };
    return PL.actuals[idx];
  }

  async function acquireWake() {
    if (window.NATIVE && typeof window.NATIVE.keepAwake === 'function' && window.NATIVE.keepAwake()) return;
    try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { wakeLock = null; }
  }
  function releaseWake() {
    if (window.NATIVE && typeof window.NATIVE.allowSleep === 'function') window.NATIVE.allowSleep();
    try { if (wakeLock) wakeLock.release(); } catch (e) { /* ignore */ }
    wakeLock = null;
  }
  document.addEventListener('visibilitychange', () => { if (PL && !PL.done && document.visibilityState === 'visible') acquireWake(); });

  function openSmartAdapt(w, rec, an) {
    const ad = window.RECOVERY.adaptWorkout(w, rec, EX);
    const stW = S.workouts.find((x) => x.kind === 'stretch');
    const sp = window.RECOVERY.smartPick(w, placeWorkouts(), stW, rec, EX);
    const alt = sp.switched && sp.alt && sp.alt.id !== w.id ? sp.alt : null;
    const zChips = (an.conflictingZones || []).map((z) =>
      '<span class="rec-pill is-fat">' + esc(window.RECOVERY.zoneLabel(z.id, LANG)) + ' ' + z.readiness + '% · ' + window.RECOVERY.formatEta(z.etaH, LANG) + '</span>'
    ).join('');
    const trig = an.triggerName ? L(' after ' + an.triggerName, ' après ' + T(an.triggerName)) : '';
    const sum = LANG === 'fr' ? ad.summaryFr : ad.summaryEn;
    openLayer('adapt', '<div class="panel adapt-sheet"><div class="grabber"></div>' +
      '<p class="eyebrow">' + ic('heartPulse', 'ic-fire ic-gap') + L('Smart adaptation', 'Adaptation intelligente') + '</p>' +
      '<h2 class="hero-title" style="margin:6px 0 8px">' + esc(w.name) + '</h2>' +
      '<p class="muted small">' + esc(L(
        'Target muscles are still fatigued' + trig + '. Choose how you want to train:',
        'Certains muscles ciblés sont encore fatigués' + trig + '. Choisissez votre mode :'
      )) + '</p>' +
      '<div class="adapt-chips">' + zChips + '</div>' +
      '<div class="adapt-actions">' +
        '<button type="button" class="btn btn-accent wide" data-action="startAdapt" data-id="' + esc(w.id) + '">' + L('Start Adapted', 'Lancer en mode Adapté') + ' <small>(' + esc(sum) + ')</small></button>' +
        (alt ? '<button type="button" class="btn btn-soft wide" data-action="startRaw" data-id="' + esc(alt.id) + '">' + L('Switch to ', 'Passer sur ') + esc(alt.name) + ' <small>(' + L('fresh', 'frais') + ')</small></button>' : '') +
        '<button type="button" class="btn btn-ghost wide" data-action="startRaw" data-id="' + esc(w.id) + '">' + L('Start full workout (100%)', 'Lancer en mode normal (100%)') + '</button>' +
      '</div></div>', true);
  }

  function startWorkout(id, opts) {
    opts = opts || {};
    const baseW = opts.workoutOverride || S.workouts.find((x) => x.id === id);
    if (!baseW || !baseW.items.length) { toast('Add exercises first'); return; }
    const rec = getRecovery();
    let runW = baseW;
    let isAdapted = !!opts.adapted;

    if (!opts.forceRaw && !opts.adapted && !opts.workoutOverride && rec && window.RECOVERY) {
      const an = window.RECOVERY.analyzeWorkout(baseW, rec, EX);
      if (an.status === 'overload') {
        openSmartAdapt(baseW, rec, an);
        return;
      }
    }
    if (opts.adapted && rec && window.RECOVERY) {
      runW = window.RECOVERY.adaptWorkout(baseW, rec, EX).workout;
      isAdapted = true;
    }

    const steps = buildSteps(runW);
    if (!steps.length) { toast('Add exercises first'); return; }
    initAudio();
    const workIdxs = steps.reduce((acc, s, idx) => { if (s.kind === 'work') acc.push(idx); return acc; }, []);
    PL = { w: runW, adapted: isAdapted, sourceWorkoutId: baseW.id, steps, workIdxs, i: -1, remaining: 10, total: 10, paused: false, elapsed: 0, kcal: 0, done: false, doneSet: new Set(), actuals: {}, lastSec: null, figKey: null, spokeHalf: false, spoke10: false, cueIdx: 0, cueT: 0, musicHidden: false };
    document.body.dataset.place = runW.place;
    openLayer('player', playerSkeleton(runW, workIdxs.length, isAdapted));
    syncMusicDock(false);
    startPlayerViz();
    acquireWake();
    enterStep(-1);
    plLast = performance.now();
    clearInterval(plTimer);
    plTimer = setInterval(plTick, 200);
  }

  function playerSkeleton(w, workCount, isAdapted) {
    const C = 2 * Math.PI * 58;
    const totalW = Math.max(1, workCount || 1);
    const waveBars = new Array(18).fill('<i></i>').join('');
    const segs = Array.from({ length: totalW }, (_, idx) => '<span class="pl-seg" data-wi="' + idx + '"><i></i></span>').join('');
    const isAnat = S.settings.figStyle !== 'classic';
    return '<div class="pl" data-phase="ready" data-paused="0">' +
      '<div class="pl-top"><button class="icon-btn" data-action="plQuit" aria-label="Quit">' + I.close + '</button>' +
      '<div class="pl-title"><b>' + esc(w.name) + '</b><div class="pl-tele"><span id="pl-elapsed">00:00</span><i class="pl-sep">·</i><span id="pl-kcal">0 kcal</span><i class="pl-sep">·</i><span id="pl-step-cnt">1/' + totalW + '</span>' + (isAdapted ? '<i class="pl-sep">·</i><span class="pl-adapt-tag">' + L('Adapted', 'Adapté') + '</span>' : '') + '</div></div>' +
      '<div style="display:flex;gap:8px"><button class="icon-btn" id="pl-music-btn" data-action="plMusic" aria-label="Music">' + I.music + '<span class="mini-eq" aria-hidden="true"><i></i><i></i><i></i></span></button>' +
      '<button class="icon-btn" data-action="plVoice" id="pl-voice" aria-label="Voice">' + (S.settings.voice ? I.sound : I.mute) + '</button></div></div>' +
      '<div class="pl-segs' + (totalW > 16 ? ' is-dense' : '') + '" id="pl-segs">' + segs + '</div>' +
      '<div class="pl-stage">' +
      '<div class="pl-phase-row"><span class="pl-phase-pill"><i class="pl-phase-dot"></i><span class="pl-phase" id="pl-phase">GET READY</span></span>' +
      '<div class="pl-phase-acts"><button type="button" class="fig-style-pill pl-swap-btn" id="pl-swap-btn" data-action="plSwapEx" aria-label="' + L('Swap exercise', 'Remplacer') + '" hidden>' + I.repeat + L('Swap', 'Remplacer') + '</button><button type="button" class="fig-style-pill pl-style-btn" id="pl-fig-style" data-action="plToggleFig" aria-label="Exercise visuals">' + (isAnat ? I.dna + L('Anatomy', 'Anatomie') : I.runner + L('Minimal', 'Épuré')) + '</button></div></div>' +
      '<h2 class="pl-name" id="pl-name"></h2><p class="pl-sub" id="pl-sub"></p>' +
      '<p class="pl-note" id="pl-note" hidden></p>' +
      '<div class="pl-fig" id="pl-fig"></div>' +
      '<div class="pl-count"><svg class="pl-ring" viewBox="0 0 140 140"><circle class="ticks" cx="70" cy="70" r="65"/><circle class="bg" cx="70" cy="70" r="58"/><circle class="fg" id="pl-ring" cx="70" cy="70" r="58" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="0"/></svg>' +
      '<div class="pl-num-wrap"><div class="pl-num" id="pl-num">10</div><div class="pl-unit" id="pl-unit">sec</div></div></div>' +
      '<div class="pl-wave" id="pl-wave" aria-hidden="true"' + (S.settings.musicWaves === false ? ' hidden' : '') + '>' + waveBars + '</div>' +
      '<p class="pl-cue" id="pl-cue"></p>' +
      '<div class="pl-upnext" id="pl-upnext" hidden></div></div>' +
      '<div class="pl-console"><div class="pl-extra" id="pl-extra"></div>' +
      '<div class="pl-controls"><button class="ctl" data-action="plPrev" aria-label="Previous">' + I.prev + '</button>' +
      '<button class="ctl main" id="pl-main" data-action="plMain" aria-label="Pause"></button>' +
      '<button class="ctl" data-action="plNext" aria-label="Next">' + I.next + '</button></div></div>' +
      '<div class="pl-music-dock" id="pl-music-dock" hidden></div></div>';
  }

  const curStep = () => (PL.i < 0 ? { kind: 'ready' } : PL.steps[PL.i]);
  function nextWorkIndex(from) {
    for (let j = from + 1; j < PL.steps.length; j++) if (PL.steps[j].kind === 'work') return j;
    return -1;
  }

  function sayWork(st) {
    const ex = EX[st.it.ex];
    const lang = LANG;
    const setTxt = st.it.sets > 1 ? VOICE[lang].setOf.replace('{s}', st.set).replace('{n}', st.it.sets) : '';
    say(st.it.type === 'time' ? 'time' : 'reps', { name: ex.name, set: setTxt, v: st.it.value });
  }

  function enterStep(i) {
    PL.i = i;
    PL.spokeHalf = false; PL.spoke10 = false; PL.lastSec = null; PL.cueIdx = 0; PL.cueT = 0; PL.stepWorkSec = 0;
    const st = curStep();
    if (st.kind === 'ready') {
      PL.total = PL.remaining = 10;
      say('ready', { name: EX[PL.steps[0].it.ex].name });
    } else if (st.kind === 'work') {
      if (st.it.type === 'time') { PL.total = PL.remaining = st.it.value; } else { PL.total = PL.remaining = null; }
      if (window.SFX) window.SFX.work();
      sayWork(st);
    } else {
      PL.total = PL.remaining = st.dur;
      if (window.SFX) window.SFX.rest();
      const nx = PL.steps[nextWorkIndex(i)];
      say('rest', { secs: st.dur, name: nx ? EX[nx.it.ex].name : '' });
    }
    const ringEl = $('#pl-ring');
    if (ringEl) {
      ringEl.classList.add('snap');
      requestAnimationFrame(() => ringEl.classList.remove('snap'));
    }
    renderPlayerStep();
    updatePlayerDynamic();
  }

  function plNext() {
    if (!PL || PL.done) return;
    if (curStep().kind === 'work') PL.doneSet.add(PL.i);
    if (PL.i >= PL.steps.length - 1) { finishWorkout(); return; }
    enterStep(PL.i + 1);
  }

  function plPrev() {
    if (!PL || PL.done) return;
    const st = curStep();
    let j;
    if (st.kind === 'rest') j = PL.i - 1;
    else { j = PL.i - 1; while (j >= 0 && PL.steps[j].kind !== 'work') j--; }
    if (j < 0) j = PL.i < 0 ? -1 : 0;
    enterStep(j);
  }

  function plTick() {
    const now = performance.now();
    const dt = Math.min(1, (now - plLast) / 1000);
    plLast = now;
    if (!PL || PL.done || PL.paused) return;
    PL.elapsed += dt;
    const st = curStep();
    const kg = S.profile.weight || 75;
    const curEx = EX[st.it.ex];
    if (st.kind === 'work') PL.stepWorkSec = (PL.stepWorkSec || 0) + dt;
    if (curEx && curEx.calcMode !== 'none' && curEx.met > 0) {
      let effMet = 1.5;
      if (st.kind === 'work') {
        if (st.it && st.it.type === 'reps') {
          const maxActiveSec = Math.max(45, (stepActual(PL.i).value || 10) * 4.5);
          effMet = (PL.stepWorkSec || 0) <= maxActiveSec ? curEx.met : 1.5;
        } else {
          effMet = curEx.met;
        }
      }
      PL.kcal += effMet * kg * dt / 3600;
    }

    // rotate coaching cues during work
    if (st.kind === 'work') {
      PL.cueT += dt;
      if (PL.cueT > 6) { PL.cueT = 0; PL.cueIdx++; showCue(); }
    }

    if (PL.remaining != null) {
      PL.remaining -= dt;
      const sec = Math.ceil(PL.remaining);
      if (sec !== PL.lastSec) {
        PL.lastSec = sec;
        if (sec <= 3 && sec > 0) { if (window.SFX) window.SFX.tick(sec); }
        if (st.kind === 'work') {
          if (!PL.spokeHalf && PL.total >= 20 && PL.remaining <= PL.total / 2) { PL.spokeHalf = true; say('half'); }
          if (!PL.spoke10 && PL.total >= 30 && sec === 10) { PL.spoke10 = true; say('ten'); }
        }
      }
      if (PL.remaining <= 0) { plNext(); return; }
    }
    updatePlayerDynamic();
  }

  function showCue() {
    const st = curStep();
    const el = $('#pl-cue'); if (!el) return;
    let txt = '';
    if (st.kind === 'work') {
      const cues = EX[st.it.ex].cues;
      txt = cues[PL.cueIdx % cues.length];
    } else if (st.kind === 'rest') {
      txt = 'Breathe deeply. Shake it out. Drink some water 💧';
    } else {
      txt = 'Clear some space and get in position.';
    }
    el.style.opacity = 0;
    setTimeout(() => { el.textContent = txt; el.style.opacity = 1; }, 180);
  }

  function renderPlayerStep() {
    const st = curStep();
    const pl = $('.pl'); if (!pl) return;
    const phase = st.kind === 'ready' ? 'ready' : st.kind;
    pl.dataset.phase = phase;
    pl.dataset.paused = PL.paused ? '1' : '0';
    let name = '', sub = '', noteTxt = '', phaseLbl = '', figAnim, figGroup = '', unit = 'sec';
    const R = PL.w.rounds || 1;
    if (st.kind === 'ready') {
      const ex = EX[PL.steps[0].it.ex];
      phaseLbl = 'GET READY';
      name = ex.name; sub = 'First exercise'; figAnim = ex.anim; figGroup = ex.group || '';
    } else if (st.kind === 'work') {
      const ex = EX[st.it.ex];
      const act = stepActual(PL.i);
      phaseLbl = L('WORK', 'EFFORT') + (st.superset ? ' · SUPERSET' : '');
      name = ex.name;
      sub = 'Set ' + st.set + ' of ' + st.it.sets + (R > 1 ? ' · Round ' + st.round + '/' + R : '') + ((ex.equip || act.kg > 0) && act.kg ? ' · ' + (U ? U.fmtWeight(act.kg, 1) : act.kg + ' kg') : '');
      figAnim = ex.anim; figGroup = ex.group || '';
      unit = st.it.type === 'time' ? 'sec' : 'reps';
      const nParts = [];
      if (st.it.note) nParts.push(st.it.note);
      if (st.it.tempo) nParts.push('Tempo ' + st.it.tempo);
      const lp = S.lastPerf && S.lastPerf[st.it.ex];
      if (lp) {
        nParts.push(L('Last: ', 'Dernière : ') + (lp.kg > 0 ? lp.value + ' × ' + (U ? U.fmtWeight(lp.kg, 1) : lp.kg + ' kg') : lp.type === 'time' ? lp.value + ' s' : lp.value + ' reps'));
      }
      noteTxt = nParts.join(' · ');
    } else {
      const nx = PL.steps[nextWorkIndex(PL.i)];
      const ex = EX[nx.it.ex];
      phaseLbl = 'REST';
      name = 'Next: ' + ex.name;
      sub = 'Set ' + nx.set + ' of ' + nx.it.sets + ' · ' + valueLabel(nx.it) + (ex.equip && nx.it.kg ? ' · ' + (U ? U.fmtWeight(nx.it.kg, 1) : nx.it.kg + ' kg') : '');
      figAnim = ex.anim; figGroup = ex.group || '';
    }
    $('#pl-phase').textContent = PL.paused ? L('PAUSED', 'PAUSE') : phaseLbl;
    const styleBtn = $('#pl-fig-style');
    if (styleBtn) styleBtn.innerHTML = S.settings.figStyle === 'classic' ? (I.runner + L('Minimal', 'Épuré')) : (I.dna + L('Anatomy', 'Anatomie'));
    const swapBtn = $('#pl-swap-btn');
    if (swapBtn) swapBtn.hidden = st.kind !== 'work';
    const stepCntEl = $('#pl-step-cnt');
    if (stepCntEl && PL.workIdxs) {
      let curW = 1;
      for (let wi = 0; wi < PL.workIdxs.length; wi++) {
        if (PL.workIdxs[wi] <= PL.i) curW = wi + 1;
      }
      stepCntEl.textContent = curW + '/' + PL.workIdxs.length;
    }
    const upEl = $('#pl-upnext');
    if (upEl) {
      if (st.kind === 'work' && !PL.paused) {
        const nxIdx = nextWorkIndex(PL.i);
        if (nxIdx >= 0) {
          const nx = PL.steps[nxIdx];
          upEl.textContent = L('Up next', 'Ensuite') + ' · ' + EX[nx.it.ex].name + ' · ' + valueLabel(nx.it);
        } else {
          upEl.textContent = L('Final set!', 'Dernière série !');
        }
        upEl.hidden = false;
      } else {
        upEl.hidden = true;
      }
    }
    $('#pl-name').textContent = name;
    $('#pl-sub').textContent = sub;
    const noteEl = $('#pl-note');
    if (noteEl) {
      noteEl.textContent = noteTxt;
      noteEl.hidden = !noteTxt;
    }
    $('#pl-unit').textContent = unit;
    const figKey = (S.settings.figStyle || 'anatomy') + ':' + figAnim + ':' + figGroup;
    if (PL.figKey !== figKey) {
      PL.figKey = figKey;
      const box = $('#pl-fig');
      box.innerHTML = '';
      box.appendChild(window.FIG.create(figAnim, { group: figGroup }));
    }
    const fig = $('#pl-fig svg');
    if (fig) window.FIG.setFrozen(fig, PL.paused);

    const main = $('#pl-main');
    const isReps = st.kind === 'work' && st.it.type === 'reps';
    main.classList.toggle('is-done', isReps);
    main.setAttribute('aria-label', isReps ? L('Done', 'Fait') : PL.paused ? L('Resume', 'Reprendre') : L('Pause', 'Pause'));
    main.innerHTML = isReps ? I.check + 'DONE' : PL.paused ? I.play : I.pause;

    const extra = $('#pl-extra');
    if (st.kind === 'rest') extra.innerHTML = '<button class="btn btn-soft btn-sm" data-action="plAdd">+15s</button><button class="btn btn-soft btn-sm" data-action="plNext">Skip rest</button>';
    else if (st.kind === 'ready') extra.innerHTML = '<button class="btn btn-soft btn-sm" data-action="plNext">Skip · Start now</button>';
    else if (isReps) {
      const ex = EX[st.it.ex];
      const isPro = !!S.settings.proMode;
      if (isPro) {
        const act = stepActual(PL.i);
        const lp = S.lastPerf && S.lastPerf[st.it.ex];
        const lpTxt = lp ? L('Last: ', 'Dernière : ') + (lp.kg > 0 ? (U ? U.fmtWeight(lp.kg, 1) : lp.kg + ' kg') + ' × ' : '') + lp.value + (lp.type === 'time' ? 's' : ' reps') : '';
        const imp = U && U.isImp();
        const wStep = imp ? 5 : 2.5;
        extra.innerHTML = (lpTxt ? '<div class="pl-lastperf">' + esc(lpTxt) + '</div>' : '') +
          '<div class="pl-live">' +
          '<span class="live-chip"><button type="button" data-action="plLive" data-f="value" data-d="-1" aria-label="Decrease">−</button><b id="lv-val">' + act.value + ' reps</b><button type="button" data-action="plLive" data-f="value" data-d="1" aria-label="Increase">+</button></span>' +
          ((ex.equip || st.it.kg > 0) ? '<span class="live-chip"><button type="button" data-action="plLive" data-f="kg" data-d="-' + wStep + '" aria-label="Decrease">−</button><b id="lv-kg">' + (U ? U.fmtWeight(act.kg, 1) : act.kg + ' kg') + '</b><button type="button" data-action="plLive" data-f="kg" data-d="' + wStep + '" aria-label="Increase">+</button></span>' : '') +
          '</div>';
      } else {
        extra.innerHTML = '<button class="btn btn-soft btn-sm" data-action="plMain2">' + (PL.paused ? I.play + 'Resume' : I.pause + 'Pause') + '</button>';
      }
    } else extra.innerHTML = '';
    showCue();
  }

  function updatePlayerDynamic() {
    if (!PL) return;
    const st = curStep();
    const C = 2 * Math.PI * 58;
    const num = $('#pl-num'), ringEl = $('#pl-ring'), el = $('#pl-elapsed'), kcalEl = $('#pl-kcal');
    const countEl = $('.pl-count');
    if (!num) return;
    if (PL.remaining != null) {
      const sec = Math.max(0, Math.ceil(PL.remaining));
      num.textContent = sec;
      ringEl.setAttribute('stroke-dashoffset', (C * (1 - Math.max(0, PL.remaining) / PL.total)).toFixed(1));
      if (countEl) countEl.classList.toggle('is-urgent', !PL.paused && sec <= 3 && sec > 0);
    } else {
      num.textContent = stepActual(PL.i).value;
      ringEl.setAttribute('stroke-dashoffset', '0');
      if (countEl) countEl.classList.remove('is-urgent');
    }
    el.textContent = mmss(PL.elapsed);
    if (kcalEl) kcalEl.textContent = Math.round(PL.kcal) + ' kcal';
    const segWrap = $('#pl-segs');
    if (segWrap && PL.workIdxs) {
      const nxIdx = (PL.i >= 0 && st.kind === 'rest') ? nextWorkIndex(PL.i) : -1;
      const segs = segWrap.children;
      for (let wi = 0; wi < PL.workIdxs.length && wi < segs.length; wi++) {
        const stepIdx = PL.workIdxs[wi];
        const seg = segs[wi];
        const fill = seg.firstChild;
        if (PL.doneSet.has(stepIdx) || stepIdx < PL.i) {
          seg.className = 'pl-seg done';
          if (fill) fill.style.width = '100%';
        } else if (stepIdx === PL.i) {
          seg.className = 'pl-seg cur';
          const pct = (PL.remaining != null && PL.total > 0) ? clamp(((PL.total - PL.remaining) / PL.total) * 100, 6, 100) : 100;
          if (fill) fill.style.width = pct.toFixed(1) + '%';
        } else if (stepIdx === nxIdx) {
          seg.className = 'pl-seg next';
          if (fill) fill.style.width = '0%';
        } else {
          seg.className = 'pl-seg';
          if (fill) fill.style.width = '0%';
        }
      }
    }
  }

  function togglePause() {
    if (!PL || PL.done) return;
    PL.paused = !PL.paused;
    if (PL.paused) cancelSpeech();
    renderPlayerStep();
  }

  function finishWorkout() {
    PL.done = true;
    clearInterval(plTimer);
    if (window.MUSIC) window.MUSIC.stopViz();
    let volume = 0;
    let newPR = false;
    const groups = {};
    PL.doneSet.forEach((idx) => {
      const st = PL.steps[idx];
      if (!st || st.kind !== 'work') return;
      const it = st.it, ex = EX[it.ex];
      const act = stepActual(idx);
      if (it.type === 'reps' && act.kg > 0) volume += act.value * act.kg;
      if (ex && ex.group) groups[ex.group] = (groups[ex.group] || 0) + 1;
      const had = !!S.prs[it.ex];
      const cur = S.prs[it.ex] || {};
      if (act.kg > 0 && (!cur.kg || act.kg > cur.kg)) { cur.kg = act.kg; if (had) newPR = true; }
      if (it.type === 'reps' && (!cur.reps || act.value > cur.reps)) { cur.reps = act.value; if (had) newPR = true; }
      if (it.type === 'time' && (!cur.sec || act.value > cur.sec)) { cur.sec = act.value; if (had) newPR = true; }
      if (it.type === 'reps' && act.kg > 0 && act.value > 0 && SCI) {
        const e1 = SCI.epley1RM(act.kg, act.value);
        if (e1 > (cur.oneRM || 0)) {
          cur.oneRM = e1;
          cur.bestSet = { kg: act.kg, reps: act.value };
          if (had) newPR = true;
        }
      }
      S.prs[it.ex] = cur;
      S.lastPerf[it.ex] = { value: act.value, kg: act.kg || 0, type: it.type, date: dk() };
    });
    const actMap = {};
    PL.doneSet.forEach((idx) => { actMap[idx] = stepActual(idx); });
    const fatigue = window.RECOVERY
      ? window.RECOVERY.computeWorkoutFatigue(PL.w, PL.doneSet, PL.steps, actMap, EX)
      : {};
    const entry = {
      id: uid(), date: new Date().toISOString(), day: dk(), workoutId: PL.w.id, name: PL.w.name, place: PL.w.place,
      kind: PL.w.kind || 'workout',
      duration: Math.round(PL.elapsed), kcal: Math.round(PL.kcal), sets: PL.doneSet.size, volume: Math.round(volume), groups, fatigue, feeling: null
    };
    S.history.unshift(entry);
    const earnedXP = 100 + entry.sets * 5;
    addXP(earnedXP, true);
    if (S.program && !PL.w.kind && window.PROGRAMS) {
      const before = window.PROGRAMS.progress(S.program, S.customPrograms);
      if (before && !before.finished) {
        S.program.completed = (S.program.completed || 0) + 1;
        const after = window.PROGRAMS.progress(S.program, S.customPrograms);
        if (after && after.finished) {
          addXP(200, true);
          setTimeout(() => { confetti(); toast(L('Program complete! +200 XP 🏆', 'Programme terminé ! +200 XP 🏆')); }, 600);
        }
      }
    }
    completeQuest('workout');
    save();
    if (S.settings.autoCloudBackup !== false && window.SPARK_AI && typeof window.SPARK_AI.getAccount === 'function' && window.SPARK_AI.getAccount().signedIn && typeof window.SPARK_AI.uploadBackupAsync === 'function' && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
      try {
        window.SPARK_AI.uploadBackupAsync(JSON.parse(JSON.stringify(S)), LANG).catch(() => {});
      } catch (e) { /* silent auto-backup */ }
    }
    PL.entryId = entry.id;
    const recAfter = getRecovery();
    const recNoteHtml = (recAfter && window.RECOVERY && recAfter.fatiguedZones.length)
      ? '<div class="ch-impact compact">' + recAfter.fatiguedZones.slice(0, 2).map((z) =>
          '<span class="rec-pill is-fat">' + esc(window.RECOVERY.zoneLabel(z.id, LANG)) + ' ' + z.readiness + '% · ' + window.RECOVERY.formatEta(z.etaH, LANG) + '</span>'
        ).join('') + '</div>'
      : (PL.w.kind === 'stretch' ? '<p class="small" style="color:#34d399;margin-top:8px;font-weight:700">' + L('Recovery boost active: +12% faster recovery!', 'Boost récup actif : +12% de récupération !') + '</p>' : '');
    const spIntro = window.SPARK
      ? window.SPARK.finishIntro(Object.assign(sparkCtx(), { newPR }))
      : { mood: 'done', text: L('Mission complete!', 'Mission accomplie !') };
    const pl = $('.pl');
    pl.dataset.phase = 'work';
    pl.innerHTML = '<div class="done"><div class="done-badge">' + I.check + '</div><p class="eyebrow">' + esc(PL.w.name) + '</p><h2>Workout<br>complete!</h2>' +
      '<p class="muted" style="margin-top:6px">' + L('Streak: ' + streak() + ' day' + (streak() === 1 ? '' : 's'), 'Série : ' + streak() + ' jour' + (streak() === 1 ? '' : 's')) + ' · <b style="color:var(--accent)">+' + earnedXP + ' XP</b></p>' +
      '<div class="done-stats"><div class="card"><p class="eyebrow">Time</p><p class="big">' + mmss(entry.duration) + '</p></div>' +
      '<div class="card"><p class="eyebrow">' + (entry.kcal > 0 ? 'Kcal' : L('Mode', 'Mode')) + '</p><p class="big">' + (entry.kcal > 0 ? entry.kcal : L('Free', 'Libre')) + '</p></div>' +
      '<div class="card"><p class="eyebrow">Sets</p><p class="big">' + entry.sets + '</p></div></div>' +
      recNoteHtml +
      '<p class="eyebrow">How did it feel?</p><div class="feel">' + FEEL.map((f, i) => '<button data-action="feel" data-v="' + i + '">' + f.e + '<span>' + f.l + '</span></button>').join('') + '</div>' +
      '<div class="done-spark" id="done-spark"><div class="done-spark-fig" id="done-spark-fig">' + mascotSVG(spIntro.mood) + '</div><p id="done-spark-msg">“' + esc(spIntro.text) + '”</p></div>' +
      '<div id="done-prog"></div>' +
      (!PL.w.kind && S.workouts.some((x) => x.kind === 'stretch') ? '<button class="btn btn-soft wide" style="margin-bottom:10px" data-action="plStretch">' + I.stretch + L('Stretch 3 min', 'Étirements 3 min') + '</button>' : '') +
      '<div class="row2"><button class="btn btn-soft btn-lg" data-action="shareHist" data-id="' + esc(entry.id) + '">' + I.share + L('Share', 'Partager') + '</button>' +
      '<button class="btn btn-accent btn-lg" data-action="plClose">Finish</button></div></div>';
    fanfare();
    say('done');
    confetti();
    releaseWake();
  }

  /* ================= V2: Body Measurements sheet ================= */
  function openMeasurements() {
    const ms = S.measurements.slice().sort((a, b) => a.date.localeCompare(b.date));
    const last = ms.length ? ms[ms.length - 1] : {};
    const lu = U ? U.lenUnit() : 'cm';
    const show = (v) => v ? (U ? U.toLen(v, 1) : v) : '';
    const ph = (cm) => U && U.isImp() ? U.toLen(cm, 1).toFixed(1) : String(cm);
    openLayer('meas', '<div class="panel"><div class="grabber"></div>' +
      '<p class="eyebrow">Body measurements</p><h2 class="hero-title" style="margin:4px 0 14px">' + L('Log today', 'Mesures du jour') + ' (' + lu + ')</h2>' +
      '<div class="row2"><label class="field"><span>' + L('Waist', 'Taille') + ' (' + lu + ')</span><input class="input" id="m-waist" type="number" step="0.1" inputmode="decimal" placeholder="' + ph(88) + '" value="' + show(last.waist) + '"></label>' +
      '<label class="field"><span>' + L('Chest', 'Poitrine') + ' (' + lu + ')</span><input class="input" id="m-chest" type="number" step="0.1" inputmode="decimal" placeholder="' + ph(98) + '" value="' + show(last.chest) + '"></label></div>' +
      '<div class="row2"><label class="field"><span>' + L('Arms', 'Bras') + ' (' + lu + ')</span><input class="input" id="m-arms" type="number" step="0.1" inputmode="decimal" placeholder="' + ph(34) + '" value="' + show(last.arms) + '"></label>' +
      '<label class="field"><span>' + L('Thighs', 'Cuisses') + ' (' + lu + ')</span><input class="input" id="m-thighs" type="number" step="0.1" inputmode="decimal" placeholder="' + ph(56) + '" value="' + show(last.thighs) + '"></label></div>' +
      '<div class="row2" style="margin-top:8px"><button class="btn btn-soft" data-action="closeMeas">Cancel</button><button class="btn btn-accent" data-action="saveMeas">Save (+15 XP)</button></div></div>', true);
  }

  /* ================= V3.15: Flash Challenges & Pro Timers ================= */
  let CH = null, chTimer = null;

  function renderChallenge() {
    if (!CH) return;
    const ch = CH.ch;
    const name = LANG === 'fr' ? ch.name.fr : ch.name.en;
    const desc = LANG === 'fr' ? ch.desc.fr : ch.desc.en;
    const C = 2 * Math.PI * 58;
    const pct = CH.target > 0 ? clamp(CH.val / CH.target, 0, 1) : 0;
    const rec = getRecovery();
    const pz = window.BONUS ? window.BONUS.primaryZoneOf(ch) : null;
    const zr = (rec && pz && rec.zones[pz]) ? rec.zones[pz].readiness : 100;
    const warnHtml = zr < 60 && window.RECOVERY
      ? '<span class="rec-pill is-fat">' + esc(window.RECOVERY.zoneLabel(pz, LANG)) + ' ' + zr + '% · ' + L('Lighter tier suggested', 'Palier allégé conseillé') + '</span>'
      : '';

    const unitLbl = ch.unit === 'm' ? 'm' : ch.unit === 'floors' ? L('floors', 'étages') : 'reps';
    const tiersHtml = '<div class="ch-tiers">' + ch.tiers.map((t) => {
      const lbl = ch.type === 'time' ? mmss(t) : (t + (ch.unit ? ' ' + (ch.unit === 'm' ? 'm' : L('fl', 'ét.')) : ''));
      return '<button type="button" class="chip' + (CH.target === t ? ' on' : '') + '" data-action="chTier" data-v="' + t + '">' + lbl + '</button>';
    }).join('') + '</div>';

    let ctrlHtml = '';
    if (ch.type === 'reps') {
      const incs = (ch.increments || [5, 10, 20, 25]);
      ctrlHtml = '<div class="ch-inc-grid">' +
        incs.map((n) => '<button type="button" class="btn btn-soft ch-inc" data-action="chAdd" data-d="' + n + '">+' + n + (ch.unit === 'm' ? 'm' : '') + '</button>').join('') +
        '</div>' +
        '<div class="ch-aux-row">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-action="chAdd" data-d="-' + (incs[0] || 5) + '">-' + (incs[0] || 5) + (ch.unit === 'm' ? 'm' : '') + '</button>' +
          '<button type="button" class="btn btn-soft btn-sm" id="ch-rest-btn" data-action="chRest">' + (CH.resting ? L('Rest ', 'Repos ') + CH.restRem + 's' : L('Rest 30s', 'Repos 30s')) + '</button>' +
        '</div>';
    } else {
      ctrlHtml = '<div class="ch-hold-row">' +
        '<button type="button" class="btn btn-accent btn-lg wide" id="ch-hold-btn" data-action="chToggleHold">' +
        (CH.running ? (I.pause + L('Pause hold', 'Pause')) : (I.play + (CH.val > 0 ? L('Resume', 'Reprendre') : L('Start timer', 'Démarrer')))) +
        '</button></div>' +
        '<p class="muted small" id="ch-rest-line" style="text-align:center;margin-top:8px">' + (CH.running ? L('Hold strong! Auto-saves on finish.', 'Tiens bon ! Enregistrement auto à la fin.') : (CH.val > 0 ? L('Rest: ', 'Repos : ') + mmss(CH.restElapsed) : L('Cumulative timer — pause anytime.', 'Chrono cumulatif — mets en pause librement.'))) + '</p>';
    }

    const html = '<div class="pl ch-pl" data-phase="' + (CH.running ? 'work' : (CH.resting ? 'rest' : 'ready')) + '">' +
      '<div class="pl-top"><button class="icon-btn" data-action="chClose" aria-label="Quit">' + I.close + '</button>' +
      '<div class="pl-title"><b>' + esc(name) + '</b><div class="pl-tele"><span id="ch-elapsed">' + mmss(CH.elapsed) + '</span><i class="pl-sep">·</i><span>+' + ch.xp + ' XP</span></div></div>' +
      '<span style="width:40px"></span></div>' +
      '<div class="ch-stage">' +
        tiersHtml +
        (warnHtml ? '<div style="margin-top:8px">' + warnHtml + '</div>' : '') +
        '<div class="pl-fig ch-fig">' + slot(ch.anim, '', ch.group) + '</div>' +
        '<div class="pl-count">' +
          '<svg class="pl-ring" viewBox="0 0 140 140"><circle class="ticks" cx="70" cy="70" r="65"/><circle class="bg" cx="70" cy="70" r="58"/><circle class="fg" id="ch-ring" cx="70" cy="70" r="58" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct)).toFixed(1) + '"/></svg>' +
          '<div class="pl-num-wrap"><div class="pl-num" id="ch-num">' + (ch.type === 'time' ? mmss(CH.val) : CH.val) + '</div><div class="pl-unit" id="ch-unit">/ ' + (ch.type === 'time' ? mmss(CH.target) : CH.target + ' ' + unitLbl) + '</div></div>' +
        '</div>' +
        '<p class="muted small ch-desc">' + esc(desc) + '</p>' +
      '</div>' +
      '<div class="pl-console">' + ctrlHtml +
        '<button type="button" class="btn btn-accent wide" style="margin-top:10px" data-action="chFinish"' + (CH.val <= 0 ? ' disabled' : '') + '>' + I.check + L('Finish & Log Recovery', 'Terminer & Suivre la récup.') + '</button>' +
      '</div></div>';

    openLayer('challenge', html);
  }

  function updateChallengeDynamic() {
    if (!CH || CH.done) return;
    const ch = CH.ch;
    const el = $('#ch-elapsed');
    if (el) el.textContent = mmss(CH.elapsed);
    const num = $('#ch-num');
    if (num) num.textContent = ch.type === 'time' ? mmss(CH.val) : CH.val;
    const ringEl = $('#ch-ring');
    if (ringEl) {
      const C = 2 * Math.PI * 58;
      const pct = CH.target > 0 ? clamp(CH.val / CH.target, 0, 1) : 0;
      ringEl.setAttribute('stroke-dashoffset', (C * (1 - pct)).toFixed(1));
    }
    const rb = $('#ch-rest-btn');
    if (rb && ch.type === 'reps') {
      rb.textContent = CH.resting ? L('Rest ', 'Repos ') + CH.restRem + 's' : L('Rest 30s', 'Repos 30s');
    }
    const rl = $('#ch-rest-line');
    if (rl && ch.type === 'time' && !CH.running && CH.val > 0) {
      rl.textContent = L('Rest: ', 'Repos : ') + mmss(CH.restElapsed);
    }
    const finBtn = $('[data-action="chFinish"]');
    if (finBtn) finBtn.disabled = CH.val <= 0;
    const root = $('.ch-pl');
    if (root) root.dataset.phase = CH.running ? 'work' : (CH.resting ? 'rest' : 'ready');
  }

  function chTick() {
    if (!CH || CH.done) return;
    CH.elapsed += 1;
    if (CH.ch.type === 'reps') {
      if (CH.resting) {
        CH.restRem -= 1;
        if (CH.restRem <= 3 && CH.restRem > 0 && window.SFX) window.SFX.tick(CH.restRem);
        if (CH.restRem <= 0) {
          CH.resting = false;
          if (window.SFX) window.SFX.work();
          toast(L('Next set!', 'Série suivante !'));
        }
      }
    } else {
      if (CH.running) {
        CH.val += 1;
        if (CH.val >= CH.target) {
          CH.val = CH.target;
          finishChallenge();
          return;
        }
      } else if (CH.val > 0) {
        CH.restElapsed += 1;
      }
    }
    updateChallengeDynamic();
  }

  function openChallenge(id) {
    if (!window.BONUS) return;
    const ch = window.BONUS.getChallenge(id);
    if (!ch) return;
    initAudio();
    const rec = getRecovery();
    const target = window.BONUS.recommendedTier(ch, rec, S.profile.level || 'intermediate');
    CH = { ch, target, val: 0, elapsed: 0, running: false, resting: false, restRem: 0, restElapsed: 0, done: false };
    acquireWake();
    renderChallenge();
    clearInterval(chTimer);
    chTimer = setInterval(chTick, 1000);
  }

  function finishChallenge() {
    if (!CH || CH.done) return;
    if (CH.val <= 0) { toast(L('Log at least 1 rep or second', 'Ajoute au moins 1 rep ou seconde')); return; }
    CH.done = true;
    clearInterval(chTimer);
    releaseWake();
    const ch = CH.ch;
    const achieved = CH.val;
    const fatigue = window.BONUS.challengeFatigue(ch, achieved);
    const groups = {};
    if (ch.group) groups[ch.group] = Math.max(1, Math.round(achieved / (ch.type === 'time' ? 30 : 15)));
    const kcal = Math.max(5, Math.round(achieved * (ch.kcalPerUnit || 0.4)));
    const entry = {
      id: uid(),
      date: new Date().toISOString(),
      day: dk(),
      workoutId: 'challenge-' + ch.id,
      challengeId: ch.id,
      kind: 'challenge',
      name: LANG === 'fr' ? ch.name.fr : ch.name.en,
      place: S.place || 'home',
      duration: Math.max(10, Math.round(CH.elapsed)),
      kcal,
      sets: ch.type === 'time' ? Math.max(1, Math.round(achieved / 60)) : Math.max(1, Math.round(achieved / 20)),
      volume: 0,
      groups,
      fatigue,
      feeling: achieved >= CH.target ? 2 : 0
    };
    S.history.unshift(entry);
    S.challenges = S.challenges || {};
    const prev = S.challenges[ch.id] || { best: 0, count: 0 };
    S.challenges[ch.id] = { best: Math.max(prev.best || 0, achieved), count: (prev.count || 0) + 1, lastDate: dk() };
    const ratio = clamp(achieved / (CH.target || 1), 0.25, 1.0);
    const earnedXP = Math.max(30, Math.round(ch.xp * ratio));
    addXP(earnedXP, true);
    completeQuest('workout');
    save();

    const recAfter = getRecovery();
    const impacted = Object.keys(fatigue).map((zid) => recAfter && recAfter.zones[zid]).filter(Boolean).sort((a, b) => a.readiness - b.readiness);
    const impHtml = impacted.map((z) => {
      const zCls = z.readiness >= 75 ? 'is-fresh' : z.readiness >= 45 ? 'is-rec' : 'is-fat';
      return '<div class="ch-imp-row"><b>' + esc(window.RECOVERY.zoneLabel(z.id, LANG)) + '</b><div class="rec-bar ' + zCls + '"><i style="width:' + z.readiness + '%"></i></div><span>' + z.readiness + '% · ' + window.RECOVERY.formatEta(z.etaH, LANG) + '</span></div>';
    }).join('');

    const html = '<div class="pl ch-pl" data-phase="work"><div class="done">' +
      '<div class="done-badge">' + I.check + '</div>' +
      '<p class="eyebrow">' + esc(LANG === 'fr' ? ch.name.fr : ch.name.en) + '</p>' +
      '<h2>' + (achieved >= CH.target ? L('Challenge<br>conquered!', 'Défi<br>validé !') : L('Great<br>effort!', 'Beau<br>combat !')) + '</h2>' +
      '<p class="muted" style="margin-top:6px"><b style="color:var(--accent)">+' + earnedXP + ' XP</b> · ' + (ch.type === 'time' ? mmss(achieved) : achieved + ' ' + (ch.unit === 'm' ? 'm' : ch.unit === 'floors' ? L('floors', 'étages') : 'reps')) + ' · ~' + kcal + ' kcal</p>' +
      '<div class="card ch-impact">' +
        '<p class="eyebrow">' + ic('heartPulse', 'ic-fire ic-gap') + L('Recovery impact', 'Impact récupération') + '</p>' +
        impHtml +
        '<p class="muted small" style="margin-top:10px">' + L('Your routine will adapt automatically to protect fatigued muscles.', 'Votre routine s\'adapte automatiquement pour protéger vos muscles fatigués.') + '</p>' +
      '</div>' +
      '<button type="button" class="btn btn-soft wide" style="margin-bottom:10px" data-action="chToRecovery">' + I.heartPulse + L('View recovery map', 'Voir la carte de récup.') + '</button>' +
      '<button type="button" class="btn btn-accent btn-lg wide" data-action="chClose">' + L('Done', 'Terminer') + '</button>' +
      '</div></div>';

    openLayer('challenge', html);
    fanfare();
    confetti();
  }

  function closeChallenge(fromPop) {
    clearInterval(chTimer);
    releaseWake();
    CH = null;
    closeLayer('challenge', fromPop);
    render();
  }

  /* ---- Pro Interval Timers (Tabata / EMOM / AMRAP) ---- */
  let PT = null, ptTimer = null;

  function renderProTimerConfig() {
    if (!PT || !window.BONUS) return;
    const rec = getRecovery();
    const tm = window.BONUS.getTimer(PT.mode);
    const focuses = Object.keys(window.BONUS.TIMER_FOCUSES);
    const cfg = PT.cfg;
    const totalSec = PT.mode === 'amrap' ? cfg.work : (cfg.work + cfg.rest) * cfg.rounds;

    const focusHtml = focuses.map((fid) => {
      const f = window.BONUS.TIMER_FOCUSES[fid];
      const lbl = LANG === 'fr' ? f.fr : f.en;
      const zKey = fid === 'upper' ? 'chest' : (fid === 'legs' ? 'legs' : (fid === 'core' ? 'core' : ''));
      const zr = (zKey && rec && rec.zones[zKey]) ? rec.zones[zKey].readiness : (rec ? rec.overall : 100);
      const zCls = zr >= 75 ? 'is-fresh' : zr >= 45 ? 'is-rec' : 'is-fat';
      return '<button type="button" class="chip pt-fchip' + (cfg.focus === fid ? ' on' : '') + '" data-action="ptFocus" data-v="' + fid + '"><span class="rec-dot ' + zCls + '"></span>' + esc(lbl) + '</button>';
    }).join('');

    let fields = '';
    if (PT.mode === 'tabata') {
      fields = '<div class="row2">' +
        '<label class="field"><span>' + L('Work (sec)', 'Effort (s)') + '</span><input class="input" id="pt-work" type="number" min="5" max="120" value="' + cfg.work + '"></label>' +
        '<label class="field"><span>' + L('Rest (sec)', 'Repos (s)') + '</span><input class="input" id="pt-rest" type="number" min="0" max="120" value="' + cfg.rest + '"></label>' +
      '</div><label class="field" style="margin:0"><span>' + L('Rounds', 'Tours') + '</span><input class="input" id="pt-rounds" type="number" min="1" max="30" value="' + cfg.rounds + '"></label>';
    } else if (PT.mode === 'emom') {
      fields = '<label class="field" style="margin:0"><span>' + L('Total minutes', 'Minutes au total') + '</span><input class="input" id="pt-rounds" type="number" min="1" max="40" value="' + cfg.rounds + '"></label>';
    } else {
      fields = '<label class="field" style="margin:0"><span>' + L('Duration (min)', 'Durée (min)') + '</span><input class="input" id="pt-mins" type="number" min="1" max="45" value="' + Math.round(cfg.work / 60) + '"></label>';
    }

    const html = '<div class="pl pt-pl" data-phase="ready"><div class="pl-top">' +
      '<button class="icon-btn" data-action="ptClose" aria-label="Quit">' + I.close + '</button>' +
      '<div class="pl-title"><b>' + esc(LANG === 'fr' ? tm.name.fr : tm.name.en) + '</b><div class="pl-tele"><span>' + L('Pro Timer', 'Chrono Pro') + '</span><i class="pl-sep">·</i><span>' + mmss(totalSec) + '</span></div></div>' +
      '<span style="width:40px"></span></div>' +
      '<div class="pt-cfg">' +
        '<div class="seg3">' + window.BONUS.TIMERS.map((x) =>
          '<button type="button" class="' + (PT.mode === x.id ? 'on' : '') + '" data-action="ptMode" data-mode="' + x.id + '">' + esc(x.name.en) + '</button>'
        ).join('') + '</div>' +
        '<section class="card settings-card pad" style="margin-top:14px">' + fields + '</section>' +
        '<div style="margin-top:14px"><p class="eyebrow" style="margin-bottom:8px">' + L('Muscle focus (tracks fatigue)', 'Zone ciblée (suivi récup.)') + '</p><div class="pt-focus-grid">' + focusHtml + '</div></div>' +
      '</div>' +
      '<div class="pl-console"><button type="button" class="btn btn-accent btn-lg wide" data-action="ptStart">' + I.play + L('Start Timer', 'Lancer le chrono') + '</button></div></div>';
    openLayer('protimer', html);
  }

  function renderProTimerRun() {
    if (!PT) return;
    const C = 2 * Math.PI * 58;
    const phaseLbl = PT.paused ? L('PAUSED', 'PAUSE') : PT.phase === 'ready' ? L('GET READY', 'PRÉPAREZ-VOUS') : PT.phase === 'rest' ? L('REST', 'REPOS') : (PT.mode === 'amrap' ? 'AMRAP' : L('WORK', 'EFFORT'));
    const roundLbl = PT.mode === 'amrap'
      ? L('Rounds completed: ', 'Tours validés : ') + PT.amrapRounds
      : L('Round ', 'Tour ') + PT.round + '/' + PT.cfg.rounds;
    const pct = PT.total > 0 ? clamp(PT.rem / PT.total, 0, 1) : 1;

    const html = '<div class="pl pt-pl" data-phase="' + (PT.phase === 'rest' ? 'rest' : PT.phase === 'work' ? 'work' : 'ready') + '" data-paused="' + (PT.paused ? '1' : '0') + '">' +
      '<div class="pl-top"><button class="icon-btn" data-action="ptClose" aria-label="Quit">' + I.close + '</button>' +
      '<div class="pl-title"><b>' + esc(PT.mode.toUpperCase()) + '</b><div class="pl-tele"><span id="pt-elapsed">' + mmss(PT.elapsed) + '</span><i class="pl-sep">·</i><span id="pt-round-lbl">' + esc(roundLbl) + '</span></div></div>' +
      '<span style="width:40px"></span></div>' +
      '<div class="pl-stage">' +
        '<div class="pl-phase-row"><span class="pl-phase-pill"><i class="pl-phase-dot"></i><span class="pl-phase" id="pt-phase">' + phaseLbl + '</span></span></div>' +
        '<div class="pl-count" style="margin-top:24px">' +
          '<svg class="pl-ring" viewBox="0 0 140 140"><circle class="ticks" cx="70" cy="70" r="65"/><circle class="bg" cx="70" cy="70" r="58"/><circle class="fg" id="pt-ring" cx="70" cy="70" r="58" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct)).toFixed(1) + '"/></svg>' +
          '<div class="pl-num-wrap"><div class="pl-num" id="pt-num">' + (PT.mode === 'amrap' && PT.phase === 'work' ? mmss(PT.rem) : Math.ceil(PT.rem)) + '</div><div class="pl-unit" id="pt-unit">' + (PT.mode === 'amrap' && PT.phase === 'work' ? 'min' : 'sec') + '</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="pl-console">' +
        (PT.mode === 'amrap' ? '<button type="button" class="btn btn-soft wide" style="margin-bottom:10px" data-action="ptAddRound">' + I.plus + L('1 Round', '1 Tour') + ' (<span id="pt-amrap-cnt">' + PT.amrapRounds + '</span>)</button>' : '') +
        '<div class="pl-controls">' +
          '<button class="ctl" data-action="ptFinish" aria-label="Finish">' + I.check + '</button>' +
          '<button class="ctl main" id="pt-main" data-action="ptPause" aria-label="Pause">' + (PT.paused ? I.play : I.pause) + '</button>' +
          '<button class="ctl" data-action="ptNext" aria-label="Next">' + I.next + '</button>' +
        '</div>' +
      '</div></div>';
    openLayer('protimer', html);
  }

  function updateProTimerUI() {
    if (!PT || PT.done || !PT.started) return;
    const root = $('.pt-pl');
    if (root) {
      root.dataset.phase = PT.phase === 'rest' ? 'rest' : PT.phase === 'work' ? 'work' : 'ready';
      root.dataset.paused = PT.paused ? '1' : '0';
    }
    const ph = $('#pt-phase');
    if (ph) ph.textContent = PT.paused ? L('PAUSED', 'PAUSE') : PT.phase === 'ready' ? L('GET READY', 'PRÉPAREZ-VOUS') : PT.phase === 'rest' ? L('REST', 'REPOS') : (PT.mode === 'amrap' ? 'AMRAP' : L('WORK', 'EFFORT'));
    const num = $('#pt-num');
    if (num) num.textContent = (PT.mode === 'amrap' && PT.phase === 'work') ? mmss(PT.rem) : Math.ceil(Math.max(0, PT.rem));
    const unit = $('#pt-unit');
    if (unit) unit.textContent = (PT.mode === 'amrap' && PT.phase === 'work') ? 'min' : 'sec';
    const el = $('#pt-elapsed');
    if (el) el.textContent = mmss(PT.elapsed);
    const rl = $('#pt-round-lbl');
    if (rl) rl.textContent = PT.mode === 'amrap' ? (L('Rounds completed: ', 'Tours validés : ') + PT.amrapRounds) : (L('Round ', 'Tour ') + PT.round + '/' + PT.cfg.rounds);
    const ringEl = $('#pt-ring');
    if (ringEl) {
      const C = 2 * Math.PI * 58;
      const pct = PT.total > 0 ? clamp(PT.rem / PT.total, 0, 1) : 0;
      ringEl.setAttribute('stroke-dashoffset', (C * (1 - pct)).toFixed(1));
    }
    const mb = $('#pt-main');
    if (mb) mb.innerHTML = PT.paused ? I.play : I.pause;
  }

  function advanceProTimer() {
    if (!PT) return;
    if (PT.phase === 'ready') {
      PT.phase = 'work';
      PT.total = PT.rem = PT.cfg.work;
      if (window.SFX) window.SFX.work();
    } else if (PT.mode === 'amrap') {
      finishProTimer();
      return;
    } else if (PT.mode === 'emom') {
      if (PT.round >= PT.cfg.rounds) { finishProTimer(); return; }
      PT.round += 1;
      PT.total = PT.rem = 60;
      if (window.SFX) window.SFX.work();
    } else if (PT.phase === 'work') {
      if (PT.round >= PT.cfg.rounds) { finishProTimer(); return; }
      if (PT.cfg.rest > 0) {
        PT.phase = 'rest';
        PT.total = PT.rem = PT.cfg.rest;
        if (window.SFX) window.SFX.rest();
      } else {
        PT.round += 1;
        PT.total = PT.rem = PT.cfg.work;
        if (window.SFX) window.SFX.work();
      }
    } else {
      PT.round += 1;
      PT.phase = 'work';
      PT.total = PT.rem = PT.cfg.work;
      if (window.SFX) window.SFX.work();
    }
    PT.lastSec = null;
    updateProTimerUI();
  }

  function ptTick() {
    if (!PT || PT.done || !PT.started || PT.paused) return;
    PT.elapsed += 1;
    if (PT.phase === 'work') PT.activeSec += 1;
    PT.rem -= 1;
    const sc = Math.ceil(PT.rem);
    if (sc <= 3 && sc > 0 && sc !== PT.lastSec) {
      PT.lastSec = sc;
      if (window.SFX) window.SFX.tick(sc);
    }
    if (PT.rem <= 0) {
      advanceProTimer();
      return;
    }
    updateProTimerUI();
  }

  function openProTimer(mode) {
    if (!window.BONUS) return;
    const tm = window.BONUS.getTimer(mode || 'tabata');
    PT = {
      mode: tm.id,
      cfg: Object.assign({}, tm.defaults),
      started: false,
      paused: false,
      done: false,
      phase: 'ready',
      round: 1,
      amrapRounds: 0,
      rem: 5,
      total: 5,
      elapsed: 0,
      activeSec: 0,
      lastSec: null
    };
    renderProTimerConfig();
  }

  function startProTimer() {
    if (!PT) return;
    if (PT.mode === 'tabata') {
      const wEl = $('#pt-work'), rEl = $('#pt-rest'), nEl = $('#pt-rounds');
      if (wEl) PT.cfg.work = clamp(parseInt(wEl.value, 10) || 20, 5, 120);
      if (rEl) PT.cfg.rest = clamp(parseInt(rEl.value, 10) || 0, 0, 120);
      if (nEl) PT.cfg.rounds = clamp(parseInt(nEl.value, 10) || 8, 1, 30);
    } else if (PT.mode === 'emom') {
      const nEl = $('#pt-rounds');
      PT.cfg.work = 60; PT.cfg.rest = 0;
      if (nEl) PT.cfg.rounds = clamp(parseInt(nEl.value, 10) || 10, 1, 40);
    } else {
      const mEl = $('#pt-mins');
      PT.cfg.work = clamp(parseInt(mEl && mEl.value, 10) || 10, 1, 45) * 60;
      PT.cfg.rest = 0; PT.cfg.rounds = 1;
    }
    initAudio();
    PT.started = true;
    PT.phase = 'ready';
    PT.rem = PT.total = 5;
    acquireWake();
    renderProTimerRun();
    clearInterval(ptTimer);
    ptTimer = setInterval(ptTick, 1000);
  }

  function finishProTimer() {
    if (!PT || PT.done) return;
    PT.done = true;
    clearInterval(ptTimer);
    releaseWake();
    const active = Math.max(10, PT.activeSec || PT.elapsed);
    const fatigue = window.BONUS.timerFatigue(PT.mode, PT.cfg.focus, active);
    const kcal = Math.max(10, Math.round((active / 60) * 9.5));
    const roundsDone = PT.mode === 'amrap' ? Math.max(1, PT.amrapRounds) : PT.round;
    const focusObj = window.BONUS.TIMER_FOCUSES[PT.cfg.focus] || window.BONUS.TIMER_FOCUSES.full;
    const groups = {};
    if (PT.cfg.focus === 'legs') groups.legs = roundsDone;
    else if (PT.cfg.focus === 'upper') groups.upper = roundsDone;
    else if (PT.cfg.focus === 'core') groups.core = roundsDone;
    else groups.cardio = roundsDone;

    const entry = {
      id: uid(),
      date: new Date().toISOString(),
      day: dk(),
      workoutId: 'timer-' + PT.mode,
      kind: 'timer',
      name: PT.mode.toUpperCase() + ' · ' + (LANG === 'fr' ? focusObj.fr : focusObj.en),
      place: S.place || 'home',
      duration: Math.max(10, Math.round(PT.elapsed || active)),
      kcal,
      sets: roundsDone,
      volume: 0,
      groups,
      fatigue,
      feeling: 2
    };
    S.history.unshift(entry);
    const earnedXP = Math.max(40, Math.round(50 + (active / 60) * 8));
    addXP(earnedXP, true);
    completeQuest('workout');
    save();

    const recAfter = getRecovery();
    const impacted = Object.keys(fatigue).map((zid) => recAfter && recAfter.zones[zid]).filter(Boolean).sort((a, b) => a.readiness - b.readiness).slice(0, 3);
    const impHtml = impacted.map((z) => {
      const zCls = z.readiness >= 75 ? 'is-fresh' : z.readiness >= 45 ? 'is-rec' : 'is-fat';
      return '<div class="ch-imp-row"><b>' + esc(window.RECOVERY.zoneLabel(z.id, LANG)) + '</b><div class="rec-bar ' + zCls + '"><i style="width:' + z.readiness + '%"></i></div><span>' + z.readiness + '% · ' + window.RECOVERY.formatEta(z.etaH, LANG) + '</span></div>';
    }).join('');

    openLayer('protimer', '<div class="pl pt-pl" data-phase="work"><div class="done">' +
      '<div class="done-badge">' + I.check + '</div>' +
      '<p class="eyebrow">' + esc(entry.name) + '</p>' +
      '<h2>' + L('Timer<br>complete!', 'Chrono<br>terminé !') + '</h2>' +
      '<p class="muted" style="margin-top:6px"><b style="color:var(--accent)">+' + earnedXP + ' XP</b> · ' + mmss(entry.duration) + ' · ~' + kcal + ' kcal</p>' +
      (impHtml ? '<div class="card ch-impact"><p class="eyebrow">' + ic('heartPulse', 'ic-fire ic-gap') + L('Recovery impact', 'Impact récupération') + '</p>' + impHtml + '</div>' : '') +
      '<button type="button" class="btn btn-accent btn-lg wide" data-action="ptClose">' + L('Done', 'Terminer') + '</button>' +
      '</div></div>');
    fanfare();
    confetti();
  }

  function closeProTimer(fromPop) {
    clearInterval(ptTimer);
    releaseWake();
    PT = null;
    closeLayer('protimer', fromPop);
    render();
  }


  /* ================= V3.3: Hybrid music dock, waves & sheet (MP3 / YouTube / Spotify) ================= */
  let musicTab = null;

  function startPlayerViz() {
    if (!window.MUSIC) return;
    window.MUSIC.startViz({
      getWaveEl: () => $('#pl-wave'),
      getCountEl: () => $('.pl-count'),
      getBtnEl: () => $('#pl-music-btn'),
      getPhase: () => {
        const pl = $('.pl');
        return (pl && pl.dataset.phase) || 'ready';
      },
      isPaused: () => !!(PL && PL.paused),
      isEnabled: () => S.settings.musicWaves !== false,
      isAmbientOn: () => {
        const dock = $('#pl-music-dock');
        return !!(dock && !dock.hidden && (dock.dataset.kind === 'youtube' || dock.dataset.kind === 'spotify'));
      }
    });
  }

  function updateMp3DockUI(st) {
    const dock = $('#pl-music-dock');
    if (!dock || dock.dataset.kind !== 'local') return;
    const titleEl = $('#mp3-title');
    const timeEl = $('#mp3-time');
    const playBtn = $('#mp3-play');
    if (!titleEl || !playBtn) return;
    const tr = st.currentTrack || st.tracks[0];
    titleEl.textContent = tr ? tr.name : L('My MP3s', 'Mes MP3');
    if (timeEl) {
      timeEl.textContent = st.currentTrack ? (mmss(st.currentTime) + (st.duration ? ' / ' + mmss(st.duration) : '')) : (st.tracks.length + ' ' + L(st.tracks.length === 1 ? 'track' : 'tracks', st.tracks.length === 1 ? 'titre' : 'titres'));
    }
    playBtn.innerHTML = st.playing ? I.pause : I.play;
    playBtn.setAttribute('aria-label', st.playing ? L('Pause', 'Pause') : L('Play', 'Lecture'));
  }

  function syncMusicDock(force) {
    const dock = $('#pl-music-dock');
    const pl = $('.pl');
    if (!dock) return;
    const src = S.settings.musicSource || 'local';
    const hidden = !!(PL && PL.musicHidden && !force);
    const waveEl = $('#pl-wave');
    if (waveEl) waveEl.hidden = S.settings.musicWaves === false;

    if (hidden) {
      dock.hidden = true;
      dock.innerHTML = '';
      dock.dataset.src = '';
      dock.dataset.kind = '';
      if (pl) pl.classList.remove('has-dock');
      return;
    }

    if (src === 'local') {
      const st = window.MUSIC ? window.MUSIC.getState() : { tracks: [] };
      if (!st.tracks.length) {
        dock.hidden = true;
        dock.innerHTML = '';
        dock.dataset.src = '';
        dock.dataset.kind = '';
        if (pl) pl.classList.remove('has-dock');
        return;
      }
      dock.hidden = false;
      if (pl) pl.classList.add('has-dock');
      if (dock.dataset.kind !== 'local') {
        dock.dataset.kind = 'local';
        dock.dataset.src = 'local';
        dock.innerHTML = '<div class="mp3-dock">' +
          '<button class="icon-btn sm" data-action="mp3Prev" aria-label="Previous">' + I.prev + '</button>' +
          '<button class="mp3-play" id="mp3-play" data-action="mp3Toggle" aria-label="' + L('Play', 'Lecture') + '">' + I.play + '</button>' +
          '<div class="mp3-meta"><b id="mp3-title"></b><span id="mp3-time"></span></div>' +
          '<button class="icon-btn sm" data-action="mp3Next" aria-label="Next">' + I.next + '</button>' +
          '</div>';
      }
      updateMp3DockUI(st);
      return;
    }

    if (src === 'youtube') {
      const parsed = window.MUSIC ? window.MUSIC.parseUrl(S.settings.youtubeUrl || '') : { provider: 'none' };
      if (parsed.provider !== 'youtube' || !parsed.embedUrl) {
        dock.hidden = true;
        dock.innerHTML = '';
        dock.dataset.src = '';
        dock.dataset.kind = '';
        if (pl) pl.classList.remove('has-dock');
        return;
      }
      dock.hidden = false;
      if (pl) pl.classList.add('has-dock');
      // Keep existing iframe untouched so playback never resets
      if (dock.dataset.kind === 'youtube' && dock.dataset.src === parsed.embedUrl && dock.querySelector('iframe')) return;
      dock.dataset.kind = 'youtube';
      dock.dataset.src = parsed.embedUrl;
      dock.innerHTML = '<iframe class="yt-embed" src="' + esc(parsed.embedUrl) + '" height="110" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="eager"></iframe>';
      return;
    }

    if (src === 'spotify') {
      const parsed = window.MUSIC ? window.MUSIC.parseUrl(S.settings.spotifyUrl || '') : { provider: 'none' };
      if (parsed.provider !== 'spotify' || !parsed.embedUrl) {
        dock.hidden = true;
        dock.innerHTML = '';
        dock.dataset.src = '';
        dock.dataset.kind = '';
        if (pl) pl.classList.remove('has-dock');
        return;
      }
      dock.hidden = false;
      if (pl) pl.classList.add('has-dock');
      // Keep existing iframe untouched so playback never stops
      if (dock.dataset.kind === 'spotify' && dock.dataset.src === parsed.embedUrl && dock.querySelector('iframe')) return;
      dock.dataset.kind = 'spotify';
      dock.dataset.src = parsed.embedUrl;
      dock.innerHTML = '<iframe class="sp-embed compact" src="' + esc(parsed.embedUrl) + '" height="80" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="eager"></iframe>';
      return;
    }

    dock.hidden = true;
    dock.innerHTML = '';
    dock.dataset.src = '';
    dock.dataset.kind = '';
    if (pl) pl.classList.remove('has-dock');
  }

  function openMusic(tabOverride) {
    const valid = ['local', 'youtube', 'spotify'];
    if (tabOverride && valid.indexOf(tabOverride) >= 0) musicTab = tabOverride;
    if (!musicTab || valid.indexOf(musicTab) < 0) musicTab = valid.indexOf(S.settings.musicSource) >= 0 ? S.settings.musicSource : 'local';
    const hasDock = !!$('#pl-music-dock');
    const st = window.MUSIC ? window.MUSIC.getState() : { tracks: [], curIdx: -1, playing: false, externalWaves: false };
    const wavesOn = S.settings.musicWaves !== false;

    const tabs = '<div class="seg3 music-tabs">' +
      '<button class="' + (musicTab === 'local' ? 'on' : '') + '" data-action="musicTab" data-v="local">🎵 MP3</button>' +
      '<button class="' + (musicTab === 'youtube' ? 'on' : '') + '" data-action="musicTab" data-v="youtube">▶️ YouTube</button>' +
      '<button class="' + (musicTab === 'spotify' ? 'on' : '') + '" data-action="musicTab" data-v="spotify">🟢 Spotify</button>' +
      '</div>';

    let body = tabs;

    if (musicTab === 'local') {
      body += '<div class="music-live-note"><span>✨</span><p>' +
        L('Offline full tracks · real-time audio waves + auto-ducking for voice coach',
          'Morceaux complets hors ligne · vagues en temps réel + baisse auto pendant le coach') +
        '</p></div>' +
        '<input type="file" id="music-files" accept="audio/*" multiple hidden>' +
        '<button class="btn btn-accent wide" style="margin:10px 0 12px" data-action="pickMusicFiles">' + I.plus + 'Add tracks (MP3, M4A...)</button>';

      if (st.tracks.length) {
        body += '<div class="track-list">' + st.tracks.map((tr, idx) => {
          const isCur = st.currentTrack && st.currentTrack.id === tr.id;
          const isPlaying = isCur && st.playing;
          return '<div class="track-row ' + (isCur ? 'on' : '') + '">' +
            '<button class="track-main" data-action="playTrack" data-idx="' + idx + '">' +
            '<span class="track-ic">' + (isPlaying ? '🔊' : '▶') + '</span>' +
            '<span class="track-name">' + esc(tr.name) + '</span></button>' +
            '<button class="icon-btn sm" data-action="delTrack" data-id="' + esc(tr.id) + '" aria-label="Delete">' + I.trash + '</button></div>';
        }).join('') + '</div>';
      } else {
        body += '<p class="muted small" style="text-align:center;padding:12px 0">' +
          L('No audio files saved yet. Add MP3 or M4A tracks from your phone.',
            'Aucun fichier audio enregistré. Ajoutez des titres MP3 ou M4A depuis votre téléphone.') +
          '</p>';
      }

      const volPct = Math.round((S.settings.musicVol != null ? S.settings.musicVol : 0.8) * 100);
      body += '<div style="margin:12px 0 8px"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px"><b>Music volume</b><span id="mvol-val">' + volPct + '%</span></div>' +
        '<input type="range" min="0" max="1" step="0.05" data-bind="settings.musicVol" value="' + (S.settings.musicVol != null ? S.settings.musicVol : 0.8) + '"></div>';

      if (hasDock && st.tracks.length) {
        body += '<button class="btn btn-soft wide" style="margin-bottom:8px" data-action="toggleMusicDock">' +
          (PL && PL.musicHidden ? L('Show mini-player', 'Afficher le mini-lecteur') : L('Hide mini-player', 'Masquer le mini-lecteur')) + '</button>';
      }
    } else if (musicTab === 'youtube') {
      const ytUrl = (S.settings.youtubeUrl || '').trim();
      const parsed = window.MUSIC ? window.MUSIC.parseUrl(ytUrl) : { provider: 'none' };
      body += '<div class="weight-log" style="margin:8px 0 10px"><input class="input" id="yt-in" type="url" placeholder="https://www.youtube.com/watch?v=... or playlist..." value="' + esc(ytUrl) + '"><button class="btn btn-soft" data-action="saveYt">Save link</button></div>' +
        '<p class="muted small" style="margin-bottom:10px">' +
        L('Full songs free, no 30s limit — plays right inside your workout dock.',
          'Morceaux complets gratuits, sans limite de 30 s — lecture directe pendant votre séance.') +
        '</p>';
      if (parsed.provider === 'youtube' && parsed.openUrl) {
        body += '<a class="btn btn-accent wide" href="' + esc(parsed.openUrl) + '" target="_blank" rel="noopener" style="margin-bottom:8px">' + I.music + 'Open on YouTube</a>';
        if (hasDock) {
          body += '<button class="btn btn-soft wide" style="margin-bottom:8px" data-action="toggleMusicDock">' +
            (PL && PL.musicHidden ? L('Show mini-player', 'Afficher le mini-lecteur') : L('Hide mini-player', 'Masquer le mini-lecteur')) + '</button>';
        }
      }
      body += '<button class="btn btn-soft wide" style="margin-bottom:8px" data-action="toggleWaves">' +
        '🌊 ' + L('Audio waves', 'Vagues audio') + ': ' + (wavesOn ? 'ON' : 'OFF') + '</button>';
    } else if (musicTab === 'spotify') {
      const spUrl = (S.settings.spotifyUrl || '').trim();
      const parsed = window.MUSIC ? window.MUSIC.parseUrl(spUrl) : { provider: 'none' };
      const openHref = (parsed.provider === 'spotify' && parsed.openUrl) ? parsed.openUrl : 'https://open.spotify.com/';
      body += '<div class="weight-log" style="margin:8px 0 10px"><input class="input" id="sp-in" type="url" placeholder="https://open.spotify.com/playlist/..." value="' + esc(spUrl) + '"><button class="btn btn-soft" data-action="saveSp">Save link</button></div>' +
        '<a class="btn btn-accent wide" data-action="openSpotifyExt" href="' + esc(openHref) + '" target="_blank" rel="noopener" style="margin-bottom:8px">' + I.music + 'Open in Spotify</a>' +
        '<button class="btn btn-soft wide" style="margin-bottom:8px" data-action="toggleExtWaves">' +
        '🌊 ' + L('Background audio waves', 'Vagues audio (arrière-plan)') + ': ' + (st.externalWaves ? 'ON' : 'OFF') + '</button>';
      if (hasDock && parsed.provider === 'spotify') {
        body += '<button class="btn btn-soft wide" style="margin-bottom:8px" data-action="toggleMusicDock">' +
          (PL && PL.musicHidden ? L('Show mini-player', 'Afficher le mini-lecteur') : L('Hide mini-player', 'Masquer le mini-lecteur')) + '</button>';
      }
      body += '<p class="muted small" style="margin-top:4px">' +
        L('Spotify browser embeds may play 30s previews unless logged in. Tap Open in Spotify for full background tracks — or switch to MP3 / YouTube for full in-app audio.',
          'Sur navigateur, le lecteur intégré Spotify peut jouer des extraits de 30 s sans connexion. Appuie sur Ouvrir dans Spotify pour les morceaux complets en arrière-plan — ou utilise MP3 / YouTube dans l\'app.') +
        '</p>';
    }

    body += '<button class="btn btn-soft wide" style="margin-top:10px" data-action="closeMusic">Close</button>';
    openLayer('music', '<div class="panel"><div class="grabber"></div><p class="eyebrow">Workout music</p><h2 class="hero-title" style="margin:4px 0 12px">Music</h2>' + body + '</div>', true);
  }

  /* ================= V3: Weekly Planner sheet ================= */
  function openPlan() {
    const opts = S.workouts.filter((w) => !w.kind);
    const machOpts = SCI ? SCI.MACHINES : [];
    const rows = FULL_DAYS.map((dayName, idx) => {
      const cur = S.plan[idx] || '';
      return '<label class="plan-row"><span>' + dayName + '</span><select class="input" data-plan-day="' + idx + '">' +
        '<option value="">' + L('None', 'Aucun') + '</option>' +
        '<option value="rest"' + (cur === 'rest' ? ' selected' : '') + '>' + L('Rest day', 'Jour de repos') + '</option>' +
        opts.map((w) => '<option value="' + esc(w.id) + '"' + (cur === w.id ? ' selected' : '') + '>' + (w.place === 'gym' ? '🏋 ' : '🏠 ') + esc(T(w.name)) + '</option>').join('') +
        machOpts.map((m) => { const mv = 'machine:' + m.id; return '<option value="' + esc(mv) + '"' + (cur === mv ? ' selected' : '') + '>⏱ ' + esc(LANG === 'fr' ? m.name.fr : m.name.en) + '</option>'; }).join('') +
        '</select></label>';
    }).join('');
    openLayer('plan', '<div class="panel"><div class="grabber"></div><p class="eyebrow">Weekly planner</p><h2 class="hero-title" style="margin:4px 0 6px">Plan your week</h2>' +
      '<p class="muted small" style="margin-bottom:12px">' + L('Assign a workout, cardio machine, or rest day.', 'Assigne une séance, une machine cardio ou un jour de repos.') + '</p>' +
      '<div class="plan-form">' + rows + '</div>' +
      '<div class="row2" style="margin-top:14px"><button class="btn btn-soft" data-action="closePlan">Cancel</button><button class="btn btn-accent" data-action="savePlan">Save</button></div></div>', true);
  }

  /* ================= V3.8: Program Detail & Custom Exercise sheets ================= */
  let progPlaceFilter = null;
  let chPlaceFilter = null;

  function placeSlotLabel(wid) {
    if (!wid || wid === 'rest') return ic('moon', 'ic-gap') + L('Rest day', 'Jour de repos');
    if (String(wid).indexOf('machine:') === 0 && SCI) {
      const m = SCI.getMachine(String(wid).slice(8));
      return ic('gauge', 'ic-accent ic-gap') + esc(LANG === 'fr' ? m.name.fr : m.name.en);
    }
    const w = S.workouts.find((x) => x.id === wid);
    if (!w) return ic('moon', 'ic-gap') + L('Rest day', 'Jour de repos');
    return ic(w.place === 'gym' ? 'dumbbell' : 'home', 'ic-gap') + esc(T(w.name));
  }

  function placeFilterBar(cur, action) {
    const opts = [['gym', L('Gym', 'Salle')], ['home', L('Home', 'Maison')], ['all', L('All', 'Tous')]];
    return '<div class="chips" style="margin:0 0 12px">' +
      opts.map(([v, lbl]) => '<button type="button" class="chip' + (cur === v ? ' on' : '') + '" data-action="' + action + '" data-v="' + v + '">' + lbl + '</button>').join('') +
      '</div>';
  }

  function openProg(id) {
    if (!window.PROGRAMS) return;
    const pg = window.PROGRAMS.get(id, S.customPrograms);
    if (!pg) return;
    const isAct = S.program && S.program.id === pg.id;
    const pr = isAct ? window.PROGRAMS.progress(S.program, S.customPrograms) : null;
    const nm = typeof pg.name === 'string' ? pg.name : (LANG === 'fr' ? pg.name.fr : pg.name.en);
    const desc = typeof pg.desc === 'string' ? pg.desc : (LANG === 'fr' ? pg.desc.fr : pg.desc.en);
    const lvl = pg.level ? (typeof pg.level === 'string' ? pg.level : (LANG === 'fr' ? pg.level.fr : pg.level.en)) : L('Custom', 'Perso');
    const sched = FULL_DAYS.map((dn, idx) => {
      const slotId = pg.schedule && pg.schedule[idx];
      if (slotId && String(slotId).indexOf('machine:') === 0 && SCI) {
        const mid = String(slotId).slice(8);
        return '<div class="prog-srow"><span>' + dn + '</span><button type="button" class="prog-slot-btn" data-action="openMachine" data-id="' + esc(mid) + '">' + placeSlotLabel(slotId) + ' ›</button></div>';
      }
      return '<div class="prog-srow"><span>' + dn + '</span><b>' + placeSlotLabel(slotId) + '</b></div>';
    }).join('');
    let progBar = '';
    if (pr) {
      progBar = '<div class="prog-detail-bar"><div class="prog-btop"><span>' +
        L('Week ' + pr.week + '/' + pg.weeks + ' · Session ' + pr.completed + '/' + pr.total,
          'Semaine ' + pr.week + '/' + pg.weeks + ' · Séance ' + pr.completed + '/' + pr.total) +
        '</span><b>' + pr.pct + '%</b></div><div class="prog-bar"><i style="width:' + pr.pct + '%"></i></div></div>';
    }
    const delBtn = pg.custom ? '<button type="button" class="btn btn-danger" data-action="delCustomProg" data-id="' + esc(pg.id) + '">' + I.trash + L('Delete', 'Supprimer') + '</button>' : '';
    const btns = isAct
      ? '<div class="row2" style="margin-top:14px"><button class="btn btn-danger" data-action="leaveProg">' + L('Leave program', 'Quitter le programme') + '</button><button class="btn btn-accent" data-action="closeProg">' + L('Got it', 'Compris') + '</button></div>'
      : '<div class="row2" style="margin-top:14px">' + (delBtn || ('<button class="btn btn-soft" data-action="closeProg">' + L('Cancel', 'Annuler') + '</button>')) + '<button class="btn btn-accent" data-action="activateProg" data-id="' + esc(pg.id) + '">' + L('Start program', 'Démarrer ce programme') + '</button></div>';
    openLayer('prog', '<div class="panel"><div class="grabber"></div>' +
      '<p class="eyebrow">' + esc(lvl) + ' · ' + pg.weeks + ' ' + L('wk', 'sem.') + ' · ' + pg.perWeek + '×/' + L('wk', 'sem.') + '</p>' +
      '<h2 class="hero-title" style="margin:4px 0 6px">' + ic(PROG_IC_MAP[pg.id] || 'award', 'ic-accent ic-gap') + esc(nm) + '</h2>' +
      '<p class="muted small" style="margin-bottom:12px">' + esc(desc) + '</p>' +
      progBar + '<div class="prog-sched">' + sched + '</div>' + btns + '</div>', true);
  }

  function openCustomProg() {
    const opts = '<option value="rest">' + L('Rest day', 'Jour de repos') + '</option>' +
      S.workouts.filter((w) => !w.kind).map((w) => '<option value="' + esc(w.id) + '">' + (w.place === 'gym' ? '🏋 ' : '🏠 ') + esc(T(w.name)) + '</option>').join('') +
      (SCI ? SCI.MACHINES.map((m) => '<option value="machine:' + esc(m.id) + '">⏱ ' + esc(LANG === 'fr' ? m.name.fr : m.name.en) + '</option>').join('') : '');
    const dayRows = FULL_DAYS.map((dn, idx) =>
      '<label class="cp-day"><span>' + dn + '</span><select class="input" id="cp-day-' + idx + '">' + opts + '</select></label>'
    ).join('');
    openLayer('customprog', '<div class="panel"><div class="grabber"></div>' +
      '<p class="eyebrow">' + L('Pro builder', 'Créateur Pro') + '</p>' +
      '<h2 class="hero-title" style="margin:4px 0 12px">' + L('Create custom program', 'Créer un programme') + '</h2>' +
      '<div style="display:grid;gap:10px">' +
        '<label class="field" style="margin:0"><span>' + L('Program name', 'Nom du programme') + '</span><input class="input" id="cp-name" placeholder="' + L('e.g. Summer Hypertrophy', 'ex. Hypertrophie Été') + '"></label>' +
        '<div class="row2">' +
          '<label class="field" style="margin:0"><span>' + L('Weeks', 'Semaines') + '</span><input class="input" id="cp-weeks" type="number" min="2" max="12" inputmode="numeric" value="4"></label>' +
          '<label class="field" style="margin:0"><span>' + L('Place', 'Lieu') + '</span><select class="input" id="cp-place"><option value="gym"' + (S.place === 'gym' ? ' selected' : '') + '>' + L('Gym', 'Salle') + '</option><option value="home"' + (S.place === 'home' ? ' selected' : '') + '>' + L('Home', 'Maison') + '</option><option value="both">' + L('Both', 'Les deux') + '</option></select></label>' +
        '</div>' +
        '<div class="cp-days">' + dayRows + '</div>' +
      '</div>' +
      '<div class="row2" style="margin-top:14px"><button type="button" class="btn btn-soft" data-action="closeCustomProg">' + L('Cancel', 'Annuler') + '</button><button type="button" class="btn btn-accent" data-action="saveCustomProg">' + L('Save program', 'Enregistrer') + '</button></div></div>', true);
  }

  /* ================= V3.16 / V3.19: Dedicated Hub Pages ================= */
  function openProgramsPage() {
    if (!window.PROGRAMS) return;
    if (!progPlaceFilter) progPlaceFilter = S.place || 'home';
    const actId = S.program ? S.program.id : '';
    const actPr = S.program ? window.PROGRAMS.progress(S.program, S.customPrograms) : null;
    let topBanner = '';
    if (actPr) {
      const pName = typeof actPr.prog.name === 'string' ? actPr.prog.name : (LANG === 'fr' ? actPr.prog.name.fr : actPr.prog.name.en);
      topBanner = '<section class="card pad" style="margin-bottom:14px">' +
        '<div class="prog-btop"><span>' + L('Active program', 'Programme actif') + '</span><b>' + actPr.pct + '%</b></div>' +
        '<p style="font-weight:800;font-size:15px;margin:4px 0 6px">' + esc(pName) + '</p>' +
        '<p class="muted small" style="margin-bottom:8px">' + L('Week ' + actPr.week + '/' + actPr.prog.weeks + ' · Session ' + actPr.completed + '/' + actPr.total, 'Semaine ' + actPr.week + '/' + actPr.prog.weeks + ' · Séance ' + actPr.completed + '/' + actPr.total) + '</p>' +
        '<div class="prog-bar"><i style="width:' + actPr.pct + '%"></i></div></section>';
    }
    const allProgs = window.PROGRAMS.all(S.customPrograms);
    const filtered = allProgs.filter((pg) => progPlaceFilter === 'all' || pg.place === 'both' || pg.place === progPlaceFilter);
    const listHtml = filtered.map((pg) => {
      const isAct = pg.id === actId;
      const nm = typeof pg.name === 'string' ? pg.name : (LANG === 'fr' ? pg.name.fr : pg.name.en);
      const lvl = pg.level ? (typeof pg.level === 'string' ? pg.level : (LANG === 'fr' ? pg.level.fr : pg.level.en)) : L('Custom', 'Perso');
      const desc = typeof pg.desc === 'string' ? pg.desc : (LANG === 'fr' ? pg.desc.fr : pg.desc.en);
      const meta = pg.weeks + ' ' + L('wk', 'sem.') + ' · ' + pg.perWeek + '×/' + L('wk', 'sem.') + ' · ' + (pg.place === 'gym' ? L('Gym', 'Salle') : pg.place === 'home' ? L('Home', 'Maison') : L('Home & Gym', 'Maison & Salle'));
      return '<button type="button" class="card hub-row' + (isAct ? ' is-on' : '') + '" data-action="openProg" data-id="' + esc(pg.id) + '">' +
        '<span class="hub-row-ic">' + (pg.custom ? I.sliders : progIcon(pg.id)) + '</span>' +
        '<span class="hub-row-body">' +
          '<span class="hub-row-top"><b>' + esc(nm) + '</b><small class="prog-lvl">' + esc(isAct ? L('Active', 'Actif') : lvl) + '</small></span>' +
          '<span class="hub-row-desc">' + esc(desc) + '</span>' +
          '<span class="hub-row-meta">' + esc(meta) + '</span>' +
        '</span>' +
        '<span class="hub-row-chev">›</span></button>';
    }).join('');
    const createBtn = S.settings.proMode
      ? '<button type="button" class="btn btn-accent wide" style="margin-bottom:12px" data-action="openCustomProg">' + I.plus + L('Create custom program', 'Créer un programme') + '</button>'
      : '';
    openLayer('progpage', '<div class="layer-head"><div class="layer-head-inner">' +
      '<button class="icon-btn" data-action="closeProgPage" aria-label="Back">' + I.back + '</button>' +
      '<h2>' + L('Guided programs', 'Programmes guidés') + '</h2><span style="width:40px"></span></div></div>' +
      '<div class="layer-inner">' + topBanner + createBtn + placeFilterBar(progPlaceFilter, 'progFilter') + '<div class="hub-list">' + listHtml + '</div></div>');
  }

  function openChallengesPage() {
    if (!window.BONUS) return;
    if (!chPlaceFilter) chPlaceFilter = S.place || 'home';
    const rec = getRecovery();
    let tipHtml = '';
    if (rec && rec.fatiguedZones.length && window.RECOVERY) {
      const fz = rec.fatiguedZones[0];
      tipHtml = '<div class="adapt-banner" style="margin:0 0 12px"><p>' + esc(L(
        'Recovery note: ' + window.RECOVERY.zoneLabel(fz.id, LANG) + ' at ' + fz.readiness + '%. Consider a fresh-zone challenge.',
        'Info récup. : ' + window.RECOVERY.zoneLabel(fz.id, LANG) + ' à ' + fz.readiness + '%. Privilégie un défi sur zone fraîche.'
      )) + '</p></div>';
    }
    const filtered = window.BONUS.CHALLENGES.filter((ch) => chPlaceFilter === 'all' || !ch.place || ch.place === 'both' || ch.place === chPlaceFilter);
    const listHtml = filtered.map((ch) => {
      const nm = LANG === 'fr' ? ch.name.fr : ch.name.en;
      const desc = LANG === 'fr' ? ch.desc.fr : ch.desc.en;
      const best = S.challenges && S.challenges[ch.id];
      const pz = window.BONUS.primaryZoneOf(ch);
      const zr = (rec && pz && rec.zones[pz]) ? rec.zones[pz].readiness : 100;
      const zCls = zr >= 75 ? 'is-fresh' : zr >= 45 ? 'is-rec' : 'is-fat';
      const zLbl = (pz && window.RECOVERY) ? window.RECOVERY.zoneLabel(pz, LANG) + ' ' + zr + '%' : '';
      const uSuffix = ch.unit === 'm' ? ' m' : ch.unit === 'floors' ? ' ' + L('fl', 'ét.') : '';
      const targetTxt = best ? L('Best: ', 'Record : ') + (ch.type === 'time' ? mmss(best.best) : best.best + uSuffix) : L('Target: ', 'Cible : ') + (ch.type === 'time' ? mmss(ch.defaultTier) : ch.defaultTier + uSuffix);
      return '<button type="button" class="card hub-row" data-action="openChallenge" data-id="' + esc(ch.id) + '">' +
        '<span class="hub-row-ic">' + (I[ch.icon] || I.flameDt) + '</span>' +
        '<span class="hub-row-body">' +
          '<span class="hub-row-top"><b>' + esc(nm) + '</b><small class="ch-xp">+' + ch.xp + ' XP</small></span>' +
          '<span class="hub-row-desc">' + esc(desc) + '</span>' +
          '<span class="hub-row-meta"><span class="rec-dot ' + zCls + '"></span>' + esc(zLbl ? (zLbl + ' · ' + targetTxt) : targetTxt) + '</span>' +
        '</span>' +
        '<span class="hub-row-chev">›</span></button>';
    }).join('');
    openLayer('chpage', '<div class="layer-head"><div class="layer-head-inner">' +
      '<button class="icon-btn" data-action="closeChPage" aria-label="Back">' + I.back + '</button>' +
      '<h2>' + L('Flash challenges', 'Défis flash') + '</h2><span style="width:40px"></span></div></div>' +
      '<div class="layer-inner">' + tipHtml + placeFilterBar(chPlaceFilter, 'chFilter') + '<div class="hub-list">' + listHtml + '</div></div>');
  }

  function openTimersPage() {
    if (!window.BONUS) return;
    const descs = {
      tabata: L('High-intensity work/rest intervals with audio cues & countdown.', 'Intervalles effort/repos intenses avec signaux sonores et compte à rebours.'),
      emom: L('Every Minute On the Minute — pace your reps cleanly each round.', 'Every Minute On the Minute — cadencez vos répétitions à chaque minute.'),
      amrap: L('As Many Rounds As Possible with live +1 round tracking.', 'As Many Rounds As Possible avec compteur de tours en direct.')
    };
    const listHtml = window.BONUS.TIMERS.map((tm) => {
      const nm = LANG === 'fr' ? tm.name.fr : tm.name.en;
      const sub = LANG === 'fr' ? tm.sub.fr : tm.sub.en;
      return '<button type="button" class="card hub-row" data-action="openProTimer" data-mode="' + esc(tm.id) + '">' +
        '<span class="hub-row-ic">' + (I[tm.icon] || I.timer) + '</span>' +
        '<span class="hub-row-body">' +
          '<span class="hub-row-top"><b>' + esc(nm) + '</b><small class="prog-lvl">' + esc(sub) + '</small></span>' +
          '<span class="hub-row-desc">' + esc(descs[tm.id] || '') + '</span>' +
        '</span>' +
        '<span class="hub-row-chev">›</span></button>';
    }).join('');
    openLayer('ptpage', '<div class="layer-head"><div class="layer-head-inner">' +
      '<button class="icon-btn" data-action="closePtPage" aria-label="Back">' + I.back + '</button>' +
      '<h2>' + L('Pro timers', 'Chronos Pro') + '</h2><span style="width:40px"></span></div></div>' +
      '<div class="layer-inner"><div class="hub-list">' + listHtml + '</div></div>');
  }

  /* ================= V3.18: Scientific Formula Sheet & Cardio Machines Studio ================= */
  function openSciInfo(key) {
    if (!SCI || !SCI.FORMULAS[key]) return;
    const f = SCI.FORMULAS[key];
    const title = LANG === 'fr' ? f.title.fr : f.title.en;
    const explain = LANG === 'fr' ? f.explain.fr : f.explain.en;
    openLayer('sciinfo', '<div class="panel"><div class="grabber"></div>' +
      '<p class="eyebrow">' + L('Scientific formula', 'Formule scientifique') + '</p>' +
      '<h2 class="hero-title" style="margin:4px 0 8px">' + esc(title) + '</h2>' +
      '<div class="sci-eq">' + esc(f.equation) + '</div>' +
      '<p class="muted small" style="line-height:1.45">' + esc(explain) + '</p>' +
      '<span class="sci-src">' + L('Source: ', 'Source : ') + esc(f.source) + '</span>' +
      '<button type="button" class="btn btn-accent wide" style="margin-top:16px" data-action="closeSciInfo">' + L('Got it', 'Compris') + '</button></div>', true);
  }

  /* ================= V3.21: Strava-like Share Card & Privacy Sheet ================= */
  let lastShareDataUrl = '';
  let lastShareTitle = 'My Health Sport';

  function openPrivacy() {
    openLayer('privacy', '<div class="panel"><div class="grabber"></div>' +
      '<p class="eyebrow">' + L('Privacy & Data', 'Confidentialité & Données') + '</p>' +
      '<h2 class="hero-title" style="margin:4px 0 10px">' + L('Your data stays yours.', 'Vos données vous appartiennent.') + '</h2>' +
      '<div class="priv-list">' +
        '<div><b>' + ic('shield', 'ic-accent ic-gap') + L('100% Local Storage', 'Stockage 100 % local') + '</b><p class="muted small">' + L('All workouts, weights, measurements, PRs, and photos stay strictly on this device (localStorage & IndexedDB).', 'Séances, poids, mensurations, records et réglages restent strictement sur votre téléphone (localStorage & IndexedDB).') + '</p></div>' +
        '<div><b>' + ic('lock', 'ic-accent ic-gap') + L('Zero Tracking · Zero Ads', 'Zéro traceur · Zéro pub') + '</b><p class="muted small">' + L('No analytics SDK, no advertising cookies, no account required, no hidden uploads.', 'Aucun SDK de suivi, aucun cookie pub, aucun compte requis, aucun envoi caché.') + '</p></div>' +
        '<div><b>' + ic('checkCircle', 'ic-accent ic-gap') + L('Full Control', 'Contrôle total') + '</b><p class="muted small">' + L('Export a backup file anytime or permanently erase everything from Data & Backup.', 'Exportez un fichier de sauvegarde à tout moment ou effacez tout définitivement depuis Données & Sauvegarde.') + '</p></div>' +
      '</div>' +
      '<a class="btn btn-soft wide" style="margin-top:14px;text-align:center;text-decoration:none" href="privacy.html" target="_blank" rel="noopener">' + I.shield + L('Full Privacy Policy (EN / FR)', 'Politique complète (FR / EN)') + '</a>' +
      '<button type="button" class="btn btn-accent wide" style="margin-top:10px" data-action="closePrivacy">' + L('Got it', 'Compris') + '</button></div>', true);
  }

  function renderShareCanvas(canvas, entry) {
    const W = 720, H = 900;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#ff5e3a';

    // Aerospace obsidian background + subtle radial glow
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#070a10');
    bg.addColorStop(1, '#111827');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W * 0.82, H * 0.16, 20, W * 0.82, H * 0.16, 360);
    glow.addColorStop(0, accent + '44');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Border frame
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, W - 72, H - 72);

    // Brand eyebrow
    ctx.fillStyle = accent;
    ctx.font = '700 22px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText('MY HEALTH SPORT', 76, 108);

    const d = new Date(entry.date || Date.now());
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(d.toLocaleDateString(LOC, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }), 76, 148);

    // Workout title (auto-fit inside frame)
    ctx.fillStyle = '#f8fafc';
    const title = String(entry.name || 'Workout').slice(0, 32);
    ctx.font = (title.length > 20 ? '800 42px' : '800 54px') + ' "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(title, 76, 250, W - 152);

    // Accent bar
    ctx.fillStyle = accent;
    ctx.fillRect(76, 282, 92, 6);

    // 2x2 KPI telemetry blocks
    const thirdKpi = entry.kind === 'weekly'
      ? { lbl: L('WORKOUTS', 'SÉANCES'), val: String(entry.weeklyLabel || entry.sets || 0) }
      : entry.kind === 'machine' && entry.met
        ? { lbl: 'INTENSITY', val: entry.met + ' MET' }
        : (entry.volume > 0 ? { lbl: 'VOLUME', val: (U ? U.fmtTotalVol(entry.volume, LOC) : entry.volume + ' kg') } : { lbl: L('SETS', 'SÉRIES'), val: String(entry.sets || 1) });
    const kpis = [
      { lbl: L('DURATION', 'DURÉE'), val: mmss(entry.duration || 0) },
      { lbl: L('CALORIES', 'CALORIES'), val: (entry.kcal || 0) + ' kcal' },
      thirdKpi,
      { lbl: L('STREAK', 'SÉRIE'), val: streak() + ' ' + L('days', 'jours') }
    ];
    kpis.forEach((k, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 76 + col * 300;
      const y = 370 + row * 170;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(x, y, 268, 134);
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 268, 134);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 17px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(k.lbl, x + 24, y + 44);
      ctx.fillStyle = i === 1 ? accent : '#f8fafc';
      ctx.font = '700 38px "Space Grotesk", system-ui, sans-serif';
      ctx.fillText(k.val, x + 24, y + 98);
    });

    // Athlete footer
    const rk = rankInfo(S.xp);
    const ath = (S.profile.name || L('Athlete', 'Athlète'));
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(ath, 76, 770);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 20px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText('Lv ' + (rk.idx + 1) + ' · ' + rk.cur.name + ' · ' + fmtNum(S.xp) + ' XP', 76, 808);
    ctx.fillStyle = accent;
    ctx.font = '700 18px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(entry.place === 'gym' ? L('GYM', 'SALLE') : L('HOME', 'MAISON'), W - 76, 808);
    ctx.textAlign = 'left';
  }

  function openPlayerSwapSheet() {
    if (!PL || PL.done) return;
    const st = curStep();
    if (!st || st.kind !== 'work' || !st.it || !window.RECOVERY || typeof window.RECOVERY.findAlternatives !== 'function') return;
    const curEx = EX[st.it.ex] || {};
    const alts = window.RECOVERY.findAlternatives(st.it.ex, EX, { place: S.place, equipment: S.profile.equipment });
    const listHtml = alts.length
      ? '<div class="swap-list">' + alts.map((a) => (
          '<button type="button" class="swap-item" data-action="plApplySwap" data-ex="' + esc(a.id) + '">' +
            '<div><b>' + esc(a.ex.name) + '</b><small>' + esc(a.ex.muscles || '') + '</small></div>' +
            '<span class="swap-badge' + (a.exactMatch ? ' is-exact' : '') + '">' + (a.exactMatch ? L('Same muscle', 'Même muscle') : L('Alternative', 'Alternative')) + '</span>' +
          '</button>'
        )).join('') + '</div>'
      : '<p class="muted small" style="margin:8px 0 12px">' + L('No matching alternative found for your equipment.', 'Aucune alternative compatible avec votre matériel.') + '</p>';
    openLayer('plSwap',
      '<div class="panel swap-sheet"><div class="grabber"></div>' +
        '<p class="eyebrow">' + I.repeat + ' ' + L('Swap exercise', 'Remplacer l’exercice') + '</p>' +
        '<h3 class="pro-sheet-title">' + esc(curEx.name || '') + '</h3>' +
        '<p class="muted small" style="margin:4px 0 12px">' + L('Pick an alternative targeting the same muscles for this session:', 'Choisissez une alternative ciblant les mêmes muscles pour cette séance :') + '</p>' +
        listHtml +
        '<button type="button" class="btn btn-soft wide" style="margin-top:8px" data-action="closePlSwap">' + L('Cancel', 'Annuler') + '</button>' +
      '</div>', true);
  }

  function openShareCard(entry) {
    if (!entry) return;
    lastShareTitle = entry.name || 'My Health Sport';
    const canNative = (window.NATIVE && typeof window.NATIVE.hasShare === 'function' && window.NATIVE.hasShare()) || !!(navigator.share && navigator.canShare);
    openLayer('share', '<div class="panel share-panel"><div class="grabber"></div>' +
      '<p class="eyebrow">' + L('Share workout', 'Partager la séance') + '</p>' +
      '<div class="share-preview"><canvas id="share-canvas"></canvas></div>' +
      '<div class="row2" style="margin-top:14px">' +
        '<button type="button" class="btn btn-soft" data-action="shareDownload">' + L('Download PNG', 'Télécharger PNG') + '</button>' +
        (canNative ? '<button type="button" class="btn btn-accent" data-action="shareNative">' + I.share + L('Share', 'Partager') + '</button>' : '<button type="button" class="btn btn-accent" data-action="closeShare">' + L('Done', 'Fermer') + '</button>') +
      '</div></div>', true);
    const cv = $('#share-canvas');
    if (cv) {
      renderShareCanvas(cv, entry);
      try { lastShareDataUrl = cv.toDataURL('image/png'); } catch (e) { lastShareDataUrl = ''; }
    }
  }

  let MC = null, mcTimer = null;

  function machineCurWeight() {
    const ws = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date));
    return ws.length ? ws[ws.length - 1].kg : (S.profile.weight || 75);
  }

  function openMachinesPage() {
    if (!SCI) return;
    const curW = machineCurWeight();
    const listHtml = SCI.MACHINES.map((m) => {
      const nm = LANG === 'fr' ? m.name.fr : m.name.en;
      const sh = LANG === 'fr' ? m.short.fr : m.short.en;
      const mus = LANG === 'fr' ? m.muscles.fr : m.muscles.en;
      return '<button type="button" class="card hub-row mach-list-row" data-action="openMachine" data-id="' + esc(m.id) + '">' +
        '<span class="mach-thumb">' + slot(m.anim, '', 'cardio') + '</span>' +
        '<span class="hub-row-body">' +
          '<span class="hub-row-top"><b>' + esc(nm) + '</b><span class="mach-badge">' + esc(m.badge) + '</span></span>' +
          '<span class="hub-row-desc">' + esc(sh) + '</span>' +
          '<span class="hub-row-meta">' + esc(mus) + '</span>' +
        '</span>' +
        '<span class="hub-row-chev">›</span></button>';
    }).join('');
    openLayer('machpage', '<div class="layer-head"><div class="layer-head-inner">' +
      '<button class="icon-btn" data-action="closeMachPage" aria-label="Back">' + I.back + '</button>' +
      '<h2>' + L('Cardio machines', 'Machines de salle') + '</h2><span style="width:40px"></span></div></div>' +
      '<div class="layer-inner">' +
      '<div class="card mach-note"><span>' + L('Calibrated for', 'Calibré pour') + ' <b>' + (U ? U.fmtWeight(curW, 1) : curW + ' kg') + '</b> · ACSM / Concept2</span>' + infoBtn('grossVsNet') + '</div>' +
      '<div class="hub-list">' + listHtml + '</div></div>');
  }

  function machineControlsMeta(m, p) {
    const imp = U && U.isImp();
    if (m.id === 'treadmill') {
      const spdVal = imp ? U.toSpeed(p.speedKmh, 1).toFixed(1) : p.speedKmh.toFixed(1);
      return [
        { k: 'speedKmh', lbl: L('Speed', 'Vitesse'), val: spdVal, unit: imp ? 'mph' : 'km/h' },
        { k: 'inclinePct', lbl: L('Incline', 'Pente'), val: p.inclinePct.toFixed(1), unit: '%' }
      ];
    }
    if (m.id === 'bike') {
      return [
        { k: 'watts', lbl: L('Power', 'Puissance'), val: Math.round(p.watts), unit: 'W' },
        { k: 'level', lbl: L('Resistance', 'Résistance'), val: p.level, unit: '/20' }
      ];
    }
    if (m.id === 'rower') {
      return [
        { k: 'watts', lbl: L('Power', 'Puissance'), val: Math.round(p.watts), unit: 'W' }
      ];
    }
    if (m.id === 'elliptical') {
      return [
        { k: 'resistance', lbl: L('Resistance', 'Résistance'), val: p.resistance, unit: '/20' },
        { k: 'cadence', lbl: L('Cadence', 'Cadence'), val: p.cadence, unit: 'RPM' }
      ];
    }
    return [
      { k: 'stepsPerMin', lbl: L('Pace', 'Cadence'), val: p.stepsPerMin, unit: L('spm', 'm/min') }
    ];
  }

  function machineExtraTele(m, res, liveDistKm, liveFloors) {
    const dist = MC && MC.tab === 'live' && MC.elapsed > 0 ? liveDistKm : res.distanceKm;
    if (m.id === 'treadmill') return { lbl: L('Distance', 'Distance'), val: U ? U.fmtDist(dist, 2) : dist.toFixed(2) + ' km', sub: res.vo2.toFixed(1) + ' VO₂' };
    if (m.id === 'rower') return { lbl: L('Split /500m', 'Allure /500m'), val: mmss(res.pace500mSec), sub: (MC && MC.tab === 'live' && MC.elapsed > 0 ? Math.round(dist * 1000) : res.distanceM) + ' m' };
    if (m.id === 'stair') return { lbl: L('Floors', 'Étages'), val: String(MC && MC.tab === 'live' && MC.elapsed > 0 ? Math.round(liveFloors) : res.floors), sub: res.vo2.toFixed(1) + ' VO₂' };
    if (m.id === 'bike') return { lbl: L('Power', 'Puissance'), val: Math.round(res.watts) + ' W', sub: L('Lv ', 'Niv. ') + MC.params.level + '/20' };
    return { lbl: L('Cadence', 'Cadence'), val: MC.params.cadence + ' RPM', sub: L('Lv ', 'Niv. ') + MC.params.resistance + '/20' };
  }

  function mcStepHtml(c) {
    return '<div class="mach-step"><span>' + esc(c.lbl) + '</span><div class="mach-step-row">' +
      '<button type="button" data-action="mcStep" data-k="' + esc(c.k) + '" data-d="-1" aria-label="Decrease">−</button>' +
      '<output id="mc-val-' + esc(c.k) + '">' + esc(c.val) + '<small>' + esc(c.unit) + '</small></output>' +
      '<button type="button" data-action="mcStep" data-k="' + esc(c.k) + '" data-d="1" aria-label="Increase">+</button>' +
      '</div></div>';
  }

  function renderMachineSession() {
    if (!MC || !SCI) return;
    const m = SCI.getMachine(MC.id);
    const curW = machineCurWeight();
    const res = SCI.calcMachine(m.id, MC.params, curW);
    const nm = LANG === 'fr' ? m.name.fr : m.name.en;
    const ctls = machineControlsMeta(m, MC.params);
    if (MC.tab === 'log') ctls.push({ k: 'minutes', lbl: L('Duration', 'Durée'), val: MC.params.minutes, unit: 'min' });
    const exT = machineExtraTele(m, res, MC.distKm, MC.floors);
    const gShow = MC.tab === 'live' && MC.elapsed > 0 ? Math.round(MC.grossKcal) : res.grossKcal;
    const nShow = MC.tab === 'live' && MC.elapsed > 0 ? Math.round(MC.netKcal) : res.netKcal;
    const isClassic = S.settings.figStyle === 'classic';
    const actHtml = MC.tab === 'live'
      ? '<div class="row2">' +
          '<button type="button" class="btn btn-accent btn-lg" id="mc-toggle-btn" data-action="mcToggle">' + (MC.running && !MC.paused ? (I.pause + L('Pause', 'Pause')) : (I.play + (MC.elapsed > 0 ? L('Resume', 'Reprendre') : L('Start', 'Démarrer')))) + '</button>' +
          '<button type="button" class="btn btn-soft btn-lg" id="mc-finish-btn" data-action="mcFinish"' + (MC.elapsed < 10 ? ' disabled' : '') + '>' + I.check + L('Finish', 'Terminer') + '</button>' +
        '</div>'
      : '<button type="button" class="btn btn-accent btn-lg wide" data-action="mcLogSave">' + I.check + L('Log session', 'Enregistrer la séance') + ' (+' + clamp(Math.round(35 + MC.params.minutes * 3.5), 35, 220) + ' XP)</button>';

    const html = '<div class="layer-head"><div class="layer-head-inner">' +
      '<button class="icon-btn" data-action="closeMachine" aria-label="Back">' + I.back + '</button>' +
      '<h2>' + esc(nm) + '</h2>' +
      infoBtn(m.formulaKey, 'lg') + '</div></div>' +
      '<div class="layer-inner">' +
      '<div class="seg small ' + (MC.tab === 'log' ? 'is-right' : '') + '">' +
        '<button type="button" class="' + (MC.tab === 'live' ? 'on' : '') + '" data-action="mcTab" data-v="live">' + L('Live', 'En direct') + '</button>' +
        '<button type="button" class="' + (MC.tab === 'log' ? 'on' : '') + '" data-action="mcTab" data-v="log">' + L('Quick log', 'Saisie rapide') + '</button>' +
        '<i class="seg-thumb"></i></div>' +
      '<section class="card mach-stage" id="mc-stage">' +
        '<div class="mach-stage-top">' +
          '<span class="mach-elapsed" id="mc-elapsed">' + (MC.tab === 'live' ? mmss(MC.elapsed) : (MC.params.minutes + ' min')) + '</span>' +
          '<button type="button" class="fig-style-pill" id="mc-style-btn" data-action="mcToggleStyle">' + (isClassic ? (I.runner + L('Minimal', 'Épuré')) : (I.dna + L('Anatomy', 'Anatomie'))) + '</button>' +
        '</div>' +
        '<div id="mc-fig-box"></div>' +
      '</section>' +
      '<div class="mach-tele">' +
        '<div><span class="eyebrow">' + L('Gross kcal', 'Brut kcal') + '</span><b class="is-accent" id="mc-gross">' + gShow + '</b><small>' + res.grossPerMin.toFixed(1) + ' kcal/min</small></div>' +
        '<div><span class="eyebrow">' + L('Net kcal', 'Net kcal') + ' ' + infoBtn('grossVsNet') + '</span><b id="mc-net">' + nShow + '</b><small>' + res.netPerMin.toFixed(1) + ' kcal/min</small></div>' +
        '<div><span class="eyebrow">MET</span><b id="mc-met">' + res.met.toFixed(1) + '</b><small id="mc-vo2">' + res.vo2.toFixed(1) + ' ml/kg/min</small></div>' +
        '<div><span class="eyebrow" id="mc-ex-lbl">' + esc(exT.lbl) + '</span><b id="mc-ex-val">' + esc(exT.val) + '</b><small id="mc-ex-sub">' + esc(exT.sub) + '</small></div>' +
      '</div>' +
      '<div class="mach-presets">' + m.presets.map((pr) =>
        '<button type="button" class="chip" data-action="mcPreset" data-id="' + esc(pr.id) + '">' + esc(LANG === 'fr' ? pr.label.fr : pr.label.en) + '</button>'
      ).join('') + '</div>' +
      '<div class="mach-ctls ' + (ctls.length === 1 ? 'is-1' : ctls.length === 3 ? 'is-3' : '') + '">' + ctls.map(mcStepHtml).join('') + '</div>' +
      actHtml + '</div>';

    openLayer('machine', html);
    const box = $('#mc-fig-box');
    if (box && window.FIG) {
      const svg = window.FIG.create(m.anim, { group: 'cardio', speed: res.animSpeed });
      if (MC.tab === 'live' && MC.paused) window.FIG.setFrozen(svg, true);
      box.appendChild(svg);
    }
  }

  function updateMachineDynamic() {
    if (!MC || !SCI || MC.done) return;
    const m = SCI.getMachine(MC.id);
    const curW = machineCurWeight();
    const res = SCI.calcMachine(m.id, MC.params, curW);
    const ctls = machineControlsMeta(m, MC.params);
    if (MC.tab === 'log') ctls.push({ k: 'minutes', lbl: L('Duration', 'Durée'), val: MC.params.minutes, unit: 'min' });
    ctls.forEach((c) => {
      const out = $('#mc-val-' + c.k);
      if (out) out.innerHTML = esc(c.val) + '<small>' + esc(c.unit) + '</small>';
    });
    const elEl = $('#mc-elapsed');
    if (elEl) elEl.textContent = MC.tab === 'live' ? mmss(MC.elapsed) : (MC.params.minutes + ' min');
    const gEl = $('#mc-gross'), nEl = $('#mc-net'), metEl = $('#mc-met'), vo2El = $('#mc-vo2');
    if (gEl) {
      gEl.textContent = MC.tab === 'live' && MC.elapsed > 0 ? Math.round(MC.grossKcal) : res.grossKcal;
      const sm = gEl.nextElementSibling; if (sm) sm.textContent = res.grossPerMin.toFixed(1) + ' kcal/min';
    }
    if (nEl) {
      nEl.textContent = MC.tab === 'live' && MC.elapsed > 0 ? Math.round(MC.netKcal) : res.netKcal;
      const sm = nEl.nextElementSibling; if (sm) sm.textContent = res.netPerMin.toFixed(1) + ' kcal/min';
    }
    if (metEl) metEl.textContent = res.met.toFixed(1);
    if (vo2El) vo2El.textContent = res.vo2.toFixed(1) + ' ml/kg/min';
    const exT = machineExtraTele(m, res, MC.distKm, MC.floors);
    const exL = $('#mc-ex-lbl'), exV = $('#mc-ex-val'), exS = $('#mc-ex-sub');
    if (exL) exL.textContent = exT.lbl;
    if (exV) exV.textContent = exT.val;
    if (exS) exS.textContent = exT.sub;
    const fBtn = $('#mc-finish-btn');
    if (fBtn) fBtn.disabled = MC.elapsed < 10;
    const logBtn = $('button[data-action="mcLogSave"]');
    if (logBtn) logBtn.innerHTML = I.check + L('Log session', 'Enregistrer la séance') + ' (+' + clamp(Math.round(35 + MC.params.minutes * 3.5), 35, 220) + ' XP)';
    const svg = $('#mc-fig-box svg');
    if (svg && window.FIG && window.FIG.setSpeed) {
      window.FIG.setSpeed(svg, res.animSpeed);
      if (MC.tab === 'live') window.FIG.setFrozen(svg, MC.paused);
      else window.FIG.setFrozen(svg, false);
    }
  }

  function openMachineSession(id) {
    if (!SCI) return;
    const m = SCI.getMachine(id);
    clearInterval(mcTimer);
    MC = {
      id: m.id,
      tab: 'live',
      params: Object.assign({}, m.defaults),
      running: false,
      paused: false,
      done: false,
      elapsed: 0,
      grossKcal: 0,
      netKcal: 0,
      distKm: 0,
      floors: 0
    };
    renderMachineSession();
  }

  function finishMachineSession(isLog) {
    if (!MC || MC.done || !SCI) return;
    MC.done = true;
    clearInterval(mcTimer);
    releaseWake();
    const m = SCI.getMachine(MC.id);
    const curW = machineCurWeight();
    const durSec = isLog ? Math.max(60, MC.params.minutes * 60) : Math.max(10, Math.round(MC.elapsed));
    const calcParams = Object.assign({}, MC.params, { minutes: durSec / 60 });
    const res = SCI.calcMachine(m.id, calcParams, curW);
    const gross = isLog ? res.grossKcal : Math.max(1, Math.round(MC.grossKcal));
    const net = isLog ? res.netKcal : Math.max(0, Math.round(MC.netKcal));
    const nm = LANG === 'fr' ? m.name.fr : m.name.en;
    const entry = {
      id: uid(),
      date: new Date().toISOString(),
      day: dk(),
      workoutId: 'machine-' + m.id,
      kind: 'machine',
      machineId: m.id,
      name: nm,
      place: 'gym',
      duration: durSec,
      kcal: gross,
      netKcal: net,
      met: res.met,
      sets: 1,
      volume: 0,
      groups: { cardio: Math.max(1, Math.round(durSec / 300)) },
      fatigue: res.fatigue,
      feeling: 2
    };
    S.history.unshift(entry);
    const earnedXP = clamp(Math.round(35 + (durSec / 60) * 3.5), 35, 220);
    addXP(earnedXP, true);
    if (S.program && window.PROGRAMS) {
      const before = window.PROGRAMS.progress(S.program, S.customPrograms);
      if (before && !before.finished) {
        S.program.completed = (S.program.completed || 0) + 1;
        const after = window.PROGRAMS.progress(S.program, S.customPrograms);
        if (after && after.finished) {
          addXP(200, true);
          setTimeout(() => { confetti(); toast(L('Program complete! +200 XP 🏆', 'Programme terminé ! +200 XP 🏆')); }, 600);
        }
      }
    }
    completeQuest('workout');
    save();

    const recAfter = getRecovery();
    const impacted = Object.keys(res.fatigue || {}).map((zid) => recAfter && recAfter.zones[zid]).filter(Boolean).sort((a, b) => a.readiness - b.readiness).slice(0, 3);
    const impHtml = impacted.map((z) => {
      const zCls = z.readiness >= 75 ? 'is-fresh' : z.readiness >= 45 ? 'is-rec' : 'is-fat';
      return '<div class="ch-imp-row"><b>' + esc(window.RECOVERY.zoneLabel(z.id, LANG)) + '</b><div class="rec-bar ' + zCls + '"><i style="width:' + z.readiness + '%"></i></div><span>' + z.readiness + '% · ' + window.RECOVERY.formatEta(z.etaH, LANG) + '</span></div>';
    }).join('');
    openLayer('machine', '<div class="pl pt-pl" data-phase="work"><div class="done">' +
      '<div class="done-badge">' + I.check + '</div>' +
      '<p class="eyebrow">' + esc(nm) + ' · ' + esc(m.badge) + '</p>' +
      '<h2>' + L('Cardio<br>logged!', 'Cardio<br>enregistré !') + '</h2>' +
      '<p class="muted" style="margin-top:6px"><b style="color:var(--accent)">+' + earnedXP + ' XP</b> · ' + mmss(durSec) + ' · ' + gross + ' kcal (' + L('net ', 'net ') + net + ')</p>' +
      (impHtml ? '<div class="card ch-impact"><p class="eyebrow">' + ic('heartPulse', 'ic-fire ic-gap') + L('Recovery impact', 'Impact récupération') + '</p>' + impHtml + '</div>' : '') +
      '<div class="row2"><button type="button" class="btn btn-soft btn-lg" data-action="shareHist" data-id="' + esc(entry.id) + '">' + I.share + L('Share', 'Partager') + '</button>' +
      '<button type="button" class="btn btn-accent btn-lg" data-action="closeMachine">' + L('Done', 'Terminer') + '</button></div>' +
      '</div></div>');
    fanfare();
    confetti();
  }

  function closeMachine(fromPop) {
    clearInterval(mcTimer);
    releaseWake();
    MC = null;
    closeLayer('machine', fromPop);
    render();
  }

  let ceCalcMode = 'estimated';
  function openCustomEx() {
    ceCalcMode = 'estimated';
    const animOpts = [
      ['squat', 'Squat'], ['pushup', L('Push-up', 'Pompes')], ['bench', L('Bench Press', 'Développé couché')],
      ['row', 'Rowing'], ['curl', 'Curl'], ['press', L('Shoulder Press', 'Développé épaules')],
      ['deadlift', L('Deadlift', 'Soulevé de terre')], ['plank', L('Plank', 'Planche')],
      ['jack', 'Jumping Jack'], ['chestopen', L('Mobility', 'Mobilité')]
    ];
    openLayer('customex', '<div class="panel"><div class="grabber"></div>' +
      '<p class="eyebrow">Custom exercise</p><h2 class="hero-title" style="margin:4px 0 12px">' + L('Create custom exercise', 'Créer un exercice') + '</h2>' +
      '<div style="display:grid;gap:10px">' +
      '<label class="field" style="margin:0"><span>' + L('Name', 'Nom') + '</span><input class="input" id="ce-name" placeholder="' + L('e.g. Incline Press', 'ex. Presse inclinée') + '"></label>' +
      '<div class="row2">' +
      '<label class="field" style="margin:0"><span>Workshop</span><select class="input" id="ce-place"><option value="both">' + L('Both', 'Les deux') + '</option><option value="home"' + (S.place === 'home' ? ' selected' : '') + '>Home</option><option value="gym"' + (S.place === 'gym' ? ' selected' : '') + '>Gym</option></select></label>' +
      '<label class="field" style="margin:0"><span>Group</span><select class="input" id="ce-group"><option value="upper">Upper body</option><option value="legs">Legs</option><option value="cardio">Cardio</option><option value="core">Core</option><option value="mobility">Mobility</option></select></label>' +
      '</div><div class="row2">' +
      '<label class="field" style="margin:0"><span>Type</span><select class="input" id="ce-type"><option value="reps">Reps</option><option value="time">Time</option></select></label>' +
      '<label class="field" style="margin:0"><span>Default value</span><input class="input" id="ce-val" type="number" min="1" max="600" inputmode="numeric" value="10"></label>' +
      '</div>' +
      '<div class="field" style="margin:0"><span>' + L('Calorie tracking', 'Calcul calories') + '</span>' +
        '<div class="seg small" id="ce-mode-seg">' +
          '<button type="button" class="on" data-action="ceCalcMode" data-v="estimated">' + L('Estimated (~MET)', 'Estimé (~MET)') + '</button>' +
          '<button type="button" data-action="ceCalcMode" data-v="none">' + L('Free (no kcal)', 'Libre (sans calcul)') + '</button>' +
          '<i class="seg-thumb"></i></div></div>' +
      '<label class="field" id="ce-int-wrap" style="margin:0"><span>' + L('Estimated intensity', 'Intensité estimée') + '</span>' +
        '<select class="input" id="ce-int"><option value="light">' + L('Light (~3.5 MET)', 'Léger (~3,5 MET)') + '</option><option value="mod" selected>' + L('Moderate (~5.5 MET)', 'Modéré (~5,5 MET)') + '</option><option value="hard">' + L('Intense (~8.0 MET)', 'Intense (~8,0 MET)') + '</option></select></label>' +
      '<div class="row2" style="align-items:center">' +
      '<label class="ce-chk"><input type="checkbox" id="ce-equip"><span>' + L('Uses weight', 'Avec charge') + ' (' + (U ? U.wUnit() : 'kg') + ')</span></label>' +
      '<label class="field" style="margin:0"><span>' + L('Default weight', 'Charge par défaut') + ' (' + (U ? U.wUnit() : 'kg') + ')</span><input class="input" id="ce-kg" type="number" step="0.5" min="0" max="' + (U && U.isImp() ? '660' : '300') + '" inputmode="decimal" value="' + (U ? U.toWeight(10, 0) : 10) + '"></label>' +
      '</div><label class="field" style="margin:0"><span>Animation style</span><select class="input" id="ce-anim">' +
      animOpts.map(([k, lbl]) => '<option value="' + k + '">' + esc(lbl) + '</option>').join('') + '</select></label>' +
      '<label class="field" style="margin:0"><span>Form cue (optional)</span><input class="input" id="ce-cue" placeholder="' + L('e.g. Control the lowering', 'ex. Contrôle la descente') + '"></label>' +
      '</div><div class="row2" style="margin-top:14px"><button class="btn btn-soft" data-action="closeCustomEx">Cancel</button><button class="btn btn-accent" data-action="saveCustomEx">Save</button></div></div>', true);
  }

  function checkReminder() {
    const t = S.settings.reminderTime;
    const msg = window.SPARK ? window.SPARK.reminderText(sparkCtx()) : L('Time to train! Spark is waiting 🔥', 'C\'est l\'heure de votre séance. Spark vous attend 🔥');
    if (window.NATIVE && typeof window.NATIVE.hasNotif === 'function' && window.NATIVE.hasNotif()) {
      if (!t) { window.NATIVE.cancelReminder(); return; }
      window.NATIVE.scheduleDailyReminder(t, 'My Health Sport', msg);
      return;
    }
    if (!t || !('Notification' in window) || Notification.permission !== 'granted') return;
    if (S.history.some((h) => h.day === dk())) return;
    const [hh, mm] = t.split(':').map(Number);
    const now = new Date();
    if (now.getHours() > hh || (now.getHours() === hh && now.getMinutes() >= mm)) {
      const k = 'mhs.rem.' + dk();
      if (!localStorage.getItem(k)) {
        localStorage.setItem(k, '1');
        try { new Notification('My Health Sport', { body: msg }); } catch (e) { /* ignore */ }
      }
    }
  }

  function closePlayer(fromPop) {
    clearInterval(plTimer);
    cancelSpeech();
    if (window.MUSIC) { window.MUSIC.stopViz(); window.MUSIC.stop(); }
    releaseWake();
    PL = null;
    if ($('.layer-music')) closeLayer('music', fromPop);
    closeLayer('player', fromPop);
    render();
  }

  function confetti() {
    const c = document.createElement('canvas');
    c.className = 'confetti';
    document.body.appendChild(c);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    const colors = ['#ff6a3d', '#c8f03c', '#f2f3ef', '#7cc8f0', '#ffb23d'];
    const parts = Array.from({ length: 150 }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 60, y: innerHeight * 0.32,
      vx: (Math.random() - 0.5) * 15, vy: -Math.random() * 15 - 4,
      w: Math.random() * 7 + 4, h: Math.random() * 4 + 3, c: colors[Math.floor(Math.random() * colors.length)],
      r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4
    }));
    const t0 = performance.now();
    (function f(now) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach((p) => {
        p.vy += 0.38; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      });
      if (now - t0 < 3800) requestAnimationFrame(f); else c.remove();
    })(t0);
  }

  /* ================= Spark IA (V4.1 hybrid assistant UI) ================= */
  let saiOpen = false;
  let saiDrawerOpen = false;
  let saiCat = 'all';
  let saiTyping = false;
  let saiQuery = '';
  let saiTimer = null;
  let saiSnapshots = {};

  let saiFabBound = false;
  let saiFabSuppressClick = false;

  function fabBounds(w, h) {
    const padX = Math.max(12, Math.round((window.innerWidth - 480) / 2) + 12);
    const minX = padX;
    const maxX = Math.max(minX, window.innerWidth - w - minX);
    const minY = 20;
    const maxY = Math.max(minY, window.innerHeight - h - 90);
    return { minX, maxX, minY, maxY };
  }

  function applySparkFabPos() {
    const fab = $('#spark-ai-fab');
    if (!fab) return;
    const pos = S.settings.sparkFabPos;
    if (!pos) {
      fab.style.left = '';
      fab.style.right = '';
      fab.style.top = '';
      fab.style.bottom = '';
      return;
    }
    const w = fab.offsetWidth || 58;
    const h = fab.offsetHeight || 58;
    const b = fabBounds(w, h);
    const y = clamp(Math.round(Number(pos.y) || b.maxY), b.minY, b.maxY);
    const x = pos.side === 'left' ? b.minX : b.maxX;
    fab.style.right = 'auto';
    fab.style.bottom = 'auto';
    fab.style.left = x + 'px';
    fab.style.top = y + 'px';
  }

  function bindSparkFabDrag() {
    if (saiFabBound) return;
    const fab = $('#spark-ai-fab');
    if (!fab) return;
    saiFabBound = true;

    let active = false;
    let dragged = false;
    let pid = null;
    let sx = 0, sy = 0, ox = 0, oy = 0, fw = 58, fh = 58;
    let hot = false;

    const getDrop = () => $('#spark-fab-drop');
    const isOverDrop = (cx, cy) => {
      const dz = getDrop();
      if (!dz) return false;
      const r = dz.getBoundingClientRect();
      return cx >= r.left - 18 && cx <= r.right + 18 && cy >= r.top - 18 && cy <= r.bottom + 24;
    };

    const onDown = (e) => {
      if (e.button != null && e.button !== 0) return;
      if (document.body.classList.contains('has-layer') || S.settings.sparkFab === false) return;
      active = true;
      dragged = false;
      hot = false;
      pid = e.pointerId;
      sx = e.clientX;
      sy = e.clientY;
      const rect = fab.getBoundingClientRect();
      ox = rect.left;
      oy = rect.top;
      fw = rect.width || 58;
      fh = rect.height || 58;
      try { fab.setPointerCapture(pid); } catch (err) { /* ignore */ }
    };

    const onMove = (e) => {
      if (!active || e.pointerId !== pid) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (!dragged && Math.hypot(dx, dy) < 7) return;
      if (!dragged) {
        dragged = true;
        fab.classList.add('is-dragging');
        const dz = getDrop();
        if (dz) dz.classList.add('open');
        if (window.SFX) window.SFX.tap();
      }
      const nx = clamp(ox + dx, 6, Math.max(6, window.innerWidth - fw - 6));
      const ny = clamp(oy + dy, 12, Math.max(12, window.innerHeight - fh - 16));
      fab.style.right = 'auto';
      fab.style.bottom = 'auto';
      fab.style.left = nx + 'px';
      fab.style.top = ny + 'px';

      const over = isOverDrop(nx + fw / 2, ny + fh / 2);
      if (over !== hot) {
        hot = over;
        const dz = getDrop();
        if (dz) dz.classList.toggle('is-hot', hot);
        if (window.SFX && hot) window.SFX.tap();
      }
    };

    const onUp = (e) => {
      if (!active || e.pointerId !== pid) return;
      active = false;
      try { fab.releasePointerCapture(pid); } catch (err) { /* ignore */ }
      const dz = getDrop();
      if (dz) dz.classList.remove('open', 'is-hot');
      fab.classList.remove('is-dragging');

      if (!dragged) return;
      saiFabSuppressClick = true;
      setTimeout(() => { saiFabSuppressClick = false; }, 220);

      const rect = fab.getBoundingClientRect();
      const cx = rect.left + fw / 2;
      const cy = rect.top + fh / 2;
      if (hot || isOverDrop(cx, cy)) {
        S.settings.sparkFab = false;
        save();
        syncSparkFab();
        if (S.tab === 'settings' && meTab === 'settings') render(true);
        toast(L('Hidden — re-enable in Me → Settings', 'Masqué — réactive dans Moi → Réglages'));
        return;
      }

      const side = cx < window.innerWidth / 2 ? 'left' : 'right';
      const b = fabBounds(fw, fh);
      const snapY = clamp(Math.round(rect.top), b.minY, b.maxY);
      S.settings.sparkFabPos = { side, y: snapY };
      save();
      fab.classList.add('is-snapping');
      applySparkFabPos();
      setTimeout(() => fab.classList.remove('is-snapping'), 340);
      if (S.tab === 'settings' && meTab === 'settings') render(true);
    };

    fab.addEventListener('pointerdown', onDown);
    fab.addEventListener('pointermove', onMove);
    fab.addEventListener('pointerup', onUp);
    fab.addEventListener('pointercancel', onUp);
    window.addEventListener('resize', applySparkFabPos);
  }

  function syncSparkFab() {
    const fab = $('#spark-ai-fab');
    const ico = $('#spark-fab-ico');
    if (!fab || !ico) return;
    bindSparkFabDrag();
    const visible = S.settings.sparkFab !== false;
    document.body.classList.toggle('fab-hidden', !visible);
    const cs = coachState();
    ico.innerHTML = mascotSVG(cs.mood);
    fab.setAttribute('aria-label', L('Open Spark AI', 'Ouvrir Spark IA'));
    fab.dataset.mood = cs.mood;
    applySparkFabPos();
  }

  function formatSparkText(raw) {
    return esc(String(raw || ''))
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/\n/g, '<br>');
  }

  function openSparkMemorySheet() {
    const list = Array.isArray(S.sparkMemory) ? S.sparkMemory : [];
    const kindLabel = (k) => {
      if (k === 'injury') return L('Health', 'Santé');
      if (k === 'pref') return L('Preference', 'Préférence');
      if (k === 'equip') return L('Equipment', 'Matériel');
      if (k === 'time') return L('Schedule', 'Rythme');
      return L('Note', 'Note');
    };
    const itemsHtml = list.length
      ? '<div class="sai-mem-list">' + list.slice().reverse().map((m) => (
          '<div class="sai-mem-item"><div><span class="sai-mem-tag">' + esc(kindLabel(m.kind)) + '</span><p>' + esc(m.text) + '</p></div>' +
          '<button type="button" class="icon-btn sm" data-action="saiDelMemory" data-id="' + esc(m.id) + '" aria-label="' + L('Delete', 'Supprimer') + '">' + I.trash + '</button></div>'
        )).join('') + '</div>'
      : '<p class="muted small" style="margin:8px 0 12px">' + L('Nothing saved yet. Spark remembers injuries, dislikes, equipment, and schedule notes you share — or add one below.', 'Rien en mémoire pour le moment. Spark retient vos douleurs, préférences, matériel ou contraintes — ou ajoutez une note ci-dessous.') + '</p>';
    openLayer('saiMem',
      '<div class="panel sai-mem-sheet"><div class="grabber"></div>' +
        '<p class="eyebrow">' + I.layers + ' ' + L('Spark IA Memory', 'Mémoire de Spark IA') + '</p>' +
        '<h3 class="pro-sheet-title">' + L('What Spark remembers', 'Ce que Spark retient') + '</h3>' +
        '<p class="muted small" style="margin:4px 0 12px">' + L('Stored privately on your device (and in your optional Cloud backup).', 'Stocké en privé sur votre appareil (et dans votre sauvegarde Cloud optionnelle).') + '</p>' +
        itemsHtml +
        '<div class="sai-mem-add">' +
          '<input class="input" id="sai-mem-input" maxlength="110" placeholder="' + L('e.g. Mild knee pain, no jumps', 'ex. Sensible du genou, sans sauts') + '">' +
          '<button type="button" class="btn btn-accent btn-sm" data-action="saiAddMemory">' + L('Add', 'Ajouter') + '</button>' +
        '</div>' +
        (list.length ? '<button type="button" class="btn btn-danger wide" style="margin-top:10px" data-action="saiClearMemory">' + L('Clear all memories', 'Tout effacer') + '</button>' : '') +
        '<button type="button" class="btn btn-soft wide" style="margin-top:8px" data-action="closeSaiMemory">' + L('Close', 'Fermer') + '</button>' +
      '</div>', true);
  }

  function sparkAICtx() {
    const base = sparkCtx();
    const todayActiveMin = S.history
      .filter((h) => h.day === dk() && h.kind !== 'warmup' && h.kind !== 'stretch')
      .reduce((a, h) => a + (h.duration || 0) / 60, 0);
    const tdeeRes = SCI ? SCI.tdee(S.profile, S.history) : null;
    const waterRes = SCI ? SCI.waterRec(S.profile.weight, todayActiveMin) : null;
    const acwrRes = SCI ? SCI.acwr(S.history) : null;
    const recentWorkouts = (S.history || []).slice(0, 5).map((h) => ({
      day: h.day || '',
      name: h.name || '',
      min: h.duration ? Math.round(h.duration / 60) : 0,
      kcal: h.kcal ? Math.round(h.kcal) : 0,
      feeling: h.feeling || ''
    }));
    const memNotes = Array.isArray(S.sparkMemory) ? S.sparkMemory.map((m) => m && m.text).filter(Boolean).slice(-16) : [];
    return Object.assign({}, base, {
      place: S.place,
      level: S.profile.level || 'intermediate',
      goalType: S.profile.goalType || 'fit',
      weeklyGoal: S.profile.weeklyGoal || 4,
      equipment: S.profile.equipment || 'bodyweight',
      energy: (S.checkins && S.checkins[dk()]) || '',
      weight: S.profile.weight || null,
      goalWeight: S.profile.goalWeight || null,
      totalWorkouts: (S.history || []).length,
      proMode: !!S.settings.proMode,
      workouts: S.workouts,
      programs: window.PROGRAMS ? window.PROGRAMS.all(S.customPrograms) : [],
      activeProgram: S.program,
      recovery: getRecovery(),
      plan: S.plan,
      todayDow: todayDow(),
      reminderTime: S.settings.reminderTime || '',
      memory: memNotes,
      recentWorkouts: recentWorkouts,
      science: {
        tdee: tdeeRes,
        waterRec: waterRes,
        waterFmt: (waterRes && U) ? U.fmtVol(waterRes.totalL) : (waterRes ? waterRes.totalL + ' L' : ''),
        acwr: acwrRes
      }
    });
  }

  function renderSparkSuggestions(query) {
    const box = $('#sai-suggest');
    const chips = $('#sai-chips');
    const sendBtn = $('#sai-send-btn');
    const q = String(query || '');
    if (sendBtn) sendBtn.classList.toggle('ready', q.trim().length > 0);
    if (!box) return;
    if (!window.SPARK_AI || !q.trim()) {
      box.innerHTML = '';
      box.hidden = true;
      if (chips) chips.hidden = saiDrawerOpen || S.sparkChat.length === 0;
      return;
    }
    const matches = window.SPARK_AI.matchPrompts(q, sparkAICtx());
    if (!matches.length) {
      box.innerHTML = '';
      box.hidden = true;
      if (chips) chips.hidden = saiDrawerOpen || S.sparkChat.length === 0;
      return;
    }
    if (chips) chips.hidden = true;
    box.hidden = false;
    box.innerHTML = matches.map((m) =>
      '<button type="button" class="sai-sug-row" data-action="saiPickPreset" data-id="' + esc(m.id) + '" data-prompt="' + esc(m.prompt) + '">' +
        '<span class="sai-sug-ic">' + (I[m.icon] || I.sparkles) + '</span>' +
        '<span class="sai-sug-txt"><b>' + esc(m.title) + '</b><small>' + (m.kind === 'action' ? L('Action · 2-step confirm', 'Action · Double validation') : L('Instant advice', 'Conseil instantané')) + '</small></span>' +
        '<span class="sai-sug-arr">↗</span>' +
      '</button>'
    ).join('');
  }

  function saiActionCardHTML(msg) {
    const act = msg.action;
    if (!act) return '';
    const st = act.status || 'pending';
    const bullets = (act.summaryLines || []).map((ln) => '<li>' + esc(ln) + '</li>').join('');
    let badge = '', foot = '', cls = 'is-pending';
    if (st === 'pending') {
      badge = L('Step 1/2 · Permission', 'Étape 1/2 · Autorisation');
      foot = '<div class="sai-act-btns">' +
        '<button type="button" class="btn btn-soft btn-sm" data-action="saiCancelAct" data-id="' + esc(msg.id) + '">' + L('Cancel', 'Annuler') + '</button>' +
        '<button type="button" class="btn btn-accent btn-sm" data-action="saiAuth" data-id="' + esc(msg.id) + '">' + I.check + L('Authorize', 'Autoriser') + '</button>' +
      '</div>';
    } else if (st === 'awaiting_confirm') {
      cls = 'is-awaiting';
      badge = L('Step 2/2 · Final confirm', 'Étape 2/2 · Confirmation finale');
      const note = act.isLaunch
        ? L('Ready to open. Confirm to launch now, or cancel.', 'Prêt à lancer. Confirme pour démarrer maintenant, ou annule.')
        : L('Applied as preview — confirm to lock it in, or restore the previous state.', 'Appliqué en aperçu — confirme pour valider définitivement, ou restaure l’état précédent.');
      const okLbl = act.isLaunch ? L('Launch now ✓', 'Lancer maintenant ✓') : L('Confirm ✓', 'Confirmer ✓');
      const undoLbl = act.isLaunch ? L('Cancel', 'Annuler') : (I.undo + L('Restore', 'Restaurer'));
      foot = '<p class="sai-act-note">' + note + '</p>' +
        '<div class="sai-act-btns">' +
          '<button type="button" class="btn btn-soft btn-sm" data-action="saiRevertAct" data-id="' + esc(msg.id) + '">' + undoLbl + '</button>' +
          '<button type="button" class="btn btn-accent btn-sm" data-action="saiConfirmAct" data-id="' + esc(msg.id) + '">' + okLbl + '</button>' +
        '</div>';
    } else if (st === 'confirmed') {
      cls = 'is-confirmed';
      badge = act.isLaunch ? L('Launched ✓', 'Lancé ✓') : L('Confirmed & saved ✓', 'Confirmé & enregistré ✓');
    } else if (st === 'reverted') {
      cls = 'is-reverted';
      badge = L('Restored · No change kept', 'Restauré · État initial rétabli');
    } else {
      cls = 'is-cancelled';
      badge = L('Cancelled', 'Annulé');
    }
    return '<div class="sai-act ' + cls + '">' +
      '<div class="sai-act-top"><span class="sai-act-badge">' + esc(badge) + '</span></div>' +
      '<b class="sai-act-title">' + esc(act.title) + '</b>' +
      (bullets ? '<ul class="sai-act-list">' + bullets + '</ul>' : '') +
      foot +
    '</div>';
  }

  function saiPresetsHTML(ctx) {
    if (!window.SPARK_AI) return '';
    const cats = window.SPARK_AI.CATEGORIES;
    const list = window.SPARK_AI.localizedPresets(saiCat, ctx);
    return '<div class="sai-cat-row">' +
      cats.map((c) => '<button type="button" class="sai-cat' + (saiCat === c.id ? ' on' : '') + '" data-action="saiCat" data-v="' + esc(c.id) + '">' + esc(LANG === 'fr' ? c.label.fr : c.label.en) + '</button>').join('') +
    '</div>' +
    '<div class="sai-preset-grid">' +
      list.map((p) =>
        '<button type="button" class="sai-preset" data-action="saiPickPreset" data-id="' + esc(p.id) + '">' +
          '<span class="sai-preset-ic">' + (I[p.icon] || I.sparkles) + '</span>' +
          '<span class="sai-preset-body"><b>' + esc(p.title) + '</b><small>' + esc(p.desc) + '</small></span>' +
          '<span class="sai-preset-tag ' + (p.kind === 'action' ? 'is-act' : 'is-adv') + '">' + (p.kind === 'action' ? L('Action', 'Action') : L('Advice', 'Conseil')) + '</span>' +
        '</button>'
      ).join('') +
    '</div>';
  }

  function renderSparkAI(keepInput) {
    if (!saiOpen) return;
    const ctx = sparkAICtx();
    const prevVal = keepInput && $('#sai-input') ? $('#sai-input').value : saiQuery;
    const hadFocus = keepInput && document.activeElement && document.activeElement.id === 'sai-input';
    const feedElOld = $('#sai-feed');
    const mood = saiTyping ? 'fire' : ctx.streak >= 3 ? 'fire' : (ctx.readiness < 60 ? 'comeback' : 'happy');
    const subTxt = saiTyping
      ? L('Spark is thinking…', 'Spark réfléchit…')
      : L('Hybrid Coach · Offline ready', 'Coach hybride · Prêt hors-ligne');

    let feedHtml = '';
    if (!S.sparkChat.length && !saiTyping) {
      const quickIds = window.SPARK_AI ? window.SPARK_AI.contextualChips(ctx) : [];
      const quickObjs = window.SPARK_AI ? window.SPARK_AI.localizedPresets('all', ctx).filter((p) => quickIds.indexOf(p.id) >= 0) : [];
      feedHtml = '<div class="sai-welcome">' +
        '<div class="sai-welcome-fig">' + mascotSVG(mood) + '</div>' +
        '<h3>' + L('Hey, I’m Spark IA', 'Salut, je suis Spark IA') + '</h3>' +
        '<p class="muted small">' + L('I coach you, answer with your live telemetry, and can edit your workouts & schedule — always asking twice before locking any change.', 'Je vous conseille selon vos vraies statistiques et peux adapter vos séances et votre planning — toujours avec votre confirmation avant de valider.') + '</p>' +
        '<div class="sai-trust-row">' +
          '<span>' + I.shield + L('Step 1: Authorize', '1 : Autoriser') + '</span>' +
          '<span>' + I.checkCircle + L('Step 2: Confirm', '2 : Confirmer') + '</span>' +
        '</div>' +
        (quickObjs.length
          ? '<div class="sai-quick-starts">' + quickObjs.slice(0, 4).map((p) =>
              '<button type="button" class="sai-qcard" data-action="saiPickPreset" data-id="' + esc(p.id) + '">' +
                '<span class="sai-qcard-ic">' + (I[p.icon] || I.sparkles) + '</span>' +
                '<b>' + esc(p.title) + '</b>' +
              '</button>'
            ).join('') + '</div>'
          : '') +
      '</div>';
    } else {
      feedHtml = S.sparkChat.map((m) => {
        if (m.role === 'user') {
          return '<div class="sai-msg is-user"><div class="sai-bubble">' + esc(m.text) + '</div></div>';
        }
        const sugIds = Array.isArray(m.suggestions) ? m.suggestions : [];
        const sugHtml = sugIds.length && window.SPARK_AI
          ? '<div class="sai-followups">' + sugIds.map((sid) => {
              const sp = window.SPARK_AI.localizedPresets('all', ctx).find((x) => x.id === sid);
              return sp ? '<button type="button" class="sai-chip" data-action="saiPickPreset" data-id="' + esc(sp.id) + '">' + (I[sp.icon] || I.sparkles) + '<span>' + esc(sp.title) + '</span></button>' : '';
            }).join('') + '</div>'
          : '';
        return '<div class="sai-msg is-spark">' +
          '<div class="sai-av">' + mascotSVG(m.mood || 'happy') + '</div>' +
          '<div class="sai-col">' +
            '<div class="sai-bubble">' +
              '<div class="sai-text">' + formatSparkText(m.text) + '</div>' +
              '<button type="button" class="sai-speak-btn" data-action="saiSpeakMsg" data-id="' + esc(m.id) + '" aria-label="' + L('Listen', 'Écouter') + '">' + I.sound + '</button>' +
            '</div>' +
            saiActionCardHTML(m) +
            sugHtml +
          '</div>' +
        '</div>';
      }).join('');
      if (saiTyping) {
        feedHtml += '<div class="sai-msg is-spark"><div class="sai-av">' + mascotSVG('fire') + '</div>' +
          '<div class="sai-col"><div class="sai-bubble sai-typing"><i></i><i></i><i></i></div></div></div>';
      }
    }

    const chipIds = window.SPARK_AI ? window.SPARK_AI.contextualChips(ctx) : [];
    const chipsHtml = (window.SPARK_AI && !saiDrawerOpen && S.sparkChat.length > 0 && !prevVal.trim())
      ? chipIds.map((sid) => {
          const sp = window.SPARK_AI.localizedPresets('all', ctx).find((x) => x.id === sid);
          return sp ? '<button type="button" class="sai-chip" data-action="saiPickPreset" data-id="' + esc(sp.id) + '">' + (I[sp.icon] || I.sparkles) + '<span>' + esc(sp.title) + '</span></button>' : '';
        }).join('')
      : '';

    const isCloud = !!(window.SPARK_AI && window.SPARK_AI.isCloudReady());
    const modeBadge = isCloud
      ? '<span class="sai-beta is-cloud">Cloud</span>'
      : '<span class="sai-beta">' + L('Local', 'Local') + '</span>';
    const liveSub = saiTyping
      ? L('Spark is thinking…', 'Spark réfléchit…')
      : (isCloud ? L('Spark IA Coach · Online', 'Coach Spark IA · En ligne') : L('Hybrid Coach · Offline', 'Coach hybride · Hors-ligne'));

    const html = '<div class="sai-shell">' +
      '<header class="sai-head">' +
        '<button type="button" class="icon-btn" data-action="closeSparkAI" aria-label="' + L('Back', 'Retour') + '">' + I.back + '</button>' +
        '<div class="sai-head-id"><div class="sai-head-av">' + mascotSVG(mood) + '</div>' +
          '<div class="sai-head-txt"><b>Spark IA ' + modeBadge + '</b><small>' + esc(saiListening ? L('Listening… speak now', 'Écoute en cours… parlez maintenant') : liveSub) + '</small></div></div>' +
        '<div class="sai-head-acts">' +
          '<button type="button" class="sai-act-toggle' + (saiDrawerOpen ? ' on' : '') + '" data-action="saiToggleActions">' + I.boltDt + '<span>' + L('Actions', 'Actions') + '</span></button>' +
          '<button type="button" class="icon-btn sm sai-mem-btn" data-action="saiOpenMemory" aria-label="' + L('Spark memory', 'Mémoire de Spark') + '">' + I.layers + (Array.isArray(S.sparkMemory) && S.sparkMemory.length ? '<i class="sai-mem-dot"></i>' : '') + '</button>' +
          (S.sparkChat.length ? '<button type="button" class="icon-btn sm" data-action="saiClearChat" aria-label="' + L('Clear chat', 'Vider le chat') + '">' + I.trash + '</button>' : '') +
        '</div>' +
      '</header>' +
      '<section class="sai-drawer' + (saiDrawerOpen ? ' open' : '') + '" aria-hidden="' + (saiDrawerOpen ? 'false' : 'true') + '">' +
        '<div class="sai-drawer-in">' +
          '<div class="sai-drawer-head"><span>' + L('Prebuilt actions & insights', 'Actions préfaites & bilans') + '</span>' +
          '<button type="button" class="sai-drawer-close" data-action="saiToggleActions">' + I.close + '</button></div>' +
          saiPresetsHTML(ctx) +
        '</div>' +
      '</section>' +
      '<div class="sai-feed" id="sai-feed">' + feedHtml + '</div>' +
      '<div class="sai-chips" id="sai-chips"' + (chipsHtml ? '' : ' hidden') + '>' + chipsHtml + '</div>' +
      '<div class="sai-suggest" id="sai-suggest" hidden></div>' +
      '<div class="sai-composer">' +
        '<button type="button" class="sai-comp-bolt' + (saiDrawerOpen ? ' on' : '') + '" data-action="saiToggleActions" aria-label="' + L('Prebuilt actions', 'Actions préfaites') + '">' + I.boltDt + '</button>' +
        '<input id="sai-input" type="text" autocomplete="off" value="' + esc(prevVal) + '" placeholder="' + L('Ask Spark…', 'Écrivez à Spark…') + '" />' +
        '<button type="button" id="sai-mic-btn" class="sai-mic' + (saiListening ? ' is-live' : '') + '" data-action="saiMic" aria-label="' + L('Voice input', 'Dictée vocale') + '">' + I.mic + '</button>' +
        '<button type="button" id="sai-send-btn" class="sai-send' + (prevVal.trim() ? ' ready' : '') + '" data-action="saiSend" aria-label="' + L('Send', 'Envoyer') + '">' + I.send + '</button>' +
      '</div>' +
    '</div>';

    const layer = openLayer('sparkai', html);
    const feedEl = $('#sai-feed', layer);
    if (feedEl) {
      feedEl.scrollTop = feedElOld ? feedEl.scrollHeight : feedEl.scrollHeight;
    }
    if (prevVal.trim()) renderSparkSuggestions(prevVal);
    if (hadFocus && $('#sai-input')) {
      const inp = $('#sai-input');
      inp.focus();
      try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) { /* ignore */ }
    }
  }

  let saiListening = false;
  let saiRec = null;

  function syncSparkAICloud() {
    if (!window.SPARK_AI) return;
    window.SPARK_AI.setEndpoint(S.settings.sparkAiUrl || '');
    window.SPARK_AI.setToken(S.settings.sparkAiKey || '');
  }

  function syncUserPlanFromCloud() {
    if (!window.SPARK_AI || typeof window.SPARK_AI.fetchUserPlanAsync !== 'function') return;
    syncSparkAICloud();
    window.SPARK_AI.fetchUserPlanAsync().then((res) => {
      if (!res || !res.ok || res.empty) return;
      const nextTrial = Math.max(S.aiTrialUsed || 0, res.trialUsed || 0);
      const changed = (S.planTier !== res.plan) || (S.aiTrialUsed !== nextTrial);
      if (changed) {
        S.planTier = res.plan;
        S.aiTrialUsed = nextTrial;
        save();
        if (S.onboarded) render(true);
      }
    }).catch(() => {});
  }

  function openSparkAI() {
    syncSparkAICloud();
    saiOpen = true;
    saiDrawerOpen = false;
    saiQuery = '';
    if (window.SFX) window.SFX.tap();
    renderSparkAI(false);
  }

  function sendSparkMessage(rawText, presetId) {
    if (!window.SPARK_AI || saiTyping) return;
    const text = String(rawText || '').trim();
    if (!text) return;
    if (saiRec && typeof saiRec.stop === 'function') { try { saiRec.stop(); } catch (e) { /* ignore */ } saiRec = null; saiListening = false; }
    saiQuery = '';
    saiDrawerOpen = false;
    const histSnapshot = S.sparkChat.slice(-12).map((m) => ({ role: m.role, text: m.text }));
    // V5.7 Automatic lightweight memory capture
    if (!presetId && window.SPARK_AI && typeof window.SPARK_AI.extractMemories === 'function') {
      const foundMem = window.SPARK_AI.extractMemories(text, LANG);
      if (foundMem && foundMem.length) {
        if (!Array.isArray(S.sparkMemory)) S.sparkMemory = [];
        let added = 0;
        foundMem.forEach((fm) => {
          const norm = fm.text.toLowerCase();
          if (!S.sparkMemory.some((x) => x && String(x.text || '').toLowerCase() === norm)) {
            S.sparkMemory.push({ id: 'mem-' + uid(), kind: fm.kind, text: fm.text, ts: Date.now() });
            added++;
          }
        });
        if (S.sparkMemory.length > 24) S.sparkMemory = S.sparkMemory.slice(-24);
        if (added > 0) {
          save();
          toast(L('Saved to Spark memory', 'Ajouté à la mémoire de Spark'));
        }
      }
    }
    const userMsg = { id: 'm-' + uid(), role: 'user', text, ts: Date.now() };
    S.sparkChat.push(userMsg);
    if (S.sparkChat.length > 40) S.sparkChat = S.sparkChat.slice(-40);
    saiTyping = true;
    save();
    renderSparkAI(false);
    if (window.SFX) window.SFX.tap();

    syncSparkAICloud();
    const cloudReady = window.SPARK_AI.isCloudReady();
    const hasTrial = aiTrialsLeft() > 0;
    const isFreeGate = !presetId && cloudReady && !isProUser() && !hasTrial;
    const useCloud = !presetId && cloudReady && (isProUser() || hasTrial);
    const finish = (res) => {
      saiTyping = false;
      if (res && typeof res.trialRemaining === 'number' && !isProUser()) {
        S.aiTrialUsed = Math.max(S.aiTrialUsed || 0, FREE_AI_TRIALS - res.trialRemaining);
      } else if (res && res.source === 'cloud' && !res.quotaBlocked && !presetId && !isProUser()) {
        S.aiTrialUsed = (S.aiTrialUsed || 0) + 1;
      }
      const botMsg = {
        id: 'm-' + uid(),
        role: 'spark',
        text: res.reply,
        mood: res.mood || 'happy',
        source: res.source || 'local',
        suggestions: res.suggestions || null,
        action: res.action ? Object.assign({}, res.action, { status: 'pending' }) : null,
        ts: Date.now()
      };
      S.sparkChat.push(botMsg);
      if (S.sparkChat.length > 40) S.sparkChat = S.sparkChat.slice(-40);
      save();
      if (window.SFX) window.SFX.poke();
      if (res.quotaBlocked) {
        openProSheet(res.code === 'daily_limit' ? 'default' : 'chat');
      } else if (res.cloudFallback) {
        toast(L('Cloud unreachable — answered offline', 'Cloud indisponible — réponse locale'));
      } else if (res.source === 'cloud' && !isProUser()) {
        const left = aiTrialsLeft();
        toast(left > 0
          ? L(left + ' free AI ' + (left === 1 ? 'trial' : 'trials') + ' left', left + ' essai' + (left > 1 ? 's' : '') + ' IA offert' + (left > 1 ? 's' : '') + ' restant' + (left > 1 ? 's' : ''))
          : L('Last free AI trial used ✨', 'Dernier essai IA offert utilisé ✨'));
      }
      if (saiOpen) renderSparkAI(false);
    };

    clearTimeout(saiTimer);
    if (isFreeGate) {
      saiTimer = setTimeout(() => {
        finish({
          source: 'local',
          quotaBlocked: true,
          code: 'trial_exhausted',
          mood: 'comeback',
          reply: L(
            'You used your 3 free Spark IA trials! Upgrade to Pro to unlock unlimited AI coaching, Studio IA voice, and Pro Mode. Meanwhile, all 12 local quick actions stay 100% free!',
            'Vous avez utilisé vos 3 essais Spark IA offerts. Passez à Pro pour débloquer le chat IA illimité, la voix Studio IA et le Mode Pro. Les 12 actions rapides locales restent 100 % gratuites.'
          ),
          suggestions: ['recovery-check', 'quick-15']
        });
      }, 220);
    } else if (useCloud && typeof window.SPARK_AI.askAsync === 'function') {
      window.SPARK_AI.askAsync(text, sparkAICtx(), presetId, histSnapshot).then(finish);
    } else {
      saiTimer = setTimeout(() => {
        finish(Object.assign({ source: 'local' }, window.SPARK_AI.ask(text, sparkAICtx(), presetId)));
      }, 320);
    }
  }

  function snapshotForSpark() {
    return {
      plan: clone(S.plan || {}),
      workouts: clone(S.workouts || []),
      program: S.program ? clone(S.program) : null,
      place: S.place,
      reminderTime: S.settings.reminderTime || '',
      water: clone(S.water || {}),
      quests: clone(S.quests || {}),
      xp: S.xp || 0,
      freezes: S.freezes || 0
    };
  }

  function applySparkAction(msg) {
    const act = msg.action;
    if (!act) return false;
    const p = act.params || {};
    saiSnapshots[msg.id] = snapshotForSpark();

    if (act.isLaunch) {
      act.status = 'awaiting_confirm';
      save();
      return true;
    }

    if (act.type === 'adapt-today') {
      if (p.workoutId) S.plan[todayDow()] = p.workoutId;
    } else if (act.type === 'quick-15' || act.type === 'build-abs') {
      const w = {
        id: 'sai-' + uid(),
        name: p.name || 'Spark Workout',
        place: p.place === 'gym' ? 'gym' : 'home',
        rounds: clamp(parseInt(p.rounds, 10) || 1, 1, 6),
        items: clone(p.items || [])
      };
      S.workouts.unshift(w);
      S.plan[todayDow()] = w.id;
      act._createdWorkoutId = w.id;
    } else if (act.type === 'build-plan') {
      if (p.schedule && typeof p.schedule === 'object') S.plan = clone(p.schedule);
    } else if (act.type === 'activate-program') {
      if (window.PROGRAMS && p.programId) {
        const pg = window.PROGRAMS.get(p.programId, S.customPrograms);
        if (pg) {
          S.program = { id: pg.id, startedAt: dk(), completed: 0 };
          S.plan = clone(pg.schedule);
          if (pg.place === 'home' || pg.place === 'gym') S.place = pg.place;
        }
      }
    } else if (act.type === 'rest-day') {
      const d = typeof p.day === 'number' ? p.day : todayDow();
      S.plan[d] = 'rest';
    } else if (act.type === 'set-reminder') {
      S.settings.reminderTime = p.time || '18:30';
      checkReminder();
    } else if (act.type === 'log-water') {
      const day = dk();
      const add = clamp(parseInt(p.glasses, 10) || 2, 1, 8);
      S.water[day] = Math.min(20, (S.water[day] || 0) + add);
      const wg = effectiveWaterGoal().glasses;
      if (S.water[day] >= wg) completeQuest('water');
    }

    act.status = 'awaiting_confirm';
    save();
    render(true);
    return true;
  }

  function revertSparkAction(msg) {
    const act = msg.action;
    if (!act) return;
    if (act.isLaunch) {
      act.status = 'cancelled';
      delete saiSnapshots[msg.id];
      save();
      if (window.SFX) window.SFX.tap();
      toast(L('Launch cancelled', 'Lancement annulé'));
      renderSparkAI(false);
      return;
    }
    const snap = saiSnapshots[msg.id];
    if (snap) {
      S.plan = snap.plan;
      S.workouts = snap.workouts;
      S.program = snap.program;
      S.place = snap.place;
      S.settings.reminderTime = snap.reminderTime;
      S.water = snap.water;
      S.quests = snap.quests;
      S.xp = snap.xp;
      S.freezes = snap.freezes;
      delete saiSnapshots[msg.id];
    }
    act.status = 'reverted';
    save();
    render(true);
    if (window.SFX) window.SFX.tap();
    toast(L('Previous state restored ↺', 'État précédent restauré ↺'));
    renderSparkAI(false);
  }

  /* ================= onboarding (V5.2 3-step wizard) ================= */
  let onbStep = 1;
  let onbDraft = { name: '', weight: '', goalWeight: '', weeklyGoal: 4, goalType: 'fit', level: 'beginner', place: 'home', equipment: 'bodyweight' };

  function recommendProgram(place, goalType, level) {
    if (!window.PROGRAMS || !Array.isArray(window.PROGRAMS.LIST)) return null;
    const find = (id) => window.PROGRAMS.LIST.find((p) => p.id === id) || null;
    if (place === 'gym') {
      if (goalType === 'cut') return find('hybrid-cut-4w');
      if (goalType === 'muscle' && level === 'advanced') return find('upper-lower-6w');
      if (goalType === 'muscle' || goalType === 'strength') return find('muscle-6w');
      return find('cardio-engine-4w') || find('muscle-6w');
    }
    if (goalType === 'cut' && level !== 'beginner') return find('burn-4w');
    if (goalType === 'muscle' || goalType === 'strength') return find('home-muscle-6w') || find('fit-4w');
    return find('fit-4w');
  }

  function saveOnbStepInputs() {
    const nEl = $('#onb-name');
    const wEl = $('#onb-w');
    const gEl = $('#onb-g');
    const fEl = $('#onb-f');
    if (nEl) onbDraft.name = nEl.value.trim();
    if (wEl) onbDraft.weight = wEl.value;
    if (gEl) onbDraft.goalWeight = gEl.value;
    if (fEl) onbDraft.weeklyGoal = clamp(parseInt(fEl.value, 10) || 4, 1, 14);
  }

  function renderOnboarding() {
    const wu = U ? U.wUnit() : 'kg';
    const phW = U && U.isImp() ? '165' : '75';
    const phG = U && U.isImp() ? '155' : '70';
    const dots = '<div class="onb-dots" aria-label="Étape ' + onbStep + '/3">' +
      [1, 2, 3].map((i) => '<i class="' + (i === onbStep ? 'on' : (i < onbStep ? 'done' : '')) + '"></i>').join('') +
      '<span>' + onbStep + ' / 3</span></div>';

    let body = '';
    if (onbStep === 1) {
      body = '<div class="onb-hero"><div class="onb-fig">' + slot('jack') + '</div>' +
        '<p class="eyebrow">My Health Sport</p>' +
        '<h1>' + L('Train smarter.<br><em>Stay consistent.</em>', 'Entraînez-vous mieux.<br><em>Restez constant.</em>') + '</h1>' +
        '<p>' + L('A personalized plan built around your body, goals & schedule.', 'Un plan personnalisé selon votre profil, vos objectifs et votre rythme.') + '</p>' +
        langSeg() + '</div>' +
        dots +
        '<div class="card settings-card pad" style="margin-top:12px">' +
          '<div class="field"><span>' + L('Units', 'Unités') + '</span>' + unitsSeg('onbUnits') + '</div>' +
          '<label class="field"><span>' + L('Your name', 'Votre prénom') + '</span><input class="input" id="onb-name" maxlength="40" placeholder="' + L('e.g. Alex', 'ex. Alex') + '" value="' + esc(onbDraft.name) + '"></label>' +
          '<div class="field"><span>' + L('Where do you train?', 'Où vous entraînez-vous ?') + '</span>' + placeSwitch(onbDraft.place, 'onbPlace').replace('class="seg ', 'class="seg small ') + '</div>' +
          '<div class="field" style="margin:0"><span>' + L('Equipment', 'Matériel') + '</span><div class="seg3" id="onb-equip-seg">' +
            '<button type="button" class="' + (onbDraft.equipment === 'bodyweight' ? 'on' : '') + '" data-action="onbEquip" data-v="bodyweight">' + L('Bodyweight', 'Sans mat.') + '</button>' +
            '<button type="button" class="' + (onbDraft.equipment === 'dumbbells' ? 'on' : '') + '" data-action="onbEquip" data-v="dumbbells">' + L('Dumbbells', 'Haltères') + '</button>' +
            '<button type="button" class="' + (onbDraft.equipment === 'gym' ? 'on' : '') + '" data-action="onbEquip" data-v="gym">' + L('Full gym', 'Salle') + '</button>' +
          '</div></div>' +
        '</div>' +
        '<button type="button" class="btn btn-accent btn-lg wide" style="margin-top:14px" data-action="onbNext">' + L('Continue ', 'Continuer ') + I.next + '</button>';
    } else if (onbStep === 2) {
      const goals = [
        { id: 'cut', ic: 'flameDt', label: L('Lose fat', 'Sèche') },
        { id: 'muscle', ic: 'muscle', label: L('Build muscle', 'Muscle') },
        { id: 'strength', ic: 'barbell', label: L('Strength', 'Force') },
        { id: 'fit', ic: 'boltDt', label: L('Fitness', 'Forme') }
      ];
      const levels = [
        { id: 'beginner', label: L('Beginner', 'Débutant') },
        { id: 'intermediate', label: L('Intermediate', 'Intermédiaire') },
        { id: 'advanced', label: L('Advanced', 'Avancé') }
      ];
      body = '<div class="onb-step-head">' +
        '<p class="eyebrow">' + L('Personalization', 'Personnalisation') + '</p>' +
        '<h1 class="onb-title">' + L('Tell us your <em>goal</em>', 'Précisez votre <em>objectif</em>') + '</h1>' +
        dots + '</div>' +
        '<div class="card settings-card pad" style="margin-top:12px">' +
          '<div class="field"><span>' + L('Primary goal', 'Objectif principal') + '</span><div class="me-goal-grid">' +
            goals.map((g) => '<button type="button" class="me-goal-btn' + (onbDraft.goalType === g.id ? ' on' : '') + '" data-action="onbGoal" data-v="' + g.id + '">' + I[g.ic] + '<span>' + g.label + '</span></button>').join('') +
          '</div></div>' +
          '<div class="field"><span>' + L('Fitness level', 'Niveau sportif') + '</span><div class="seg3">' +
            levels.map((lv) => '<button type="button" class="' + (onbDraft.level === lv.id ? 'on' : '') + '" data-action="onbLevel" data-v="' + lv.id + '">' + lv.label + '</button>').join('') +
          '</div></div>' +
          '<div class="row2">' +
            '<label class="field"><span id="onb-w-lbl">' + L('Weight', 'Poids') + ' (' + wu + ')</span><input class="input" id="onb-w" type="number" step="0.1" inputmode="decimal" placeholder="' + phW + '" value="' + esc(onbDraft.weight) + '"></label>' +
            '<label class="field"><span id="onb-g-lbl">' + L('Goal', 'Objectif') + ' (' + wu + ')</span><input class="input" id="onb-g" type="number" step="0.1" inputmode="decimal" placeholder="' + phG + '" value="' + esc(onbDraft.goalWeight) + '"></label>' +
          '</div>' +
          '<label class="field" style="margin:0"><span>' + L('Workouts per week', 'Séances par semaine') + '</span><input class="input" id="onb-f" type="number" min="1" max="14" inputmode="numeric" value="' + esc(String(onbDraft.weeklyGoal || 4)) + '"></label>' +
        '</div>' +
        '<div class="row2" style="margin-top:14px">' +
          '<button type="button" class="btn btn-soft btn-lg" data-action="onbBack">' + L('Back', 'Retour') + '</button>' +
          '<button type="button" class="btn btn-accent btn-lg" data-action="onbNext">' + L('See my plan ', 'Voir mon plan ') + I.next + '</button>' +
        '</div>';
    } else {
      const pg = recommendProgram(onbDraft.place, onbDraft.goalType, onbDraft.level);
      const rawW = parseFloat(onbDraft.weight) || (U && U.isImp() ? 165 : 75);
      const kgEst = clamp(U ? U.fromWeight(rawW) : rawW, 30, 250);
      const wr = SCI ? SCI.waterRec(kgEst, 0) : { totalL: 2.5, glasses: 10 };
      const recRest = recommendedRest(onbDraft.goalType);
      const pgName = pg ? (LANG === 'fr' ? pg.name.fr : pg.name.en) : '';
      const pgDesc = pg ? (LANG === 'fr' ? pg.desc.fr : pg.desc.en) : '';
      const pgLvl = pg ? (LANG === 'fr' ? pg.level.fr : pg.level.en) : '';
      const placeLbl = onbDraft.place === 'gym' ? L('Gym', 'Salle') : L('Home', 'Maison');

      body = '<div class="onb-step-head">' +
        '<div class="onb-spark">' + mascotSVG('proud') + '</div>' +
        '<p class="eyebrow">' + L('Ready to roll', 'Prêt à démarrer') + '</p>' +
        '<h1 class="onb-title">' + (onbDraft.name ? esc(onbDraft.name) + ', ' : '') + L('your plan is <em>ready</em>', 'votre plan est <em>prêt</em>') + '</h1>' +
        dots + '</div>' +
        (pg ? '<div class="card onb-plan-card">' +
          '<span class="onb-plan-badge">' + I.sparkles + L('Recommended for you', 'Recommandé pour vous') + '</span>' +
          '<h2 class="onb-plan-title">' + esc(pgName) + '</h2>' +
          '<p class="muted small" style="margin:4px 0 10px">' + esc(pgDesc) + '</p>' +
          '<div class="meta"><span>' + I.calendar + pg.weeks + ' ' + L('weeks', 'sem.') + '</span><span>' + I.target + esc(pgLvl) + '</span><span>' + I.boltDt + esc(placeLbl) + '</span></div>' +
        '</div>' : '') +
        '<div class="onb-kpis">' +
          '<div><span>' + ic('droplet', 'ic-water') + L('Water', 'Eau auto') + '</span><b>' + (U ? U.fmtVol(wr.totalL) : wr.totalL + ' L') + '</b><small>' + wr.glasses + ' ' + L('glasses/d', 'verres/j') + '</small></div>' +
          '<div><span>' + I.clock + L('Rest', 'Repos') + '</span><b>' + recRest + ' s</b><small>' + L('calibrated', 'calibré') + '</small></div>' +
          '<div><span>' + I.flameDt + L('Goal', 'Rythme') + '</span><b>' + onbDraft.weeklyGoal + '×</b><small>' + L('per week', 'par sem.') + '</small></div>' +
        '</div>' +
        '<button type="button" class="btn btn-accent btn-lg wide" style="margin-top:14px" data-action="finishOnb" data-activate="1">' + I.sparkles + (pg ? L('Activate plan & start', 'Activer mon plan & commencer') : L('Get started', 'Commencer')) + '</button>' +
        '<div class="row2" style="margin-top:8px">' +
          '<button type="button" class="btn btn-soft" data-action="onbBack">' + L('Back', 'Retour') + '</button>' +
          '<button type="button" class="btn btn-soft" data-action="finishOnb" data-activate="0">' + L('Explore freely', 'Explorer librement') + '</button>' +
        '</div>' +
        '<button type="button" class="btn btn-soft wide" style="margin-top:8px" data-action="openAuthSheet">' + I.shield + L('Optional: create an account for Cloud backup', 'Optionnel : créer un compte pour le Cloud') + '</button>';
    }

    openLayer('onb', '<div class="layer-inner">' + body + '</div>');
  }

  function openOnboarding() {
    onbStep = 1;
    onbDraft = {
      name: S.profile.name || '',
      weight: '',
      goalWeight: '',
      weeklyGoal: S.profile.weeklyGoal || 4,
      goalType: S.profile.goalType || 'fit',
      level: S.profile.level || 'beginner',
      place: S.place || 'home'
    };
    renderOnboarding();
  }

  /* ================= actions ================= */
  const A = {
    tab: (el) => { if (window.SFX) window.SFX.tap(); S.tab = el.dataset.tab; save(); render(); if (S.tab !== 'today') armExitGuard(); },
    place: (el) => { if (S.place === el.dataset.v) return; if (window.SFX) window.SFX.tap(); S.place = el.dataset.v; progPlaceFilter = null; chPlaceFilter = null; save(); render(true); },
    start: (el) => startWorkout(el.dataset.id),
    edit: (el) => openEditor(el.dataset.id),
    newWorkout: () => openEditor(null),
    exInfo: (el) => openExInfo(el.dataset.ex),
    closeInfo: () => closeLayer('info'),
    hearEx: (el) => { const e = EX[el.dataset.ex]; speak(e.name + '. ' + e.cues.join(' '), LANG, true); },
    libFilter: (el) => { if (window.SFX) window.SFX.tap(); libFilter = el.dataset.v; render(true); },

    // V2/V3.7: Spark 2.0, coach, water, measurements
    sayCoach: () => { const txt = currentSparkText || coachState().text; speak(txt, LANG, true); },
    pokeSpark: () => {
      if (!window.SPARK) return;
      initAudio();
      if (window.SFX) window.SFX.poke();
      const r = window.SPARK.poke(sparkCtx());
      currentSparkText = r.text;
      const btn = $('#spark-btn');
      if (btn) {
        btn.innerHTML = mascotSVG(r.mood);
        btn.className = 'mascot-wrap mood-' + r.mood;
        void btn.offsetWidth;
        btn.classList.add('is-pop');
      }
      const badge = $('#spark-badge');
      if (badge) {
        badge.className = 'coach-badge mood-' + r.mood;
        badge.textContent = window.SPARK.badgeOf(r.mood, LANG);
      }
      const msg = $('#spark-msg');
      if (msg) {
        msg.textContent = '“' + r.text + '”';
        msg.classList.remove('is-fresh');
        void msg.offsetWidth;
        msg.classList.add('is-fresh');
      }
    },
    quickWarmup: () => {
      const wu = S.workouts.find((x) => x.kind === 'warmup');
      if (wu) startWorkout(wu.id);
    },
    quickStretch: () => {
      const stW = S.workouts.find((x) => x.kind === 'stretch');
      if (stW) startWorkout(stW.id, { forceRaw: true });
    },
    openRecovery: () => {
      if (window.SFX) window.SFX.tap();
      S.tab = 'progress';
      progTab = 'body';
      save();
      render();
    },
    cycleSoreness: (el) => {
      if (window.SFX) window.SFX.tap();
      const z = el.dataset.zone;
      if (!z) return;
      S.soreness = S.soreness || {};
      const cur = S.soreness[z] ? S.soreness[z].lvl : 0;
      const order = [0, 2, -1];
      const next = order[(order.indexOf(cur) + 1) % order.length];
      if (next === 0) delete S.soreness[z];
      else S.soreness[z] = { lvl: next, ts: Date.now() };
      save();
      render(true);
    },
    startAdapt: (el) => {
      if (window.SFX) window.SFX.tap();
      if ($('.layer-adapt')) closeLayer('adapt');
      startWorkout(el.dataset.id, { adapted: true });
    },
    startRaw: (el) => {
      if (window.SFX) window.SFX.tap();
      if ($('.layer-adapt')) closeLayer('adapt');
      startWorkout(el.dataset.id, { forceRaw: true });
    },
    openChallenge: (el) => {
      if (window.SFX) window.SFX.tap();
      openChallenge(el.dataset.id);
    },
    chTier: (el) => {
      if (!CH || CH.done) return;
      if (window.SFX) window.SFX.tap();
      CH.target = parseInt(el.dataset.v, 10) || CH.target;
      renderChallenge();
    },
    chAdd: (el) => {
      if (!CH || CH.done) return;
      if (window.SFX) window.SFX.tap();
      const d = parseInt(el.dataset.d, 10) || 0;
      CH.val = clamp(CH.val + d, 0, Math.max(CH.target * 2, 500));
      if (CH.val >= CH.target && d > 0) {
        finishChallenge();
        return;
      }
      renderChallenge();
    },
    chRest: () => {
      if (!CH || CH.done) return;
      if (window.SFX) window.SFX.tap();
      if (CH.resting) { CH.resting = false; CH.restRem = 0; }
      else { CH.resting = true; CH.restRem = 30; }
      updateChallengeDynamic();
    },
    chToggleHold: () => {
      if (!CH || CH.done) return;
      if (window.SFX) window.SFX.tap();
      CH.running = !CH.running;
      renderChallenge();
    },
    chFinish: () => finishChallenge(),
    chToRecovery: () => {
      if (window.SFX) window.SFX.tap();
      S.tab = 'progress';
      progTab = 'body';
      save();
      closeChallenge();
    },
    chClose: () => closeChallenge(),
    openProTimer: (el) => {
      if (window.SFX) window.SFX.tap();
      openProTimer(el.dataset.mode);
    },
    ptMode: (el) => {
      if (!PT || !window.BONUS) return;
      if (window.SFX) window.SFX.tap();
      const tm = window.BONUS.getTimer(el.dataset.mode);
      PT.mode = tm.id;
      PT.cfg = Object.assign({}, tm.defaults, { focus: PT.cfg.focus });
      renderProTimerConfig();
    },
    ptFocus: (el) => {
      if (!PT) return;
      if (window.SFX) window.SFX.tap();
      PT.cfg.focus = el.dataset.v || 'full';
      renderProTimerConfig();
    },
    ptStart: () => startProTimer(),
    ptPause: () => {
      if (!PT || PT.done) return;
      if (window.SFX) window.SFX.tap();
      PT.paused = !PT.paused;
      updateProTimerUI();
    },
    ptNext: () => {
      if (!PT || PT.done) return;
      if (window.SFX) window.SFX.tap();
      advanceProTimer();
    },
    ptAddRound: () => {
      if (!PT || PT.done) return;
      if (window.SFX) window.SFX.success();
      PT.amrapRounds += 1;
      const c = $('#pt-amrap-cnt');
      if (c) c.textContent = PT.amrapRounds;
      updateProTimerUI();
    },
    ptFinish: () => finishProTimer(),
    ptClose: () => closeProTimer(),
    coachStyle: (el) => { if (window.SFX) window.SFX.tap(); S.settings.coachStyle = el.dataset.v; save(); render(true); toast('Spark updated ✨'); },
    voiceMode: (el) => {
      if (window.SFX) window.SFX.tap();
      const wantAI = el.dataset.v !== 'device';
      if (wantAI && !isProUser()) {
        openProSheet('voice');
        return;
      }
      S.settings.voiceMode = wantAI ? 'ai' : 'device';
      save();
      render(true);
      toast(S.settings.voiceMode === 'ai' ? L('Studio IA voice enabled ✨', 'Voix Studio IA activée ✨') : L('System offline voice enabled', 'Voix système hors-ligne activée'));
    },
    swapTodayPick: () => {
      if (window.SFX) window.SFX.tap();
      const rec = getRecovery();
      const ranked = suggestedRanked(rec);
      const curMeta = suggestedMeta(rec);
      if (curMeta.source === 'rest' && ranked.length > 0) {
        restOverride = true;
        smartPickIdx = 0;
        render(true);
        toast(L('Switched to a workout session', 'Basculé vers une séance active'));
        return;
      }
      if (ranked.length < 2) return;
      const excludeId = curMeta.workout ? curMeta.workout.id : '';
      smartPickIdx = (smartPickIdx + 1) % ranked.length;
      if (excludeId && ranked[smartPickIdx] && ranked[smartPickIdx].workout.id === excludeId) {
        smartPickIdx = (smartPickIdx + 1) % ranked.length;
      }
      render(true);
      toast(L('New workout suggestion', 'Nouvelle suggestion prête'));
    },
    water: (el) => {
      if (window.SFX) window.SFX.tap();
      const day = dk();
      const wg = effectiveWaterGoal().glasses;
      const next = clamp((S.water[day] || 0) + (+el.dataset.d), 0, 20);
      S.water[day] = next;
      if (next >= wg) completeQuest('water');
      save();
      render(true);
    },
    openMeas: () => openMeasurements(),
    closeMeas: () => closeLayer('meas'),
    saveMeas: () => {
      const val = (id) => {
        const raw = parseFloat($(id).value);
        if (!raw) return null;
        const cm = U ? U.fromLen(raw) : Math.round(raw * 10) / 10;
        return cm > 10 && cm < 250 ? Math.round(cm * 10) / 10 : null;
      };
      const entry = { date: dk(), waist: val('#m-waist'), chest: val('#m-chest'), arms: val('#m-arms'), thighs: val('#m-thighs') };
      if (!entry.waist && !entry.chest && !entry.arms && !entry.thighs) { toast('Enter at least one value'); return; }
      S.measurements = S.measurements.filter((m) => m.date !== entry.date);
      S.measurements.push(entry);
      completeQuest('track');
      const lv = addXP(15, false);
      save();
      closeLayer('meas');
      render(true);
      if (!lv) { if (window.SFX) window.SFX.success(); toast('Measurements saved! +15 XP ✓'); }
    },

    // editor
    closeEditor: () => closeLayer('editor'),
    edPlace: (el) => { if (window.SFX) window.SFX.tap(); syncEditorInputs(); E.place = el.dataset.v; renderEditor(); },
    edStep: (el) => { if (window.SFX) window.SFX.tap(); edStep(el); },
    toggleEdPro: () => {
      if (window.SFX) window.SFX.tap();
      syncEditorInputs();
      S.settings.proMode = !S.settings.proMode;
      save();
      renderEditor();
    },
    edSuperset: (el) => {
      syncEditorInputs();
      const it = E.items[+el.dataset.idx];
      if (it) it.superset = !it.superset;
      renderEditor();
    },
    edType: (el) => {
      syncEditorInputs();
      const it = E.items[+el.dataset.idx];
      it.type = it.type === 'time' ? 'reps' : 'time';
      it.value = it.type === 'time' ? 30 : 12;
      renderEditor();
    },
    edMove: (el) => {
      syncEditorInputs();
      const i = +el.dataset.idx, j = i + (+el.dataset.d);
      if (j < 0 || j >= E.items.length) return;
      const t = E.items[i]; E.items[i] = E.items[j]; E.items[j] = t;
      renderEditor();
    },
    edRemove: (el) => { syncEditorInputs(); E.items.splice(+el.dataset.idx, 1); renderEditor(); },
    openPicker: () => { syncEditorInputs(); openPicker(); },
    closePicker: () => closeLayer('picker'),
    pickFilter: (el) => { if (window.SFX) window.SFX.tap(); pickerFilter = el.dataset.v; renderPicker(); },
    pickEx: (el) => {
      const id = el.dataset.ex, e = EX[id];
      E.items.push({ ex: id, sets: 3, value: e.value, type: e.type, rest: S.settings.defaultRest, kg: e.kg || 0 });
      closeLayer('picker');
      renderEditor();
      setTimeout(() => { const l = $('.layer-editor'); if (l) l.scrollTo({ top: l.scrollHeight, behavior: 'smooth' }); }, 60);
      toast(e.name + ' added');
    },
    saveWorkout: () => saveWorkout(),
    dupWorkout: () => {
      syncEditorInputs();
      const w = clone(E); delete w.__isNew; w.id = uid(); w.name = (E.name || L('Workout', 'Séance')) + L(' (copy)', ' (copie)');
      S.workouts.push(w); save(); closeLayer('editor'); render(true); toast('Duplicated ✓');
    },
    confirmOk: () => {
      const cb = confirmCb; confirmCb = null;
      closeLayer('confirm');
      if (cb) cb();
    },
    confirmCancel: () => {
      confirmCb = null;
      closeLayer('confirm');
    },
    delWorkout: () => {
      uiConfirm(L('Delete "' + E.name + '"?', 'Supprimer « ' + E.name + ' » ?'), () => {
        S.workouts = S.workouts.filter((w) => w.id !== E.id); save(); closeLayer('editor'); render(true); toast('Deleted');
      }, { yes: L('Delete', 'Supprimer') });
    },

    // V3.8: Training mode, Programs & Custom exercises
    proMode: (el) => {
      if (window.SFX) window.SFX.tap();
      const wantPro = el.dataset.v === '1';
      if (wantPro && !isProUser()) {
        openProSheet('mode');
        return;
      }
      S.settings.proMode = wantPro;
      save(); render(true);
      toast(S.settings.proMode ? L('Pro Control enabled 🎛️', 'Mode Contrôle Pro activé 🎛️') : L('Guided mode enabled 🧭', 'Mode Guidé activé 🧭'));
    },
    closeProSheet: () => closeProSheet(),
    openAuthSheet: () => openAuthSheet(),
    closeAuthSheet: () => closeAuthSheet(),
    authTab: (el) => {
      if (window.SFX) window.SFX.tap();
      openAuthSheet(el.dataset.v === 'signin' ? 'signin' : 'signup');
    },
    authSubmit: () => {
      if (authBusy || !window.SPARK_AI) return;
      const email = ($('#auth-email') ? $('#auth-email').value : '').trim();
      const pass = $('#auth-pass') ? $('#auth-pass').value : '';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        openAuthSheet(authMode, L('Please enter a valid email address.', 'Saisissez une adresse e-mail valide.'));
        return;
      }
      if (!pass || pass.length < 6) {
        openAuthSheet(authMode, L('Password must be at least 6 characters.', 'Le mot de passe doit contenir au moins 6 caractères.'));
        return;
      }
      if (typeof syncSparkAICloud === 'function') syncSparkAICloud();
      authBusy = true;
      openAuthSheet(authMode);
      const fn = authMode === 'signup' ? window.SPARK_AI.signUpEmail : window.SPARK_AI.signInEmail;
      fn(email, pass, LANG).then((res) => {
        authBusy = false;
        if (!res || !res.ok) {
          openAuthSheet(authMode, (res && res.error) || L('Unable to connect right now.', 'Connexion impossible pour le moment.'));
          return;
        }
        if (res.needsConfirm) {
          openAuthSheet('signin', '', L('Check your inbox to confirm your email, then sign in.', 'Vérifiez vos e-mails pour confirmer votre compte, puis connectez-vous.'));
          return;
        }
        syncUserPlanFromCloud();
        closeAuthSheet();
        render(true);
        if (window.SFX) window.SFX.success();
        toast(L('Account connected ✓', 'Compte connecté ✓'));
      }).catch(() => {
        authBusy = false;
        openAuthSheet(authMode, L('Network error. Try again.', 'Erreur réseau. Réessayez.'));
      });
    },
    authSignOut: () => {
      if (!window.SPARK_AI || typeof window.SPARK_AI.signOutAccount !== 'function') return;
      window.SPARK_AI.signOutAccount().then(() => {
        if (S.planTier !== 'free') S.planTier = 'free';
        save();
        closeAuthSheet();
        render(true);
        toast(L('Signed out — local mode active', 'Déconnecté — mode local actif'));
      });
    },
    cloudBackupNow: () => {
      if (cloudSyncBusy) return;
      if (!window.SPARK_AI || typeof window.SPARK_AI.uploadBackupAsync !== 'function') {
        toast(L('Cloud backup unavailable right now.', 'Sauvegarde Cloud indisponible pour le moment.'));
        return;
      }
      cloudSyncBusy = true;
      render(true);
      if (document.querySelector('[data-layer="auth"]')) openAuthSheet();
      const payload = JSON.parse(JSON.stringify(S));
      window.SPARK_AI.uploadBackupAsync(payload, LANG).then((res) => {
        cloudSyncBusy = false;
        if (res && res.ok) {
          if (window.SFX) window.SFX.success();
          toast(L('Cloud backup complete ✓', 'Sauvegarde Cloud effectuée ✓'));
        } else {
          toast((res && res.error) ? res.error : L('Cloud backup failed.', 'Sauvegarde Cloud impossible.'));
        }
        render(true);
        if (document.querySelector('[data-layer="auth"]')) openAuthSheet();
      });
    },
    cloudRestoreNow: () => {
      if (cloudSyncBusy) return;
      if (!window.SPARK_AI || typeof window.SPARK_AI.fetchBackupAsync !== 'function') {
        toast(L('Cloud restore unavailable right now.', 'Restauration Cloud indisponible pour le moment.'));
        return;
      }
      cloudSyncBusy = true;
      render(true);
      if (document.querySelector('[data-layer="auth"]')) openAuthSheet();
      window.SPARK_AI.fetchBackupAsync(LANG).then((res) => {
        cloudSyncBusy = false;
        if (!res || !res.ok) {
          toast((res && res.error) ? res.error : L('No Cloud backup found.', 'Aucune sauvegarde Cloud trouvée.'));
          render(true);
          if (document.querySelector('[data-layer="auth"]')) openAuthSheet();
          return;
        }
        const data = res.payload;
        if (!data || typeof data !== 'object' || !Array.isArray(data.workouts) || !data.workouts.every((w) => w && typeof w === 'object' && Array.isArray(w.items))) {
          toast(L('Invalid Cloud backup format.', 'Format de sauvegarde Cloud invalide.'));
          render(true);
          if (document.querySelector('[data-layer="auth"]')) openAuthSheet();
          return;
        }
        const whenTxt = res.updatedAt ? (' (' + formatBackupTime(res.updatedAt) + ')') : '';
        uiConfirm(
          L('Restore your Cloud backup' + whenTxt + '? This replaces data on this device.', 'Restaurer votre sauvegarde Cloud' + whenTxt + ' ? Cela remplacera les données de cet appareil.'),
          () => {
            localStorage.setItem(KEY, JSON.stringify(data));
            S = load();
            syncCustomExercises();
            save();
            closeAuthSheet();
            render(true);
            if (window.SFX) window.SFX.success();
            toast(L('Cloud backup restored ✓', 'Sauvegarde Cloud restaurée ✓'));
          }
        );
        render(true);
        if (document.querySelector('[data-layer="auth"]')) openAuthSheet();
      });
    },
    proComingSoon: () => {
      if (window.SFX) window.SFX.tap();
      toast(L('Google Play Billing coming soon at launch ✨', 'Paiement Google Play activé à la sortie ✨'));
    },
    setFigStyle: (el) => {
      const next = el.dataset.v === 'classic' ? 'classic' : 'anatomy';
      if (S.settings.figStyle === next) return;
      if (window.SFX) window.SFX.tap();
      S.settings.figStyle = next;
      if (window.FIG && window.FIG.setStyle) window.FIG.setStyle(next);
      save(); render(true);
      toast(next === 'anatomy' ? L('Anatomical Pro visuals 🧬', 'Visuels Anatomie Pro 🧬') : L('Minimal visuals 🏃', 'Visuels Épuré 🏃'));
    },
    toggleFigStyle: (el) => {
      const next = S.settings.figStyle === 'classic' ? 'anatomy' : 'classic';
      if (window.SFX) window.SFX.tap();
      S.settings.figStyle = next;
      if (window.FIG && window.FIG.setStyle) window.FIG.setStyle(next);
      save(); render(true);
      if (el.dataset.ex && $('.layer-info')) openExInfo(el.dataset.ex);
      toast(next === 'anatomy' ? L('Anatomical Pro visuals 🧬', 'Visuels Anatomie Pro 🧬') : L('Minimal visuals 🏃', 'Visuels Épuré 🏃'));
    },
    openProgramsPage: () => { if (window.SFX) window.SFX.tap(); openProgramsPage(); },
    closeProgPage: () => closeLayer('progpage'),
    openChallengesPage: () => { if (window.SFX) window.SFX.tap(); openChallengesPage(); },
    closeChPage: () => closeLayer('chpage'),
    openTimersPage: () => { if (window.SFX) window.SFX.tap(); openTimersPage(); },
    closePtPage: () => closeLayer('ptpage'),
    sciInfo: (el) => { if (window.SFX) window.SFX.tap(); openSciInfo(el.dataset.k); },
    closeSciInfo: () => closeLayer('sciinfo'),
    setSex: (el) => {
      if (window.SFX) window.SFX.tap();
      S.profile.sex = el.dataset.v === 'male' || el.dataset.v === 'female' ? el.dataset.v : 'unspecified';
      save(); render(true);
    },
    applyWaterRec: (el) => {
      if (window.SFX) window.SFX.tap();
      S.profile.waterGoalAuto = true;
      S.profile.waterGoal = clamp(parseInt(el.dataset.v, 10) || effectiveWaterGoal().recGlasses, 4, 20);
      save(); render(true);
      toast(L('Auto hydration goal enabled ✓', 'Objectif hydratation auto activé ✓'));
    },
    applyRestRec: () => {
      if (window.SFX) window.SFX.tap();
      S.settings.restAuto = true;
      S.settings.defaultRest = recommendedRest(S.profile.goalType || 'fit');
      save(); render(true);
      toast(L('Auto rest set to ' + S.settings.defaultRest + 's ✓', 'Repos auto réglé à ' + S.settings.defaultRest + ' s ✓'));
    },
    openMachinesPage: () => { if (window.SFX) window.SFX.tap(); openMachinesPage(); },
    closeMachPage: () => closeLayer('machpage'),
    openMachine: (el) => { if (window.SFX) window.SFX.tap(); openMachineSession(el.dataset.id); },
    closeMachine: () => closeMachine(false),
    mcTab: (el) => {
      if (!MC || MC.tab === el.dataset.v) return;
      if (window.SFX) window.SFX.tap();
      if (el.dataset.v === 'log' && MC.running && !MC.paused) {
        MC.paused = true; clearInterval(mcTimer); releaseWake();
      }
      MC.tab = el.dataset.v;
      renderMachineSession();
    },
    mcToggleStyle: () => {
      if (!MC) return;
      if (window.SFX) window.SFX.tap();
      const next = S.settings.figStyle === 'classic' ? 'anatomy' : 'classic';
      S.settings.figStyle = next;
      if (window.FIG && window.FIG.setStyle) window.FIG.setStyle(next);
      save();
      const m = SCI.getMachine(MC.id);
      const res = SCI.calcMachine(m.id, MC.params, machineCurWeight());
      const box = $('#mc-fig-box');
      if (box && window.FIG) {
        box.innerHTML = '';
        const svg = window.FIG.create(m.anim, { group: 'cardio', speed: res.animSpeed });
        if (MC.tab === 'live' && MC.paused) window.FIG.setFrozen(svg, true);
        box.appendChild(svg);
      }
      const btn = $('#mc-style-btn');
      if (btn) btn.innerHTML = next === 'classic' ? (I.runner + L('Minimal', 'Épuré')) : (I.dna + L('Anatomy', 'Anatomie'));
    },
    mcPreset: (el) => {
      if (!MC || !SCI) return;
      const m = SCI.getMachine(MC.id);
      const pr = m.presets.find((x) => x.id === el.dataset.id);
      if (!pr) return;
      if (window.SFX) window.SFX.tap();
      MC.params = Object.assign({}, MC.params, pr.params);
      updateMachineDynamic();
    },
    mcStep: (el) => {
      if (!MC || !SCI) return;
      if (window.SFX) window.SFX.tap();
      const k = el.dataset.k;
      const d = parseFloat(el.dataset.d) || 0;
      const p = MC.params;
      if (k === 'speedKmh') p.speedKmh = clamp(Math.round((p.speedKmh + d * 0.5) * 10) / 10, 1.5, 22);
      else if (k === 'inclinePct') p.inclinePct = clamp(Math.round((p.inclinePct + d * 0.5) * 10) / 10, 0, 20);
      else if (k === 'watts') {
        p.watts = clamp(Math.round(p.watts + d * 10), MC.id === 'rower' ? 25 : 20, 450);
        if (MC.id === 'bike') p.level = SCI.bikeWattsToLevel(p.watts);
      } else if (k === 'level') {
        p.level = clamp(Math.round(p.level + d), 1, 20);
        p.watts = SCI.bikeLevelToWatts(p.level);
      } else if (k === 'resistance') p.resistance = clamp(Math.round(p.resistance + d), 1, 20);
      else if (k === 'cadence') p.cadence = clamp(Math.round(p.cadence + d * 2), 30, 100);
      else if (k === 'stepsPerMin') p.stepsPerMin = clamp(Math.round(p.stepsPerMin + d * 5), 20, 140);
      else if (k === 'minutes') p.minutes = clamp(Math.round(p.minutes + d * 5), 5, 120);
      updateMachineDynamic();
    },
    mcToggle: () => {
      if (!MC || MC.done) return;
      if (window.SFX) window.SFX.tap();
      initAudio();
      if (!MC.running || MC.paused) {
        MC.running = true;
        MC.paused = false;
        acquireWake();
        clearInterval(mcTimer);
        mcTimer = setInterval(() => {
          if (!MC || MC.done || MC.paused) return;
          MC.elapsed += 1;
          const m = SCI.getMachine(MC.id);
          const res = SCI.calcMachine(m.id, MC.params, machineCurWeight());
          MC.grossKcal += res.grossPerMin / 60;
          MC.netKcal += res.netPerMin / 60;
          if (MC.id === 'treadmill') MC.distKm += MC.params.speedKmh / 3600;
          else if (MC.id === 'rower') MC.distKm += Math.cbrt(Math.max(25, MC.params.watts) / 2.80) / 1000;
          else if (MC.id === 'stair') MC.floors += (MC.params.stepsPerMin / 60) / 16;
          updateMachineDynamic();
        }, 1000);
      } else {
        MC.paused = true;
        clearInterval(mcTimer);
        releaseWake();
      }
      const btn = $('#mc-toggle-btn');
      if (btn) btn.innerHTML = MC.running && !MC.paused ? (I.pause + L('Pause', 'Pause')) : (I.play + L('Resume', 'Reprendre'));
      const svg = $('#mc-fig-box svg');
      if (svg && window.FIG) window.FIG.setFrozen(svg, MC.paused);
    },
    mcFinish: () => finishMachineSession(false),
    mcLogSave: () => finishMachineSession(true),
    progFilter: (el) => { if (window.SFX) window.SFX.tap(); progPlaceFilter = el.dataset.v; openProgramsPage(); },
    chFilter: (el) => { if (window.SFX) window.SFX.tap(); chPlaceFilter = el.dataset.v; openChallengesPage(); },
    badgeCat: (el) => { if (window.SFX) window.SFX.tap(); badgeCat = el.dataset.v || 'all'; render(true); },
    libEquip: (el) => { if (window.SFX) window.SFX.tap(); libEquip = el.dataset.v || 'all'; render(true); },
    openPrivacy: () => { if (window.SFX) window.SFX.tap(); openPrivacy(); },
    openSparkAI: (el) => {
      if (el && el.id === 'spark-ai-fab' && saiFabSuppressClick) return;
      openSparkAI();
    },
    resetSparkFab: () => {
      if (window.SFX) window.SFX.tap();
      S.settings.sparkFab = true;
      S.settings.sparkFabPos = null;
      save();
      syncSparkFab();
      render(true);
      toast(L('Button position reset', 'Position réinitialisée'));
    },
    closeSparkAI: () => {
      if (saiRec && typeof saiRec.stop === 'function') { try { saiRec.stop(); } catch (e) { /* ignore */ } }
      saiRec = null; saiListening = false; saiOpen = false;
      closeLayer('sparkai');
    },
    saiToggleActions: () => {
      if (window.SFX) window.SFX.tap();
      saiDrawerOpen = !saiDrawerOpen;
      const inp = $('#sai-input');
      if (inp) saiQuery = inp.value || '';
      renderSparkAI(true);
    },
    saiCat: (el) => {
      if (window.SFX) window.SFX.tap();
      saiCat = el.dataset.v || 'all';
      const inp = $('#sai-input');
      if (inp) saiQuery = inp.value || '';
      renderSparkAI(true);
    },
    saiPickPreset: (el) => {
      const id = el.dataset.id;
      const customPrompt = el.dataset.prompt;
      const ctx = sparkAICtx();
      const pr = window.SPARK_AI ? window.SPARK_AI.localizedPresets('all', ctx).find((p) => p.id === id) : null;
      const txt = customPrompt || (pr ? pr.prompt : '');
      if (txt) sendSparkMessage(txt, id);
    },
    saiSend: () => {
      const inp = $('#sai-input');
      const txt = inp ? inp.value : saiQuery;
      if (!String(txt || '').trim()) return;
      sendSparkMessage(txt);
    },
    saiAuth: (el) => {
      const msg = S.sparkChat.find((m) => m.id === el.dataset.id);
      if (!msg || !msg.action || msg.action.status !== 'pending') return;
      if (window.SFX) window.SFX.tap();
      applySparkAction(msg);
      renderSparkAI(false);
    },
    saiCancelAct: (el) => {
      const msg = S.sparkChat.find((m) => m.id === el.dataset.id);
      if (!msg || !msg.action || msg.action.status !== 'pending') return;
      msg.action.status = 'cancelled';
      save();
      if (window.SFX) window.SFX.tap();
      renderSparkAI(false);
    },
    saiConfirmAct: (el) => {
      const msg = S.sparkChat.find((m) => m.id === el.dataset.id);
      if (!msg || !msg.action || msg.action.status !== 'awaiting_confirm') return;
      const act = msg.action;
      act.status = 'confirmed';
      delete saiSnapshots[msg.id];
      save();
      if (window.SFX) window.SFX.success();
      if (act.isLaunch) {
        saiOpen = false;
        closeLayer('sparkai');
        setTimeout(() => {
          if (act.params && act.params.machineId) openMachineSession(act.params.machineId);
          else if (act.params && act.params.workoutId) startWorkout(act.params.workoutId);
        }, 120);
        return;
      }
      toast(L('Change confirmed & saved ✓', 'Changement confirmé & enregistré ✓'));
      render(true);
      renderSparkAI(false);
    },
    saiRevertAct: (el) => {
      const msg = S.sparkChat.find((m) => m.id === el.dataset.id);
      if (!msg || !msg.action || msg.action.status !== 'awaiting_confirm') return;
      revertSparkAction(msg);
    },
    saiClearChat: () => {
      uiConfirm(L('Clear Spark IA chat history?', 'Effacer l’historique du chat Spark IA ?'), () => {
        S.sparkChat = [];
        saiSnapshots = {};
        saiTyping = false;
        saiQuery = '';
        save();
        renderSparkAI(false);
      }, { yes: L('Clear', 'Vider') });
    },
    saiOpenMemory: () => {
      if (window.SFX) window.SFX.tap();
      openSparkMemorySheet();
    },
    closeSaiMemory: () => closeLayer('saiMem'),
    saiAddMemory: () => {
      const inp = $('#sai-mem-input');
      const txt = inp ? inp.value.trim().slice(0, 110) : '';
      if (txt.length < 3) {
        toast(L('Write a short note first (3+ chars).', 'Écrivez une courte note (3 car. min.).'));
        return;
      }
      if (!Array.isArray(S.sparkMemory)) S.sparkMemory = [];
      const norm = txt.toLowerCase();
      if (!S.sparkMemory.some((m) => m && String(m.text || '').toLowerCase() === norm)) {
        S.sparkMemory.push({ id: 'mem-' + uid(), kind: 'note', text: txt, ts: Date.now() });
        if (S.sparkMemory.length > 24) S.sparkMemory = S.sparkMemory.slice(-24);
        save();
      }
      if (window.SFX) window.SFX.success();
      openSparkMemorySheet();
      if (saiOpen) renderSparkAI(false);
    },
    saiDelMemory: (el) => {
      const id = el.dataset.id;
      S.sparkMemory = (Array.isArray(S.sparkMemory) ? S.sparkMemory : []).filter((m) => m && m.id !== id);
      save();
      openSparkMemorySheet();
      if (saiOpen) renderSparkAI(false);
    },
    saiClearMemory: () => {
      uiConfirm(L('Clear all Spark memory notes?', 'Effacer toutes les notes mémorisées par Spark ?'), () => {
        S.sparkMemory = [];
        save();
        openSparkMemorySheet();
        if (saiOpen) renderSparkAI(false);
      }, { yes: L('Clear', 'Vider') });
    },
    saiSpeakMsg: (el) => {
      const msg = S.sparkChat.find((m) => m.id === el.dataset.id);
      if (!msg || !msg.text) return;
      const clean = String(msg.text).replace(/\*\*/g, '').replace(/[📊🔬•]/g, ' ');
      initAudio();
      speak(clean, LANG, true);
    },
    saiMic: () => {
      if (saiListening && saiRec) {
        try { saiRec.stop(); } catch (e) { /* ignore */ }
        saiRec = null;
        saiListening = false;
        renderSparkAI(true);
        return;
      }
      if (!window.NATIVE || !window.NATIVE.hasSTT()) {
        toast(L('Voice input unavailable here — use your keyboard mic.', 'Dictée indisponible ici — utilisez le micro de votre clavier.'));
        return;
      }
      if (window.SFX) window.SFX.tap();
      saiListening = true;
      renderSparkAI(true);
      saiRec = window.NATIVE.listen(
        LANG,
        (txt) => {
          saiQuery = txt || '';
          const inp = $('#sai-input');
          if (inp) inp.value = saiQuery;
          renderSparkSuggestions(saiQuery);
        },
        (finalTxt, hadErr) => {
          saiListening = false;
          saiRec = null;
          if (finalTxt) {
            saiQuery = finalTxt;
            const inp = $('#sai-input');
            if (inp) inp.value = saiQuery;
          }
          if (hadErr && !finalTxt) {
            toast(L('Could not capture voice — check mic permission.', 'Micro inaccessible — vérifie l’autorisation.'));
          }
          if (saiOpen) renderSparkAI(true);
        }
      );
    },
    saiTestCloud: () => {
      const urlInp = $('[data-bind="settings.sparkAiUrl"]');
      const keyInp = $('[data-bind="settings.sparkAiKey"]');
      if (urlInp) {
        const uVal = String(urlInp.value || '').trim();
        S.settings.sparkAiUrl = uVal;
        urlInp.value = uVal;
      }
      if (keyInp) {
        const kVal = String(keyInp.value || '').trim();
        S.settings.sparkAiKey = kVal;
        keyInp.value = kVal;
      }
      save();
      syncSparkAICloud();
      const stEl = $('#sai-cloud-status');
      if (!window.SPARK_AI || !window.SPARK_AI.isCloudReady()) {
        const msg = L('Enter a valid https:// Edge Function URL first.', 'Entre d’abord une URL https:// valide.');
        if (stEl) { stEl.style.color = '#fbbf24'; stEl.textContent = msg; }
        toast(msg);
        return;
      }
      if (stEl) { stEl.style.color = 'var(--muted)'; stEl.textContent = L('Testing Spark IA Cloud…', 'Test de Spark IA Cloud…'); }
      window.SPARK_AI.askAsync(L('Say hello in one short sentence.', 'Dis bonjour en une courte phrase.'), sparkAICtx(), null, []).then((res) => {
        if (res && res.source === 'cloud') {
          if (window.SFX) window.SFX.success();
          const ok = L('Spark IA Cloud connected ✓', 'Spark IA Cloud connecté ✓');
          if (stEl) { stEl.style.color = '#34d399'; stEl.textContent = ok; }
          toast(ok);
        } else {
          const err = (res && res.cloudError) ? res.cloudError : L('Could not reach Cloud endpoint.', 'Impossible de joindre le Cloud.');
          if (stEl) { stEl.style.color = '#f87171'; stEl.textContent = err; }
          toast(err);
        }
      });
    },
    closePrivacy: () => closeLayer('privacy'),
    shareHist: (el) => {
      const h = S.history.find((x) => x.id === el.dataset.id);
      if (h) { if (window.SFX) window.SFX.tap(); openShareCard(h); }
    },
    closeShare: () => closeLayer('share'),
    shareDownload: () => {
      if (!lastShareDataUrl) return;
      const fname = 'my-health-sport-' + dk() + '.png';
      if (window.NATIVE && typeof window.NATIVE.hasShare === 'function' && window.NATIVE.hasShare()) {
        const b64 = lastShareDataUrl.replace(/^data:image\/png;base64,/, '');
        window.NATIVE.shareFile(fname, b64, true, lastShareTitle).then((ok) => {
          toast(ok ? L('Share menu opened ✓', 'Menu de partage ouvert ✓') : L('Could not save image', 'Impossible d’enregistrer l’image'));
        });
        return;
      }
      const a = document.createElement('a');
      a.href = lastShareDataUrl;
      a.download = fname;
      a.click();
      toast(L('Image saved ✓', 'Image enregistrée ✓'));
    },
    shareNative: async () => {
      if (window.NATIVE && typeof window.NATIVE.hasShare === 'function' && window.NATIVE.hasShare() && lastShareDataUrl) {
        const fname = 'my-health-sport-' + dk() + '.png';
        const b64 = lastShareDataUrl.replace(/^data:image\/png;base64,/, '');
        await window.NATIVE.shareFile(fname, b64, true, lastShareTitle);
        return;
      }
      const cv = $('#share-canvas');
      if (!cv || !navigator.share) return;
      try {
        const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
        const file = new File([blob], 'my-health-sport-' + dk() + '.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: lastShareTitle, text: 'My Health Sport — ' + lastShareTitle, files: [file] });
        } else {
          A.shareDownload();
        }
      } catch (e) { /* user canceled */ }
    },
    openCustomProg: () => { if (window.SFX) window.SFX.tap(); openCustomProg(); },
    closeCustomProg: () => closeLayer('customprog'),
    saveCustomProg: () => {
      const name = ($('#cp-name') ? $('#cp-name').value : '').trim();
      if (!name) { toast(L('Enter a program name', 'Entre un nom de programme')); return; }
      const weeks = clamp(parseInt($('#cp-weeks') ? $('#cp-weeks').value : '4', 10) || 4, 2, 12);
      const place = $('#cp-place') ? $('#cp-place').value : 'gym';
      const schedule = {};
      const seq = [];
      for (let i = 0; i < 7; i++) {
        const val = ($('#cp-day-' + i) ? $('#cp-day-' + i).value : 'rest') || 'rest';
        schedule[i] = val;
        if (val !== 'rest') seq.push(val);
      }
      if (!seq.length) { toast(L('Add at least one workout day', 'Ajoute au moins une séance')); return; }
      const pg = {
        id: 'cprog-' + uid(),
        custom: true,
        icon: 'award',
        place,
        weeks,
        perWeek: seq.length,
        level: { en: 'Custom', fr: 'Perso' },
        name: { en: name, fr: name },
        desc: { en: 'Custom ' + weeks + '-week plan (' + seq.length + '×/wk).', fr: 'Programme perso de ' + weeks + ' sem. (' + seq.length + '×/sem.).' },
        schedule,
        seq
      };
      if (!Array.isArray(S.customPrograms)) S.customPrograms = [];
      S.customPrograms.push(pg);
      progPlaceFilter = place === 'both' ? 'all' : place;
      save();
      closeLayer('customprog');
      if ($('.layer-progpage')) openProgramsPage();
      render(true);
      if (window.SFX) window.SFX.success();
      toast(L('Program created ✓', 'Programme créé ✓'));
    },
    delCustomProg: (el) => {
      const id = el.dataset.id;
      uiConfirm(L('Delete this custom program?', 'Supprimer ce programme perso ?'), () => {
        S.customPrograms = (S.customPrograms || []).filter((p) => p.id !== id);
        if (S.program && S.program.id === id) S.program = null;
        save();
        closeLayer('prog');
        if ($('.layer-progpage')) openProgramsPage();
        render(true);
      }, { yes: L('Delete', 'Supprimer') });
    },
    openProg: (el) => openProg(el.dataset.id),
    closeProg: () => closeLayer('prog'),
    activateProg: (el) => {
      if (!window.PROGRAMS) return;
      const pg = window.PROGRAMS.get(el.dataset.id, S.customPrograms);
      if (!pg) return;
      S.program = { id: pg.id, startedAt: dk(), completed: 0 };
      S.plan = clone(pg.schedule);
      if (pg.place === 'home' || pg.place === 'gym') S.place = pg.place;
      save();
      closeLayer('prog');
      if ($('.layer-progpage')) openProgramsPage();
      render(true);
      if (window.SFX) window.SFX.success();
      toast(L('Program started! Schedule updated ✓', 'Programme démarré ! Planning mis à jour ✓'));
    },
    leaveProg: () => {
      S.program = null;
      save();
      closeLayer('prog');
      if ($('.layer-progpage')) openProgramsPage();
      render(true);
      toast(L('Program left', 'Programme quitté'));
    },
    ceCalcMode: (el) => {
      if (window.SFX) window.SFX.tap();
      ceCalcMode = el.dataset.v === 'none' ? 'none' : 'estimated';
      const seg = $('#ce-mode-seg');
      if (seg) {
        seg.className = 'seg small ' + (ceCalcMode === 'none' ? 'is-right' : '');
        $$('button', seg).forEach((b) => b.classList.toggle('on', b.dataset.v === ceCalcMode));
      }
      const iw = $('#ce-int-wrap');
      if (iw) iw.style.display = ceCalcMode === 'none' ? 'none' : '';
    },
    openCustomEx: () => openCustomEx(),
    closeCustomEx: () => closeLayer('customex'),
    saveCustomEx: () => {
      const name = ($('#ce-name') ? $('#ce-name').value : '').trim();
      if (!name) { toast(L('Enter a name', 'Entre un nom')); return; }
      const equip = !!($('#ce-equip') && $('#ce-equip').checked);
      const intensity = $('#ce-int') ? $('#ce-int').value : 'mod';
      const entry = {
        id: 'custom-' + uid(),
        name,
        place: $('#ce-place') ? $('#ce-place').value : 'both',
        group: $('#ce-group') ? $('#ce-group').value : 'upper',
        type: $('#ce-type') ? $('#ce-type').value : 'reps',
        value: clamp(parseInt($('#ce-val') ? $('#ce-val').value : '10', 10) || 10, 1, 600),
        calcMode: ceCalcMode,
        intensity,
        equip,
        kg: equip ? clamp(U ? U.fromWeight(parseFloat($('#ce-kg') ? $('#ce-kg').value : '0') || 0) : (parseFloat($('#ce-kg') ? $('#ce-kg').value : '0') || 0), 0, 300) : 0,
        anim: $('#ce-anim') ? $('#ce-anim').value : 'squat',
        cue: ($('#ce-cue') ? $('#ce-cue').value : '').trim()
      };
      S.customExercises.push(entry);
      syncCustomExercises();
      save();
      closeLayer('customex');
      if ($('.layer-picker') && E) renderPicker();
      render(true);
      if (window.SFX) window.SFX.success();
      toast(L('Exercise created ✓', 'Exercice créé ✓'));
    },
    delCustomEx: (el) => {
      const id = el.dataset.ex;
      uiConfirm(L('Delete this custom exercise?', 'Supprimer cet exercice perso ?'), () => {
        S.customExercises = S.customExercises.filter((c) => c.id !== id);
        syncCustomExercises();
        save();
        closeLayer('info');
        render(true);
        toast(L('Deleted', 'Supprimé'));
      }, { yes: L('Delete', 'Supprimer') });
    },
    plLive: (el) => {
      if (!PL || PL.done) return;
      if (window.SFX) window.SFX.tap();
      const act = stepActual(PL.i);
      const f = el.dataset.f;
      const d = parseFloat(el.dataset.d);
      if (f === 'value') {
        act.value = clamp(Math.round(act.value + d), 1, 200);
        const lv = $('#lv-val'); if (lv) lv.textContent = act.value + ' reps';
        const num = $('#pl-num'); if (num) num.textContent = act.value;
      } else if (f === 'kg') {
        if (U && U.isImp()) {
          const nextLb = clamp(Math.round((U.toWeight(act.kg, 1) + d) * 10) / 10, 0, 660);
          act.kg = U.fromWeight(nextLb);
        } else {
          act.kg = clamp(Math.round((act.kg + d) * 10) / 10, 0, 300);
        }
        const kgTxt = U ? U.fmtWeight(act.kg, 1) : act.kg + ' kg';
        const lk = $('#lv-kg'); if (lk) lk.textContent = kgTxt;
        const st = curStep();
        if (st.kind === 'work') {
          const R = PL.w.rounds || 1;
          $('#pl-sub').textContent = 'Set ' + st.set + ' of ' + st.it.sets + (R > 1 ? ' · Round ' + st.round + '/' + R : '') + (act.kg ? ' · ' + kgTxt : '');
        }
      }
    },
    applyProg: (el) => {
      if (!PL || !window.PROGRAMS) return;
      const w = S.workouts.find((x) => x.id === PL.w.id);
      if (!w) return;
      window.PROGRAMS.applyProgression(w, el.dataset.dir);
      save();
      const box = $('#done-prog');
      if (box) box.innerHTML = '<div class="done-prog done-ok"><span>✅ ' + L('Workout updated for next time!', 'Séance ajustée pour la prochaine fois !') + '</span></div>';
      if (window.SFX) window.SFX.success();
      toast(L('Workout updated for next time ✓', 'Séance ajustée pour la prochaine fois ✓'));
    },

    // player
    plSwapEx: () => {
      if (!PL || PL.done) return;
      const st = curStep();
      if (!st || st.kind !== 'work') return;
      PL._wasPausedBeforeSwap = PL.paused;
      PL.paused = true;
      cancelSpeech();
      if (window.SFX) window.SFX.tap();
      openPlayerSwapSheet();
    },
    closePlSwap: () => {
      closeLayer('plSwap');
      if (PL && !PL.done) {
        PL.paused = !!PL._wasPausedBeforeSwap;
        renderPlayerStep();
      }
    },
    plApplySwap: (el) => {
      if (!PL || PL.done) return;
      const newExId = el.dataset.ex;
      const newEx = EX[newExId];
      const st = curStep();
      if (!newEx || !st || st.kind !== 'work' || !st.it) return;
      const oldExId = st.it.ex;
      for (let idx = PL.i; idx < PL.steps.length; idx++) {
        const step = PL.steps[idx];
        if (step && step.it && step.it.ex === oldExId) {
          step.it = Object.assign({}, step.it, {
            ex: newExId,
            type: newEx.type,
            value: newEx.type === step.it.type ? step.it.value : newEx.value,
            kg: newEx.equip ? (step.it.kg || newEx.kg || 10) : 0
          });
        }
      }
      PL.figKey = '';
      PL.stepWorkSec = 0;
      const updated = curStep();
      if (updated && updated.it && updated.it.type === 'time') {
        PL.total = PL.remaining = updated.it.value || 30;
      } else {
        PL.total = PL.remaining = null;
      }
      closeLayer('plSwap');
      PL.paused = !!PL._wasPausedBeforeSwap;
      renderPlayerStep();
      if (window.SFX) window.SFX.success();
      toast(L('Exercise swapped ✓', 'Exercice remplacé ✓'));
    },
    plToggleFig: () => {
      const next = S.settings.figStyle === 'classic' ? 'anatomy' : 'classic';
      if (window.SFX) window.SFX.tap();
      S.settings.figStyle = next;
      if (window.FIG && window.FIG.setStyle) window.FIG.setStyle(next);
      save();
      if (PL && !PL.done) renderPlayerStep();
      toast(next === 'anatomy' ? L('Anatomical Pro visuals 🧬', 'Visuels Anatomie Pro 🧬') : L('Minimal visuals 🏃', 'Visuels Épuré 🏃'));
    },
    plMain: () => {
      const st = curStep();
      if (st.kind === 'work' && st.it.type === 'reps') plNext();
      else { if (window.SFX) window.SFX.tap(); togglePause(); }
    },
    plMain2: () => { if (window.SFX) window.SFX.tap(); togglePause(); },
    plNext: () => plNext(),
    plPrev: () => plPrev(),
    plAdd: () => { if (PL && PL.remaining != null) { if (window.SFX) window.SFX.tap(); PL.remaining += 15; PL.total += 15; updatePlayerDynamic(); } },
    plVoice: (el) => {
      if (window.SFX) window.SFX.tap();
      S.settings.voice = !S.settings.voice; save();
      el.innerHTML = S.settings.voice ? I.sound : I.mute;
      if (!S.settings.voice) cancelSpeech();
      toast(S.settings.voice ? 'Coach voice on' : 'Coach voice off');
    },
    plQuit: () => {
      if (PL && !PL.done && PL.elapsed > 5) {
        uiConfirm(L('End this workout? It won\'t be saved.', 'Arrêter la séance ? Elle ne sera pas enregistrée.'), () => closePlayer(), { yes: L('End workout', 'Arrêter') });
        return;
      }
      closePlayer();
    },
    plClose: () => closePlayer(),
    plMusic: () => openMusic(),
    closeMusic: () => closeLayer('music'),
    musicTab: (el) => {
      musicTab = el.dataset.v;
      S.settings.musicSource = musicTab;
      save();
      syncMusicDock(false);
      openMusic(musicTab);
    },
    pickMusicFiles: () => { const f = $('#music-files'); if (f) f.click(); },
    playTrack: (el) => {
      if (!window.MUSIC) return;
      S.settings.musicSource = 'local';
      if (PL) PL.musicHidden = false;
      save();
      window.MUSIC.play(+el.dataset.idx).then(() => { syncMusicDock(false); openMusic('local'); });
    },
    delTrack: (el) => {
      if (!window.MUSIC) return;
      window.MUSIC.removeTrack(el.dataset.id).then(() => { syncMusicDock(false); openMusic('local'); });
    },
    mp3Toggle: () => { if (window.MUSIC) window.MUSIC.togglePlay(); },
    mp3Next: () => { if (window.MUSIC) window.MUSIC.next(); },
    mp3Prev: () => { if (window.MUSIC) window.MUSIC.prev(); },
    saveYt: () => {
      const val = ($('#yt-in') ? $('#yt-in').value : '').trim();
      S.settings.youtubeUrl = val;
      S.settings.musicSource = 'youtube';
      if (PL) PL.musicHidden = false;
      save(); toast('Link saved ✓'); syncMusicDock(true); openMusic('youtube');
    },
    saveSp: () => {
      const val = ($('#sp-in') ? $('#sp-in').value : '').trim();
      S.settings.spotifyUrl = val;
      S.settings.musicUrl = val;
      S.settings.musicSource = 'spotify';
      if (PL) PL.musicHidden = false;
      save(); toast('Link saved ✓'); syncMusicDock(true); openMusic('spotify');
    },
    openSpotifyExt: () => {
      if (window.MUSIC) window.MUSIC.setExternalWaves(true);
    },
    toggleExtWaves: () => {
      if (!window.MUSIC) return;
      window.MUSIC.setExternalWaves(!window.MUSIC.getState().externalWaves);
      openMusic('spotify');
    },
    toggleWaves: () => {
      S.settings.musicWaves = S.settings.musicWaves === false;
      save();
      const waveEl = $('#pl-wave');
      if (waveEl) waveEl.hidden = S.settings.musicWaves === false;
      openMusic(musicTab || 'youtube');
    },
    toggleMusicDock: () => {
      if (!PL) return;
      PL.musicHidden = !PL.musicHidden;
      syncMusicDock(false);
      openMusic();
    },
    plStretch: () => {
      const stW = S.workouts.find((x) => x.kind === 'stretch');
      closePlayer();
      if (stW) setTimeout(() => startWorkout(stW.id), 400);
    },
    openPlan: () => openPlan(),
    closePlan: () => closeLayer('plan'),
    savePlan: () => {
      S.plan = {};
      $$('[data-plan-day]').forEach((sel) => { if (sel.value) S.plan[sel.dataset.planDay] = sel.value; });
      save(); closeLayer('plan'); render(true); if (window.SFX) window.SFX.success(); toast('Plan saved ✓');
    },
    setTheme: (el) => {
      if (window.SFX) window.SFX.tap();
      const th = THEMES.find((x) => x.id === el.dataset.v);
      if (!th) return;
      if ((S.xp || 0) < th.xp) { toast(L('Unlock at ' + th.xp + ' XP', 'Débloqué à ' + th.xp + ' XP')); return; }
      S.settings.theme = th.id; save(); render(true); toast('Theme updated ✨');
    },
    setOutfit: (el) => {
      if (window.SFX) window.SFX.tap();
      const of = OUTFITS.find((x) => x.id === el.dataset.v);
      if (!of) return;
      if ((S.xp || 0) < of.xp) { toast(L('Unlock at ' + of.xp + ' XP', 'Débloqué à ' + of.xp + ' XP')); return; }
      S.settings.outfit = of.id; save(); render(true); toast('Outfit updated ✨');
    },
    enableNotif: () => {
      if (window.NATIVE && typeof window.NATIVE.hasNotif === 'function' && window.NATIVE.hasNotif()) {
        window.NATIVE.requestNotifPermission().then((res) => {
          if (res === 'granted') {
            if (!S.settings.reminderTime) {
              S.settings.reminderTime = '18:30';
              save();
              render(true);
            }
            checkReminder();
            if (window.SFX) window.SFX.success();
            toast(L('Daily reminder enabled at ' + S.settings.reminderTime + ' ✓', 'Rappel quotidien activé à ' + S.settings.reminderTime + ' ✓'));
          } else {
            toast(L('Allow notifications in Android Settings', 'Autorise les notifications dans les réglages Android'));
          }
        });
        return;
      }
      if (!('Notification' in window)) { toast(L('Notifications unavailable on this browser', 'Notifications indisponibles sur ce navigateur')); return; }
      Notification.requestPermission().then((res) => {
        if (res === 'granted') {
          checkReminder();
          toast(L('Notifications enabled ✓', 'Notifications activées ✓'));
        } else {
          toast(L('Notifications blocked in browser', 'Notifications bloquées par le navigateur'));
        }
      });
    },
    testNotif: () => {
      const msg = window.SPARK ? window.SPARK.reminderText(sparkCtx()) : L('Time to train! Spark is waiting 🔥', 'C\'est l\'heure de votre séance. Spark vous attend 🔥');
      if (window.NATIVE && typeof window.NATIVE.hasNotif === 'function' && window.NATIVE.hasNotif()) {
        window.NATIVE.testNotification('My Health Sport', msg).then((ok) => {
          if (ok) {
            if (window.SFX) window.SFX.success();
            toast(L('Test notification in 3 seconds…', 'Notification test dans 3 secondes…'));
          } else {
            toast(L('Allow notifications in Android Settings', 'Autorise les notifications dans les réglages Android'));
          }
        });
        return;
      }
      if (!('Notification' in window)) { toast(L('Notifications unavailable on this browser', 'Notifications indisponibles sur ce navigateur')); return; }
      Notification.requestPermission().then((res) => {
        if (res === 'granted') {
          try { new Notification('My Health Sport', { body: msg }); toast(L('Test notification sent ✓', 'Notification test envoyée ✓')); }
          catch (e) { toast(L('Notifications blocked in browser', 'Notifications bloquées par le navigateur')); }
        } else {
          toast(L('Notifications blocked in browser', 'Notifications bloquées par le navigateur'));
        }
      });
    },
    feel: (el) => {
      if (window.SFX) window.SFX.tap();
      const v = +el.dataset.v;
      const h = S.history.find((x) => x.id === PL.entryId);
      if (h) { h.feeling = v; save(); }
      $$('.feel button').forEach((b) => b.classList.toggle('on', b === el));
      if (window.SPARK) {
        const rep = window.SPARK.feelReply(v, sparkCtx());
        const fig = $('#done-spark-fig');
        if (fig) {
          fig.innerHTML = mascotSVG(rep.mood);
          fig.classList.remove('is-pop');
          void fig.offsetWidth;
          fig.classList.add('is-pop');
        }
        const msg = $('#done-spark-msg');
        if (msg) {
          msg.textContent = '“' + rep.text + '”';
          msg.classList.remove('is-fresh');
          void msg.offsetWidth;
          msg.classList.add('is-fresh');
        }
      }
      if (window.PROGRAMS && PL) {
        const box = $('#done-prog');
        if (box) {
          const sug = window.PROGRAMS.suggestProgression(PL.w, v, LANG, EX);
          box.innerHTML = sug
            ? '<div class="done-prog"><div><b>' + esc(sug.title) + '</b><small>' + esc(sug.summary) + '</small></div>' +
              '<button class="btn btn-accent btn-sm" data-action="applyProg" data-dir="' + esc(sug.dir) + '">' + L('Apply', 'Appliquer') + '</button></div>'
            : '';
        }
      }
    },

    // progress & me
    progTab: (el) => {
      if (progTab === el.dataset.v) return;
      if (window.SFX) window.SFX.tap();
      progTab = el.dataset.v;
      render(true);
    },
    meTab: (el) => {
      if (meTab === el.dataset.v) return;
      if (window.SFX) window.SFX.tap();
      meTab = el.dataset.v;
      render(true);
    },
    setAvatar: (el) => {
      if (window.SFX) window.SFX.tap();
      S.profile.avatar = el.dataset.v || '';
      save(); render(true);
    },
    setGoalType: (el) => {
      if (window.SFX) window.SFX.tap();
      S.profile.goalType = el.dataset.v || 'fit';
      smartPickIdx = 0;
      if (S.settings.restAuto !== false) {
        S.settings.defaultRest = recommendedRest(S.profile.goalType);
        toast(L('Default rest calibrated: ' + S.settings.defaultRest + 's', 'Repos par défaut calibré : ' + S.settings.defaultRest + ' s'));
      }
      save(); render(true);
    },
    setLevel: (el) => {
      if (window.SFX) window.SFX.tap();
      S.profile.level = el.dataset.v || 'intermediate';
      smartPickIdx = 0;
      save(); render(true);
    },
    setEquipment: (el) => {
      if (window.SFX) window.SFX.tap();
      S.profile.equipment = (el.dataset.v === 'dumbbells' || el.dataset.v === 'gym') ? el.dataset.v : 'bodyweight';
      smartPickIdx = 0;
      save(); render(true);
      toast(L('Equipment updated ✓', 'Matériel mis à jour ✓'));
    },
    setCheckin: (el) => {
      const v = el.dataset.v;
      if (!v) return;
      if (!S.checkins || typeof S.checkins !== 'object') S.checkins = {};
      const key = dk();
      if (S.checkins[key] === v) delete S.checkins[key];
      else S.checkins[key] = v;
      if (window.SFX) window.SFX.tap();
      save(); render(true);
      if (S.checkins[key]) {
        toast(L('Recovery updated to your energy ✓', 'Récupération ajustée selon votre énergie ✓'));
      }
    },
    shareWeek: () => {
      const wkR = weekInfo();
      const wg = S.profile.weeklyGoal || 4;
      if (window.SFX) window.SFX.tap();
      openShareCard({
        kind: 'weekly',
        name: L('Weekly Recap', 'Bilan de la semaine'),
        weeklyLabel: wkR.count + ' / ' + wg,
        date: new Date().toISOString(),
        duration: (wkR.min || 0) * 60,
        kcal: Math.round(wkR.kcal || 0),
        sets: wkR.count || 0,
        place: S.place
      });
    },
    goProgress: () => {
      if (window.SFX) window.SFX.tap();
      S.tab = 'progress';
      save(); render();
    },
    logWeight: () => {
      const raw = parseFloat($('#wt-input').value);
      const kg = U ? U.fromWeight(raw) : Math.round(raw * 10) / 10;
      if (!raw || kg < 30 || kg > 250) { toast(L('Enter a valid weight', 'Entre un poids valide')); return; }
      const day = dk();
      const vKg = Math.round(kg * 10) / 10;
      S.weights = S.weights.filter((w) => w.date !== day);
      S.weights.push({ date: day, kg: vKg });
      S.profile.weight = vKg;
      completeQuest('track');
      const lv = addXP(15, false);
      save(); render(true); if (!lv) { if (window.SFX) window.SFX.success(); toast(L('Weight logged! +15 XP ✓', 'Poids enregistré ! +15 XP ✓')); }
    },
    delHist: (el) => {
      const id = el.dataset.id;
      uiConfirm(L('Delete this workout from history?', 'Supprimer cette séance de l\'historique ?'), () => {
        S.history = S.history.filter((h) => h.id !== id);
        save();
        render(true);
      }, { yes: L('Delete', 'Supprimer') });
    },

    // settings
    setLang: (el) => { if (el.dataset.v !== LANG) window.I18N.setLang(el.dataset.v); },
    setUnits: (el) => {
      const v = el.dataset.v === 'imperial' ? 'imperial' : 'metric';
      if (S.settings.units === v) return;
      if (window.SFX) window.SFX.tap();
      S.settings.units = v;
      if (U) U.set(v);
      save();
      render(true);
    },
    testVoice: () => { initAudio(); speak(VOICE[LANG].test.replace('{user}', S.profile.name || L('Athlete', 'Athlète')), LANG, true); },
    export: () => {
      const jsonStr = JSON.stringify(S, null, 2);
      const fname = 'my-health-sport-backup-' + dk() + '.json';
      if (window.NATIVE && typeof window.NATIVE.hasShare === 'function' && window.NATIVE.hasShare()) {
        window.NATIVE.shareFile(fname, jsonStr, false, L('My Health Sport Backup', 'Sauvegarde My Health Sport')).then((ok) => {
          toast(ok ? L('Backup ready to save ✓', 'Sauvegarde prête à enregistrer ✓') : L('Could not export backup', 'Export impossible'));
        });
        return;
      }
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fname;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    import: () => $('#import-file').click(),
    resetPresets: () => {
      uiConfirm(L('Restore default workouts? Your custom workouts are kept.', 'Restaurer les séances par défaut ? Vos séances personnalisées sont conservées.'), () => {
        const ids = PRESETS.map((p) => p.id);
        S.workouts = clone(PRESETS).concat(S.workouts.filter((w) => ids.indexOf(w.id) < 0));
        save();
        toast(L('Default workouts restored', 'Séances par défaut restaurées'));
      }, { yes: L('Restore', 'Restaurer'), danger: false });
    },
    eraseAll: () => {
      uiConfirm(L('Erase ALL data (history, weights, workouts)? This cannot be undone.', 'Effacer TOUTES les données (historique, poids, séances) ? Action irréversible.'), () => {
        localStorage.removeItem(KEY);
        S = defaults();
        if (U) U.set(S.settings.units);
        syncCustomExercises();
        render();
        openOnboarding();
      }, { yes: L('Erase all', 'Tout effacer') });
    },

    // onboarding (V5.2 3-step wizard)
    onbUnits: (el) => {
      const v = el.dataset.v === 'imperial' ? 'imperial' : 'metric';
      if (window.SFX) window.SFX.tap();
      S.settings.units = v;
      if (U) U.set(v);
      const seg = el.parentElement;
      seg.className = 'seg small ' + (v === 'imperial' ? 'is-right' : '');
      $$('button', seg).forEach((b) => b.classList.toggle('on', b === el));
    },
    onbPlace: (el) => {
      if (window.SFX) window.SFX.tap();
      onbDraft.place = el.dataset.v === 'gym' ? 'gym' : 'home';
      onbDraft.equipment = onbDraft.place === 'gym' ? 'gym' : 'bodyweight';
      S.place = onbDraft.place;
      document.body.dataset.place = S.place;
      const seg = el.parentElement;
      seg.className = 'seg small is-' + S.place;
      $$('button', seg).forEach((b) => b.classList.toggle('on', b === el));
      const eqSeg = $('#onb-equip-seg');
      if (eqSeg) $$('button', eqSeg).forEach((b) => b.classList.toggle('on', b.dataset.v === onbDraft.equipment));
    },
    onbEquip: (el) => {
      if (window.SFX) window.SFX.tap();
      onbDraft.equipment = (el.dataset.v === 'dumbbells' || el.dataset.v === 'gym') ? el.dataset.v : 'bodyweight';
      $$('button', el.parentElement).forEach((b) => b.classList.toggle('on', b === el));
    },
    onbGoal: (el) => {
      if (window.SFX) window.SFX.tap();
      saveOnbStepInputs();
      onbDraft.goalType = el.dataset.v || 'fit';
      $$('.me-goal-btn', el.parentElement).forEach((b) => b.classList.toggle('on', b === el));
    },
    onbLevel: (el) => {
      if (window.SFX) window.SFX.tap();
      saveOnbStepInputs();
      onbDraft.level = el.dataset.v || 'beginner';
      $$('button', el.parentElement).forEach((b) => b.classList.toggle('on', b === el));
    },
    onbNext: () => {
      if (window.SFX) window.SFX.tap();
      saveOnbStepInputs();
      onbStep = Math.min(3, onbStep + 1);
      renderOnboarding();
    },
    onbBack: () => {
      if (window.SFX) window.SFX.tap();
      saveOnbStepInputs();
      onbStep = Math.max(1, onbStep - 1);
      renderOnboarding();
    },
    finishOnb: (el) => {
      saveOnbStepInputs();
      const rawW = parseFloat(onbDraft.weight);
      const rawG = parseFloat(onbDraft.goalWeight);
      const w = rawW ? (U ? Math.round(U.fromWeight(rawW) * 10) / 10 : Math.round(rawW * 10) / 10) : 0;
      const g = rawG ? (U ? Math.round(U.fromWeight(rawG) * 10) / 10 : Math.round(rawG * 10) / 10) : 0;
      if (onbDraft.name) S.profile.name = onbDraft.name.slice(0, 40);
      if (w >= 30 && w <= 250) { S.profile.weight = w; S.weights = [{ date: dk(), kg: w }]; }
      if (g >= 30 && g <= 250) S.profile.goalWeight = g;
      S.profile.weeklyGoal = clamp(onbDraft.weeklyGoal || 4, 1, 14);
      S.profile.goalType = onbDraft.goalType || 'fit';
      S.profile.level = onbDraft.level || 'beginner';
      S.place = onbDraft.place === 'gym' ? 'gym' : 'home';
      S.profile.equipment = (onbDraft.equipment === 'dumbbells' || onbDraft.equipment === 'gym') ? onbDraft.equipment : 'bodyweight';
      document.body.dataset.place = S.place;
      S.settings.defaultRest = recommendedRest(S.profile.goalType);
      S.settings.restAuto = true;
      S.profile.waterGoalAuto = true;

      const wantActivate = !el || el.dataset.activate !== '0';
      if (wantActivate) {
        const pg = recommendProgram(S.place, S.profile.goalType, S.profile.level);
        if (pg) {
          S.program = { id: pg.id, startedAt: new Date().toISOString(), completed: 0 };
          if (pg.schedule) S.plan = clone(pg.schedule);
        }
      }

      S.onboarded = true;
      save();
      initAudio();
      closeLayer('onb');
      armExitGuard();
      render();
      const greetName = S.profile.name ? ', ' + S.profile.name : '';
      setTimeout(() => speak(L('Welcome' + greetName + '! Let\'s get to work.', 'Bienvenue' + greetName + ' ! On y va.'), LANG, false), 300);
    }
  };

  document.addEventListener('click', (e) => {
    const ext = e.target.closest && e.target.closest('a[target="_blank"]');
    if (ext && window.NATIVE && window.NATIVE.isNative) {
      let href = ext.getAttribute('href') || '';
      if (href === 'privacy.html') href = 'https://nathreasoning.github.io/my-health-sport-app/privacy.html';
      if (/^https?:\/\//i.test(href) && window.NATIVE.openExternal(href)) {
        e.preventDefault();
        return;
      }
    }
    const el = e.target.closest('[data-action]');
    if (el && A[el.dataset.action]) { A[el.dataset.action](el, e); return; }
    // tap outside a sheet panel closes it
    if (e.target.classList && e.target.classList.contains('sheet')) {
      if (e.target.classList.contains('layer-info')) closeLayer('info');
      else if (e.target.classList.contains('layer-meas')) closeLayer('meas');
      else if (e.target.classList.contains('layer-music')) closeLayer('music');
      else if (e.target.classList.contains('layer-plan')) closeLayer('plan');
      else if (e.target.classList.contains('layer-prog')) closeLayer('prog');
      else if (e.target.classList.contains('layer-customex')) closeLayer('customex');
      else if (e.target.classList.contains('layer-customprog')) closeLayer('customprog');
      else if (e.target.classList.contains('layer-sciinfo')) closeLayer('sciinfo');
      else if (e.target.classList.contains('layer-share')) closeLayer('share');
      else if (e.target.classList.contains('layer-privacy')) closeLayer('privacy');
      else if (e.target.classList.contains('layer-confirm')) { confirmCb = null; closeLayer('confirm'); }
      else if (e.target.classList.contains('layer-devgate')) closeLayer('devgate');
    }
  });

  function setPath(path, val) {
    const [a, b] = path.split('.');
    S[a][b] = val;
  }
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'lib-search') {
      libQuery = el.value || '';
      const grid = $('#lib-grid');
      if (grid) grid.innerHTML = libraryList(S.place, libFilter, 'exInfo', libQuery, libEquip);
      return;
    }
    if (el.id === 'sai-input') {
      saiQuery = el.value || '';
      renderSparkSuggestions(saiQuery);
      return;
    }
    if (el.dataset && (el.dataset.bind === 'settings.sparkAiUrl' || el.dataset.bind === 'settings.sparkAiKey')) {
      setPath(el.dataset.bind, String(el.value || '').trim());
      save();
      syncSparkAICloud();
      return;
    }
    if (el.dataset && el.dataset.bind === 'settings.rate') { $('#rate-val').textContent = (+el.value).toFixed(1) + '×'; }
    if (el.dataset && el.dataset.bind === 'settings.musicVol') {
      const v = parseFloat(el.value);
      const lbl = $('#mvol-val'); if (lbl) lbl.textContent = Math.round(v * 100) + '%';
      if (window.MUSIC) window.MUSIC.setVolume(v);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && layerStack.length) {
      e.preventDefault();
      if (typeof window.__mhsHandleBack === 'function') window.__mhsHandleBack();
      return;
    }
    if (e.target && e.target.id === 'sai-input' && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      A.saiSend();
    }
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'music-files' && el.files && el.files.length && window.MUSIC) {
      window.MUSIC.addFiles(el.files).then((n) => {
        S.settings.musicSource = 'local';
        if (PL) PL.musicHidden = false;
        save();
        syncMusicDock(true);
        openMusic('local');
        if (n > 0) toast(L(n + (n === 1 ? ' track added ✓' : ' tracks added ✓'), n + (n === 1 ? ' titre ajouté ✓' : ' titres ajoutés ✓')));
        else toast(L('No valid audio files found', 'Aucun fichier audio valide trouvé'));
      });
      el.value = '';
      return;
    }
    if (el.id === 'import-file' && el.files && el.files[0]) {
      const r = new FileReader();
      r.onload = () => {
        try {
          const data = JSON.parse(r.result);
          if (!data || typeof data !== 'object' || !Array.isArray(data.workouts) || !data.workouts.every((w) => w && typeof w === 'object' && Array.isArray(w.items))) {
            throw new Error('bad');
          }
          localStorage.setItem(KEY, JSON.stringify(data)); S = load(); syncCustomExercises(); save(); render(); toast(L('Backup imported ✓', 'Sauvegarde importée ✓'));
        } catch (err) { toast(L('Invalid backup file', 'Fichier de sauvegarde invalide')); }
        el.value = '';
      };
      r.readAsText(el.files[0]);
      return;
    }
    if (!el.dataset || !el.dataset.bind) return;
    let v;
    if (el.type === 'checkbox') v = el.checked;
    else if (el.type === 'number' || el.type === 'range') v = parseFloat(el.value) || 0;
    else v = el.value;
    if (el.dataset.bind === 'profile.weeklyGoal') v = clamp(Math.round(v) || 1, 1, 14);
    if (el.dataset.bind === 'profile.waterGoal') { v = clamp(Math.round(v) || 8, 4, 20); S.profile.waterGoalAuto = false; }
    if (el.dataset.bind === 'settings.defaultRest') { v = clamp(Math.round(v), 0, 300); S.settings.restAuto = false; }
    if (el.dataset.bind === 'profile.height') v = clamp(Math.round(U ? U.fromLen(v) : v) || 175, 100, 250);
    if (el.dataset.bind === 'profile.weight') v = clamp(Math.round((U ? U.fromWeight(v) : v) * 10) / 10 || 75, 30, 250);
    if (el.dataset.bind === 'profile.goalWeight') v = clamp(Math.round((U ? U.fromWeight(v) : v) * 10) / 10 || 70, 30, 250);
    if (el.dataset.bind === 'profile.age') v = clamp(Math.round(v) || 25, 10, 100);
    if (el.dataset.bind === 'settings.musicVol' && window.MUSIC) window.MUSIC.setVolume(v);
    if (el.dataset.bind === 'settings.musicWaves') {
      const waveEl = $('#pl-wave'); if (waveEl) waveEl.hidden = !v;
    }
    setPath(el.dataset.bind, v);
    save();
    if (el.dataset.bind === 'settings.sparkFab') { syncSparkFab(); render(true); }
    if (el.dataset.bind === 'settings.sparkAiUrl' || el.dataset.bind === 'settings.sparkAiKey') syncSparkAICloud();
    if (el.dataset.bind === 'settings.reminderTime') {
      checkReminder();
      if (v) toast(L('Daily reminder set to ' + v + ' ✓', 'Rappel quotidien réglé à ' + v + ' ✓'));
    }
    if (S.tab === 'settings' && meTab === 'profile' && el.dataset.bind.indexOf('profile.') === 0) render(true);
    if (S.tab === 'settings' && meTab === 'settings' && el.dataset.bind === 'settings.defaultRest') render(true);
  });

  window.addEventListener('popstate', () => {
    if (popBypass > 0) { popBypass--; return; }
    if (!S.onboarded) return;
    if (layerStack.length) {
      const top = layerStack[layerStack.length - 1];
      if (top === 'player') {
        if (PL && !PL.done && PL.elapsed > 5) {
          try { history.pushState({ mhs: 'layer', name: 'player' }, ''); } catch (e) { /* ignore */ }
          uiConfirm(L('End this workout? It won\'t be saved.', 'Arrêter la séance ? Elle ne sera pas enregistrée.'), () => closePlayer(), { yes: L('End workout', 'Arrêter') });
          return;
        }
        closePlayer(true);
      } else if (top === 'confirm') {
        confirmCb = null;
        closeLayer('confirm', true);
      } else if (top === 'challenge') {
        closeChallenge(true);
      } else if (top === 'protimer') {
        closeProTimer(true);
      } else if (top === 'plSwap') {
        closeLayer('plSwap', true);
        if (PL && !PL.done) { PL.paused = !!PL._wasPausedBeforeSwap; renderPlayerStep(); }
      } else if (top === 'machine') {
        closeMachine(true);
      } else {
        closeLayer(top, true);
      }
      return;
    }
    if (S.tab !== 'today') {
      S.tab = 'today';
      save();
      render();
      armExitGuard();
      return;
    }
    const now = Date.now();
    if (now < exitArmedUntil) return;
    exitArmedUntil = now + 2200;
    toast('Press back again to exit');
    clearTimeout(exitGuardTimer);
    exitGuardTimer = setTimeout(() => {
      if (!layerStack.length && S.onboarded) armExitGuard();
    }, 2300);
  });

  /* ================= boot ================= */
  document.body.dataset.place = S.place;
  document.body.dataset.theme = S.settings.theme || 'default';
  window.I18N.start();
  if (S.onboarded) armExitGuard();
  if (window.MUSIC) {
    window.MUSIC.setVolume(S.settings.musicVol);
    window.MUSIC.onChange((st) => {
      updateMp3DockUI(st);
      if ($('.layer-music') && musicTab === 'local') {
        $$('.track-row').forEach((row, idx) => {
          const tr = st.tracks[idx];
          const isCur = tr && st.currentTrack && tr.id === st.currentTrack.id;
          row.classList.toggle('on', !!isCur);
          const ic = row.querySelector('.track-ic');
          if (ic) ic.textContent = (isCur && st.playing) ? '🔊' : '▶';
        });
      }
    });
    window.MUSIC.ready().then(() => {
      if (S.tab === 'settings' && !PL) render(true);
      if (PL) syncMusicDock(false);
    });
  }
  window.addEventListener('error', (ev) => {
    try { console.warn('[MHS]', ev && ev.message ? ev.message : 'runtime error'); } catch (e) { /* ignore */ }
  });
  window.addEventListener('unhandledrejection', (ev) => {
    try { console.warn('[MHS]', ev && ev.reason ? ev.reason : 'unhandled rejection'); } catch (e) { /* ignore */ }
  });
  checkAutoFreeze();
  checkReminder();
  render();
  if (typeof syncUserPlanFromCloud === 'function') syncUserPlanFromCloud();
  if (!S.onboarded) openOnboarding();
  window.__mhsHandleBack = () => {
    if (!S.onboarded) return true;
    if (layerStack.length) {
      const top = layerStack[layerStack.length - 1];
      if (top === 'player') {
        if (PL && !PL.done && PL.elapsed > 5) {
          uiConfirm(L('End this workout? It won\'t be saved.', 'Arrêter la séance ? Elle ne sera pas enregistrée.'), () => closePlayer(), { yes: L('End workout', 'Arrêter') });
          return true;
        }
        closePlayer(true);
      } else if (top === 'confirm') {
        confirmCb = null;
        closeLayer('confirm', true);
      } else if (top === 'challenge') {
        closeChallenge(true);
      } else if (top === 'protimer') {
        closeProTimer(true);
      } else if (top === 'plSwap') {
        closeLayer('plSwap', true);
        if (PL && !PL.done) { PL.paused = !!PL._wasPausedBeforeSwap; renderPlayerStep(); }
      } else if (top === 'machine') {
        closeMachine(true);
      } else {
        closeLayer(top, true);
      }
      return true;
    }
    if (S.tab !== 'today') {
      S.tab = 'today';
      save();
      render(true);
      return true;
    }
    return false;
  };

  window.__mhsReady = true;
  if (window.NATIVE) window.NATIVE.hideSplash();

  ['pointerdown', 'touchstart', 'click'].forEach((ev) => {
    document.addEventListener(ev, () => {
      if (S.onboarded && !layerStack.length && Date.now() >= exitArmedUntil) armExitGuard();
    }, { passive: true, capture: true });
  });

  const isCapNative = !!(window.NATIVE && window.NATIVE.isNative);
  if (!isCapNative && 'serviceWorker' in navigator && location.protocol !== 'file:') {
    let hadCtrl = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadCtrl) location.reload();
      hadCtrl = true;
    });
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').then((r) => r.update()).catch(() => {}));
  }
})();

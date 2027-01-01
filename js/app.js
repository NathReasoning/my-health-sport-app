/* My Health Sport — app logic */
(function () {
  'use strict';

  const EX = window.EXERCISES;
  const PRESETS = window.PRESETS;
  const WORDS = window.WORDS;
  const RANKS = window.RANKS;
  const COACH_LINES = window.COACH_LINES;

  /* ================= helpers ================= */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 10);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dk = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const mmss = (s) => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const fmtNum = (n) => Math.round(n).toLocaleString('en-US');

  const svgI = (inner) => '<svg class="i" viewBox="0 0 24 24">' + inner + '</svg>';
  const I = {
    home: svgI('<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z"/>'),
    dumbbell: svgI('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>'),
    today: svgI('<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>'),
    list: svgI('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),
    chart: svgI('<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>'),
    gear: svgI('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    play: svgI('<path class="fill" d="M7.5 4.6v14.8a1 1 0 0 0 1.5.86l12-7.4a1 1 0 0 0 0-1.72l-12-7.4a1 1 0 0 0-1.5.86z"/>'),
    pause: svgI('<rect class="fill" x="6" y="4" width="4.2" height="16" rx="1.2"/><rect class="fill" x="13.8" y="4" width="4.2" height="16" rx="1.2"/>'),
    next: svgI('<path d="M5 5.5 15 12 5 18.5zM19 5v14"/>'),
    prev: svgI('<path d="M19 5.5 9 12l10 6.5zM5 5v14"/>'),
    close: svgI('<path d="M6 6l12 12M18 6 6 18"/>'),
    back: svgI('<path d="M15 5l-7 7 7 7"/>'),
    plus: svgI('<path d="M12 5v14M5 12h14"/>'),
    minus: svgI('<path d="M5 12h14"/>'),
    edit: svgI('<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>'),
    trash: svgI('<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13"/>'),
    up: svgI('<path d="M6 15l6-6 6 6"/>'),
    down: svgI('<path d="M6 9l6 6 6-6"/>'),
    sound: svgI('<path d="M4 9.5v5h4l5 4v-13l-5 4zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
    mute: svgI('<path d="M4 9.5v5h4l5 4v-13l-5 4zM17 9.5l5 5M22 9.5l-5 5"/>'),
    check: svgI('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    flame: svgI('<path d="M12 2.8c1 4.2 5.5 5.6 5.5 10.7a5.5 5.5 0 0 1-11 0c0-2.6 1.4-4.3 2.6-5.4.3 2.1 1.2 3.1 2.2 3.5-.6-3-.4-5.9.7-8.8z"/>'),
    clock: svgI('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    copy: svgI('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    layers: svgI('<path d="M12 3 3 8l9 5 9-5zM3 13l9 5 9-5"/>')
  };

  /* ================= state ================= */
  const KEY = 'mhs.v1';
  function defaults() {
    return {
      onboarded: false,
      tab: 'today',
      place: 'home',
      profile: { name: 'Nathan', weight: 80, goalWeight: 72, weeklyGoal: 4 },
      settings: { voice: true, voiceLang: 'en', rate: 1, sounds: true, defaultRest: 30, coachStyle: 'friendly' },
      workouts: clone(PRESETS),
      history: [],
      weights: [],
      xp: 0,
      freezes: 1,
      frozenDays: [],
      water: {},
      quests: {},
      measurements: []
    };
  }
  function load() {
    const d = defaults();
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s === 'object') {
        return Object.assign(d, s, {
          profile: Object.assign(d.profile, s.profile || {}),
          settings: Object.assign(d.settings, s.settings || {}),
          water: s.water || {},
          quests: s.quests || {},
          frozenDays: Array.isArray(s.frozenDays) ? s.frozenDays : [],
          measurements: Array.isArray(s.measurements) ? s.measurements : []
        });
      }
    } catch (e) { /* ignore */ }
    return d;
  }
  let S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }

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
      kcal += (ex.met * kg * ws) / 3600 + (2 * kg * rs) / 3600;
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

  const placeWorkouts = () => S.workouts.filter((w) => w.place === S.place);

  function lastDone(id) {
    const h = S.history.find((x) => x.workoutId === id);
    return h ? new Date(h.date).getTime() : 0;
  }

  function suggested() {
    const list = placeWorkouts().filter((w) => w.items.length);
    if (!list.length) return null;
    return list.slice().sort((a, b) => lastDone(a.id) - lastDone(b.id))[0];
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
    if (!S.quests[day]) S.quests[day] = { workout: false, water: false, english: false, bonus: false };
    return S.quests[day];
  }

  function completeQuest(key) {
    const q = todayQuests();
    if (q[key]) return;
    q[key] = true;
    const lv = addXP(30, false);
    if (q.workout && q.water && q.english && !q.bonus) {
      q.bonus = true;
      const lv2 = addXP(50, false);
      if (!lv && !lv2) { confetti(); toast('All 3 quests done! +80 XP 🔥'); }
    } else if (!lv) {
      toast('Quest complete! +30 XP ✨');
    }
    save();
  }

  const todayWater = () => S.water[dk()] || 0;

  let showCoachFr = false;
  function coachState() {
    const todayDone = S.history.some((h) => h.day === dk());
    const st = streak();
    let mood = 'ready';
    if (todayDone) mood = 'done';
    else if (st >= 2) mood = 'streak';
    else if (S.history.length > 0 && st === 0) mood = 'comeback';
    const style = COACH_LINES[S.settings.coachStyle] ? S.settings.coachStyle : 'friendly';
    const pool = COACH_LINES[style][mood] || COACH_LINES.friendly.ready;
    const seed = Math.floor(Date.now() / 86400000) + S.history.length;
    const raw = pool[seed % pool.length];
    const fill = (s) => s.replace(/\{name\}/g, S.profile.name || 'Champ').replace(/\{streak\}/g, st);
    return { mood, en: fill(raw.en), fr: fill(raw.fr) };
  }

  function mascotSVG(mood) {
    const eyes = mood === 'done'
      ? '<path d="M18 28q3-3 6 0M28 28q3-3 6 0" stroke="#141210" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
      : mood === 'comeback'
        ? '<circle cx="21" cy="28" r="2.2" fill="#141210"/><circle cx="31" cy="28" r="2.2" fill="#141210"/><path d="M18 24l5 1.5M34 24l-5 1.5" stroke="#141210" stroke-width="1.8" stroke-linecap="round"/>'
        : '<circle cx="21" cy="28" r="2.5" fill="#141210"/><circle cx="31" cy="28" r="2.5" fill="#141210"/><circle cx="22" cy="27" r="0.9" fill="#fff"/><circle cx="32" cy="27" r="0.9" fill="#fff"/>';
    const mouth = mood === 'done' || mood === 'streak'
      ? '<path d="M21 34q5 5 10 0" stroke="#141210" stroke-width="2.3" fill="none" stroke-linecap="round"/>'
      : mood === 'comeback'
        ? '<path d="M22 36q4-2 8 0" stroke="#141210" stroke-width="2.1" fill="none" stroke-linecap="round"/>'
        : '<path d="M22 34q4 3 8 0" stroke="#141210" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    return '<svg class="mascot-svg" viewBox="0 0 52 52" aria-hidden="true">' +
      '<defs><linearGradient id="spk" x1="0" x2="0" y1="1" y2="0"><stop offset="0%" stop-color="#ff6a3d"/><stop offset="100%" stop-color="#c8f03c"/></linearGradient></defs>' +
      '<path d="M26 5c2 8 13 11 13 24a13 13 0 0 1-26 0c0-6 3-10 6-13 1 5 3 7 5 8-1-6 0-12 2-19z" fill="url(#spk)"/>' +
      eyes + mouth + '</svg>';
  }

  function mondayOf(d) {
    const m = new Date(d); m.setHours(0, 0, 0, 0);
    m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
    return m;
  }

  function weekInfo() {
    const now = new Date();
    const mon = mondayOf(now);
    const set = daySet();
    const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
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

  function wordOfDay() {
    const start = new Date(2027, 0, 1);
    const n = Math.floor((Date.now() - start.getTime()) / 86400000);
    return WORDS[((n % WORDS.length) + WORDS.length) % WORDS.length];
  }

  function greeting() {
    const h = new Date().getHours();
    if (h < 5) return 'Late night grind';
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  }

  /* ================= audio & voice ================= */
  let actx = null;
  function initAudio() {
    try {
      if (!actx) { const C = window.AudioContext || window.webkitAudioContext; if (C) actx = new C(); }
      if (actx && actx.state === 'suspended') actx.resume();
    } catch (e) { /* ignore */ }
  }
  function beep(freq, dur, vol) {
    if (!S.settings.sounds || !actx) return;
    try {
      const t = actx.currentTime;
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.25, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.12));
      o.connect(g); g.connect(actx.destination);
      o.start(t); o.stop(t + (dur || 0.12) + 0.02);
    } catch (e) { /* ignore */ }
  }
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.22, 0.22), i * 130)); }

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
      ready: 'Prépare-toi. On commence par : {name}.',
      reps: '{name}. {set}{v} répétitions.',
      time: '{name}. {set}{v} secondes. C\'est parti !',
      setOf: 'Série {s} sur {n}. ',
      half: 'À mi-chemin. Continue !',
      ten: 'Plus que dix secondes.',
      rest: 'Repos, {secs} secondes. Ensuite : {name}.',
      done: 'Séance terminée. Bravo {user}, tu gères !',
      test: 'Salut {user} ! Je suis ton coach. Cette année, on se met en forme.'
    }
  };

  let voicesCache = [];
  function loadVoices() { try { voicesCache = window.speechSynthesis ? speechSynthesis.getVoices() : []; } catch (e) { voicesCache = []; } }
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

  function pickVoice(lang) {
    const pref = lang === 'fr' ? ['fr-FR', 'fr'] : ['en-US', 'en-GB', 'en'];
    const good = /Google|Samantha|Daniel|Karen|Natural|Premium|Enhanced|Thomas|Amélie|Aurelie/i;
    for (const p of pref) {
      const list = voicesCache.filter((v) => v.lang && v.lang.replace('_', '-').toLowerCase().startsWith(p.toLowerCase()));
      if (list.length) return list.find((v) => good.test(v.name)) || list[0];
    }
    return null;
  }

  function speak(text, lang, force) {
    if ((!S.settings.voice && !force) || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'fr' ? 'fr-FR' : 'en-US';
      const v = pickVoice(lang);
      if (v) u.voice = v;
      u.rate = S.settings.rate || 1;
      speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  function say(key, vars) {
    const lang = S.settings.voiceLang === 'fr' ? 'fr' : 'en';
    let t = VOICE[lang][key] || '';
    vars = Object.assign({ user: S.profile.name || '' }, vars || {});
    t = t.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
    speak(t, lang);
  }

  /* ================= UI bits ================= */
  const slot = (anim, cls) => '<div class="fig-slot ' + (cls || '') + '" data-anim="' + esc(anim) + '"></div>';

  function mountFigures(root) {
    $$('.fig-slot', root).forEach((s) => {
      if (s.firstChild) return;
      s.appendChild(window.FIG.create(s.dataset.anim));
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

  function valueLabel(it) {
    return it.type === 'time' ? it.value + 's' : it.value + ' reps';
  }

  /* ================= views ================= */
  function viewToday() {
    const p = S.profile;
    const w = suggested();
    const st = streak();
    const wk = weekInfo();
    const word = wordOfDay();
    const rk = rankInfo(S.xp);
    const cs = coachState();
    const q = todayQuests();
    const qDone = (q.workout ? 1 : 0) + (q.water ? 1 : 0) + (q.english ? 1 : 0);
    const wat = todayWater();
    const watL = (wat * 0.25).toFixed(2).replace(/\.00$/, '');

    let html = '<header class="top"><div><p class="eyebrow">' + greeting() + '</p><h1 class="title">' + esc(p.name || 'Champion') + '</h1></div>' +
      '<div class="top-chips">' +
      '<div class="freeze-chip" title="Streak Freezes">❄️ ' + (S.freezes || 0) + '</div>' +
      '<div class="streak-chip ' + (st ? 'on' : '') + '">' + I.flame + '<b>' + st + '</b><span>day' + (st === 1 ? '' : 's') + '</span></div></div></header>';
    html += placeSwitch();

    // Mini Coach ("Spark") + XP bar
    html += '<section class="card coach-card"><div class="coach-top"><div class="mascot-wrap">' + mascotSVG(cs.mood) + '</div>' +
      '<div class="coach-body"><div class="coach-meta"><span class="coach-name">Spark · Your Coach</span>' +
      '<button class="icon-btn sm" data-action="sayCoach" aria-label="Listen to Spark">' + I.sound + '</button></div>' +
      '<p class="coach-msg">“' + esc(cs.en) + '”</p>' +
      (showCoachFr ? '<p class="coach-fr">🇫🇷 ' + esc(cs.fr) + '</p>' : '') +
      '<button class="coach-tr-btn" data-action="toggleCoachTr">' + (showCoachFr ? 'Hide translation' : '🇫🇷 Translate') + '</button></div></div>' +
      '<div class="xp-strip"><div class="xp-head"><span class="xp-rank">' + rk.cur.icon + ' <b>' + rk.cur.name + '</b></span>' +
      '<span class="xp-nums">' + fmtNum(rk.xp) + (rk.next ? ' / ' + fmtNum(rk.next.min) + ' XP' : ' XP · MAX') + '</span></div>' +
      '<div class="xp-bar"><i style="width:' + rk.pct + '%"></i></div></div></section>';

    if (w) {
      const e = estimate(w);
      const firstAnim = (EX[w.items[0].ex] || {}).anim || 'squat';
      html += '<section class="card hero"><div class="hero-fig">' + slot(firstAnim) + '</div><div class="hero-body">' +
        '<p class="eyebrow">Today\'s pick · ' + (S.place === 'home' ? 'Home' : 'Gym') + '</p>' +
        '<h2 class="hero-title">' + esc(w.name) + '</h2>' +
        '<div class="meta"><span>' + I.clock + e.min + ' min</span><span>' + I.flame + '~' + e.kcal + ' kcal</span><span>' + I.layers + w.items.length + ' moves' + ((w.rounds || 1) > 1 ? ' × ' + w.rounds : '') + '</span></div>' +
        '<button class="btn btn-accent btn-lg" data-action="start" data-id="' + w.id + '">' + I.play + 'Start workout</button></div></section>';
    } else {
      html += '<section class="card empty">No ' + S.place + ' workout yet.<br><br><button class="btn btn-accent" data-action="newWorkout">' + I.plus + 'Create one</button></section>';
    }

    // Daily Quests
    const qRow = (done, label, xp) => '<div class="quest-row ' + (done ? 'is-done' : '') + '"><span class="quest-chk">' + (done ? I.check : '') + '</span><span class="quest-txt">' + label + '</span><span class="quest-xp">' + (done ? '✓' : '+' + xp + ' XP') + '</span></div>';
    html += '<section class="card quests-card"><div class="quests-head"><p class="eyebrow">Daily quests · ' + qDone + '/3</p><span class="quests-bonus">' + (q.bonus ? 'Bonus claimed ✓' : '3/3 → +50 XP') + '</span></div>' +
      '<div class="quest-list">' +
      qRow(q.workout, 'Finish 1 workout', 30) +
      qRow(q.water, 'Drink 8 glasses of water', 30) +
      qRow(q.english, 'Learn today\'s English word or quiz', 30) +
      '</div></section>';

    // Hydration tracker
    html += '<section class="card water-card"><div class="water-top"><div><p class="eyebrow">Hydration 💧</p><p class="water-val">' + wat + ' <small>/ 8 glasses (' + watL + ' L)</small></p></div>' +
      '<div class="water-ctls"><button class="icon-btn sm" data-action="water" data-d="-1" aria-label="Remove glass">' + I.minus + '</button>' +
      '<button class="water-btn" data-action="water" data-d="1">' + I.plus + '1 glass</button></div></div>' +
      '<div class="water-bar"><i style="width:' + Math.min(100, Math.round((wat / 8) * 100)) + '%"></i></div></section>';

    html += '<section class="card week"><div class="week-row"><div class="ring-wrap">' + ring(wk.count, p.weeklyGoal, 76) + '<div class="ring-label">' + Math.min(100, Math.round((wk.count / (p.weeklyGoal || 1)) * 100)) + '%</div></div>' +
      '<div><p class="eyebrow">Weekly goal</p><p class="big">' + wk.count + '<small> / ' + p.weeklyGoal + '</small></p><p class="muted small">workouts this week</p></div></div>' +
      '<div class="week-dots">' + wk.days.map((d) => '<span class="' + (d.done ? 'done ' : '') + (d.today ? 'today' : '') + '">' + d.l + '</span>').join('') + '</div></section>';

    html += '<section class="grid2"><div class="card stat"><p class="eyebrow">Minutes</p><p class="big">' + wk.min + '<small> min</small></p><p class="muted small">this week</p></div>' +
      '<div class="card stat"><p class="eyebrow">Burned</p><p class="big">' + fmtNum(wk.kcal) + '<small> kcal</small></p><p class="muted small">this week</p></div></section>';

    html += '<section class="card word"><div class="word-body"><p class="eyebrow">English word of the day</p><p class="word-en">' + esc(word.en) + '</p>' +
      '<p class="word-fr">🇫🇷 ' + esc(word.fr) + '</p><p class="word-ex">“' + esc(word.ex) + '”</p>' +
      '<button class="btn btn-soft btn-sm" style="margin-top:12px" data-action="openQuiz">🇬🇧 Quick Quiz (+25 XP)</button></div>' +
      '<button class="icon-btn" data-action="sayWord" aria-label="Listen">' + I.sound + '</button></section>';

    const others = placeWorkouts().filter((x) => !w || x.id !== w.id);
    if (others.length) {
      html += '<h2 class="section-title">More workouts <small>' + (S.place === 'home' ? 'Home' : 'Gym') + '</small></h2><div class="hscroll">' +
        others.map((o) => {
          const e = estimate(o);
          return '<button class="card mini" data-action="start" data-id="' + o.id + '">' + slot((EX[(o.items[0] || {}).ex] || {}).anim || 'squat') +
            '<div class="mini-body"><b>' + esc(o.name) + '</b><span>' + e.min + ' min · ' + o.items.length + ' moves</span></div></button>';
        }).join('') + '</div>';
    }
    return html;
  }

  let libFilter = 'all';
  function libraryList(place, filter, action) {
    return Object.keys(EX).filter((id) => {
      const e = EX[id];
      if (place === 'home' && e.place === 'gym') return false;
      if (place === 'gym' && e.place === 'home') return false;
      return filter === 'all' || e.group === filter;
    }).map((id) => {
      const e = EX[id];
      return '<button class="card lib-item" data-action="' + action + '" data-ex="' + id + '">' + slot(e.anim) +
        '<div class="mini-body"><b>' + esc(e.name) + '</b><span>' + esc(e.muscles) + '</span></div></button>';
    }).join('');
  }

  function filterChips(current, action) {
    const f = [['all', 'All'], ['cardio', 'Cardio'], ['legs', 'Legs'], ['upper', 'Upper body'], ['core', 'Core']];
    return '<div class="chips">' + f.map((x) => '<button class="chip ' + (current === x[0] ? 'on' : '') + '" data-action="' + action + '" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  }

  function viewWorkouts() {
    const list = placeWorkouts();
    let html = '<header class="top"><div><p class="eyebrow">Your training</p><h1 class="title">Workouts</h1></div>' +
      '<button class="icon-btn accent" data-action="newWorkout" aria-label="New workout">' + I.plus + '</button></header>';
    html += placeSwitch();
    html += '<div class="wlist">' + list.map((w) => {
      const e = estimate(w);
      return '<article class="card wcard">' + slot((EX[(w.items[0] || {}).ex] || {}).anim || 'squat') +
        '<div class="wcard-body"><h3>' + esc(w.name) + '</h3>' +
        '<div class="meta"><span>' + I.clock + e.min + ' min</span><span>' + I.flame + '~' + e.kcal + ' kcal</span><span>' + w.items.length + ' moves' + ((w.rounds || 1) > 1 ? ' × ' + w.rounds : '') + '</span></div>' +
        '<div class="wcard-foot"><div class="tags">' + musclesOf(w).map((m) => '<span class="tag">' + esc(m) + '</span>').join('') + '</div>' +
        '<div class="wcard-actions"><button class="icon-btn sm" data-action="edit" data-id="' + w.id + '" aria-label="Edit">' + I.edit + '</button>' +
        '<button class="icon-btn sm accent" data-action="start" data-id="' + w.id + '" aria-label="Start">' + I.play + '</button></div></div></div></article>';
    }).join('') + '<button class="btn btn-ghost wide create-card" data-action="newWorkout">' + I.plus + 'Create a custom workout</button></div>';

    html += '<h2 class="section-title">Exercise library <small>tap to learn</small></h2>';
    html += filterChips(libFilter, 'libFilter');
    html += '<div class="lib-grid">' + libraryList(S.place, libFilter, 'exInfo') + '</div>';
    return html;
  }

  const FEEL = [{ e: '😮‍💨', l: 'Brutal' }, { e: '😅', l: 'Hard' }, { e: '🙂', l: 'Good' }, { e: '😎', l: 'Easy' }, { e: '🔥', l: 'On fire' }];
  const BADGES = [
    { icon: '🌱', name: 'First step', desc: '1 workout', test: (t) => t.total >= 1 },
    { icon: '🔥', name: 'On fire', desc: '3-day streak', test: (t) => t.best >= 3 },
    { icon: '⚡', name: 'Unstoppable', desc: '7-day streak', test: (t) => t.best >= 7 },
    { icon: '💪', name: 'Committed', desc: '10 workouts', test: (t) => t.total >= 10 },
    { icon: '🍩', name: 'Donut melter', desc: '2,000 kcal', test: (t) => t.kcal >= 2000 },
    { icon: '🏆', name: 'Beast mode', desc: '30 workouts', test: (t) => t.total >= 30 }
  ];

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
    return '<div class="heat-head"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div><div class="heat">' + cells + '</div>';
  }

  function weightChart() {
    const pts = S.weights.slice().sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
    if (pts.length < 2) return '<div class="chart-empty">Log your weight a few times to see your curve 📉</div>';
    const W = 320, H = 150, pl = 30, pr = 12, pt = 14, pb = 18;
    const goal = S.profile.goalWeight;
    const vals = pts.map((p) => p.kg).concat(goal ? [goal] : []);
    const min = Math.min.apply(null, vals) - 1, max = Math.max.apply(null, vals) + 1;
    const x = (i) => pl + (i * (W - pl - pr)) / (pts.length - 1);
    const y = (v) => pt + ((max - v) * (H - pt - pb)) / (max - min);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(p.kg).toFixed(1)).join('');
    const area = line + 'L' + x(pts.length - 1).toFixed(1) + ',' + (H - pb) + 'L' + pl + ',' + (H - pb) + 'Z';
    let g = '';
    if (goal) {
      const gy = y(goal).toFixed(1);
      g = '<line class="chart-goal" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + gy + '" y2="' + gy + '"/><text class="chart-label" x="' + (W - pr) + '" y="' + (gy - 5) + '" text-anchor="end">Goal ' + goal + ' kg</text>';
    }
    const last = pts[pts.length - 1];
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '"><defs><linearGradient id="wg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".35"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>' +
      '<text class="chart-label" x="0" y="' + (pt + 4) + '">' + max.toFixed(0) + '</text><text class="chart-label" x="0" y="' + (H - pb) + '">' + min.toFixed(0) + '</text>' +
      g + '<path d="' + area + '" fill="url(#wg)"/><path class="chart-line" d="' + line + '"/>' +
      '<circle class="chart-dot" r="4.5" cx="' + x(pts.length - 1).toFixed(1) + '" cy="' + y(last.kg).toFixed(1) + '"/>' +
      '<text class="chart-label" x="' + pl + '" y="' + H + '">' + pts[0].date.slice(5) + '</text><text class="chart-label" x="' + (W - pr) + '" y="' + H + '" text-anchor="end">' + last.date.slice(5) + '</text></svg>';
  }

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
      const d = v != null && f != null ? v - f : 0;
      const good = preferDown ? d <= 0 : d >= 0;
      const dTxt = v == null ? 'Not logged' : d === 0 ? 'Start' : (d > 0 ? '+' : '') + d.toFixed(1) + ' cm';
      return '<div class="meas-box"><p class="eyebrow">' + label + '</p><b>' + (v != null ? v.toFixed(1) : '—') + '<small>' + (v != null ? ' cm' : '') + '</small></b>' +
        '<p class="meas-delta" style="color:' + (v == null || d === 0 ? 'var(--muted)' : good ? 'var(--gym)' : 'var(--home)') + '">' + dTxt + '</p></div>';
    };

    let html = '<header class="top"><div><p class="eyebrow">Keep the fire burning</p><h1 class="title">Progress</h1></div></header>';
    html += '<section class="card stat" style="margin-bottom:12px"><div class="xp-head" style="margin-bottom:8px"><span class="xp-rank">' + rk.cur.icon + ' <b>' + rk.cur.name + '</b></span>' +
      '<span class="xp-nums">' + fmtNum(rk.xp) + (rk.next ? ' / ' + fmtNum(rk.next.min) + ' XP' : ' XP · MAX') + '</span></div>' +
      '<div class="xp-bar"><i style="width:' + rk.pct + '%"></i></div>' +
      '<p class="muted small" style="margin-top:8px">❄️ ' + (S.freezes || 0) + ' Streak Freeze' + ((S.freezes || 0) === 1 ? '' : 's') + ' available · earn +1 every level up</p></section>';

    html += '<section class="grid2"><div class="card stat"><p class="eyebrow">Streak</p><p class="big">' + st + '<small> days</small></p><p class="muted small">Best: ' + t.best + '</p></div>' +
      '<div class="card stat"><p class="eyebrow">Workouts</p><p class="big">' + t.total + '</p><p class="muted small">' + fmtNum(t.min) + ' min · ' + fmtNum(t.kcal) + ' kcal</p></div></section>';

    html += '<section class="card stat" style="margin-bottom:12px"><p class="eyebrow">Last 5 weeks</p>' + heatmap() + '</section>';

    html += '<section class="card stat" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px"><div><p class="eyebrow">Weight</p><p class="big">' + (+cur).toFixed(1) + '<small> kg</small></p></div>' +
      '<div style="text-align:right"><p class="small" style="font-weight:800;color:' + (diff <= 0 ? 'var(--gym)' : 'var(--home)') + '">' + (diff > 0 ? '+' : '') + diff.toFixed(1) + ' kg</p><p class="muted small">' + (S.profile.goalWeight ? (toGoal > 0 ? toGoal.toFixed(1) + ' kg to goal' : 'Goal reached 🎉') : '') + '</p></div></div>' +
      weightChart() +
      '<div class="weight-log"><input class="input" id="wt-input" type="number" inputmode="decimal" step="0.1" min="30" max="250" placeholder="Today\'s weight (kg)" value=""><button class="btn btn-accent" data-action="logWeight">Log</button></div></section>';

    // Body Measurements (cm)
    html += '<section class="card stat" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><p class="eyebrow">Body measurements</p><p class="muted small">' + (latestM ? 'Last: ' + latestM.date : 'Track fat loss & muscle gain') + '</p></div>' +
      '<button class="btn btn-soft btn-sm" data-action="openMeas">' + I.plus + 'Log</button></div>' +
      '<div class="meas-grid">' + mBox('Waist', 'waist', true) + mBox('Chest', 'chest', false) + mBox('Arms', 'arms', false) + mBox('Thighs', 'thighs', false) + '</div></section>';

    html += '<h2 class="section-title">Badges <small>' + BADGES.filter((b) => b.test(t)).length + '/' + BADGES.length + '</small></h2><div class="badges">' +
      BADGES.map((b) => '<div class="card badge ' + (b.test(t) ? 'got' : '') + '"><div class="em">' + b.icon + '</div><b>' + b.name + '</b><span>' + b.desc + '</span></div>').join('') + '</div>';

    html += '<h2 class="section-title">History</h2>';
    if (!S.history.length) {
      html += '<div class="card empty">Your finished workouts will show up here.<br>Go crush your first one 💪</div>';
    } else {
      html += '<div class="hist">' + S.history.slice(0, 30).map((h) => {
        const d = new Date(h.date);
        return '<div class="card hist-item"><div class="hist-em">' + (h.feeling != null ? FEEL[h.feeling].e : '✅') + '</div><div class="hist-body"><b><i class="place-dot" style="background:var(--' + h.place + ')"></i>' + esc(h.name) + '</b>' +
          '<span>' + d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + mmss(h.duration) + ' · ' + h.kcal + ' kcal</span></div>' +
          '<button class="icon-btn sm" data-action="delHist" data-id="' + h.id + '" aria-label="Delete">' + I.trash + '</button></div>';
      }).join('') + '</div>';
    }
    return html;
  }

  function viewSettings() {
    const p = S.profile, s = S.settings;
    const sw = (bind, on) => '<label class="switch"><input type="checkbox" data-bind="' + bind + '" ' + (on ? 'checked' : '') + '><i></i></label>';
    let html = '<header class="top"><div><p class="eyebrow">Make it yours</p><h1 class="title">Settings</h1></div></header>';

    html += '<h2 class="section-title" style="margin-top:4px">Profile</h2><section class="card settings-card pad">' +
      '<label class="field"><span>Name</span><input class="input" data-bind="profile.name" value="' + esc(p.name) + '"></label>' +
      '<div class="row2"><label class="field"><span>Weight (kg)</span><input class="input" type="number" step="0.1" inputmode="decimal" data-bind="profile.weight" value="' + p.weight + '"></label>' +
      '<label class="field"><span>Goal (kg)</span><input class="input" type="number" step="0.1" inputmode="decimal" data-bind="profile.goalWeight" value="' + p.goalWeight + '"></label></div>' +
      '<label class="field" style="margin:0"><span>Weekly goal (workouts)</span><input class="input" type="number" min="1" max="14" inputmode="numeric" data-bind="profile.weeklyGoal" value="' + p.weeklyGoal + '"></label></section>';

    const cStyle = s.coachStyle || 'friendly';
    html += '<h2 class="section-title">Coach</h2><section class="card settings-card">' +
      '<div class="toggle-row" style="display:block"><div style="margin-bottom:10px"><b>Spark\'s personality</b><span>How your mini coach talks to you</span></div>' +
      '<div class="seg3">' +
      '<button class="' + (cStyle === 'friendly' ? 'on' : '') + '" data-action="coachStyle" data-v="friendly">😊 Friendly</button>' +
      '<button class="' + (cStyle === 'strict' ? 'on' : '') + '" data-action="coachStyle" data-v="strict">🫡 Strict</button>' +
      '<button class="' + (cStyle === 'funny' ? 'on' : '') + '" data-action="coachStyle" data-v="funny">😂 Funny</button></div></div>' +
      '<div class="toggle-row"><div><b>Voice coach</b><span>Announces exercises, sets and rest</span></div>' + sw('settings.voice', s.voice) + '</div>' +
      '<div class="toggle-row" style="display:block"><div style="margin-bottom:10px"><b>Coach language</b><span>English is great practice 🇬🇧</span></div>' +
      '<div class="seg small ' + (s.voiceLang === 'fr' ? 'is-right' : '') + '"><button class="' + (s.voiceLang === 'en' ? 'on' : '') + '" data-action="voiceLang" data-v="en">🇬🇧 English</button><button class="' + (s.voiceLang === 'fr' ? 'on' : '') + '" data-action="voiceLang" data-v="fr">🇫🇷 Français</button><i class="seg-thumb"></i></div></div>' +
      '<div class="toggle-row" style="display:block"><div style="display:flex;justify-content:space-between"><b>Speech speed</b><span id="rate-val">' + (+s.rate).toFixed(1) + '×</span></div><input type="range" min="0.6" max="1.4" step="0.1" data-bind="settings.rate" value="' + s.rate + '"></div>' +
      '<div class="toggle-row"><div><b>Beeps</b><span>Countdown sounds 3 · 2 · 1</span></div>' + sw('settings.sounds', s.sounds) + '</div>' +
      '<div class="toggle-row"><button class="btn btn-soft wide" data-action="testVoice">' + I.sound + 'Test the coach</button></div></section>';

    html += '<h2 class="section-title">Defaults</h2><section class="card settings-card pad">' +
      '<label class="field" style="margin:0"><span>Default rest for new exercises (sec)</span><input class="input" type="number" min="0" max="300" step="5" inputmode="numeric" data-bind="settings.defaultRest" value="' + s.defaultRest + '"></label></section>';

    html += '<h2 class="section-title">Data</h2><section class="card settings-card pad" style="display:grid;gap:10px">' +
      '<p class="muted small">Everything stays private on this phone. Export a backup from time to time.</p>' +
      '<div class="row2"><button class="btn btn-soft" data-action="export">Export</button><button class="btn btn-soft" data-action="import">Import</button></div>' +
      '<button class="btn btn-soft" data-action="resetPresets">Restore default workouts</button>' +
      '<button class="btn btn-danger" data-action="eraseAll">Erase all data</button>' +
      '<input type="file" id="import-file" accept="application/json" hidden></section>';

    html += '<section class="card settings-card pad" style="margin-top:12px"><p class="eyebrow">Install on your phone</p><p class="small muted" style="margin-top:6px">iPhone: Safari → Share → <b style="color:var(--text)">Add to Home Screen</b>.<br>Android: Chrome → ⋮ → <b style="color:var(--text)">Install app</b>.<br>It works offline once installed.</p></section>';
    html += '<p class="muted small" style="text-align:center;margin-top:20px">My Health Sport v2 · built for Nathan · 2027</p>';
    return html;
  }

  const VIEWS = { today: viewToday, workouts: viewWorkouts, progress: viewProgress, settings: viewSettings };

  function render(keepScroll) {
    document.body.dataset.place = S.place;
    const v = $('#view');
    const y = window.scrollY;
    v.className = 'view';
    void v.offsetWidth;
    v.innerHTML = VIEWS[S.tab]();
    mountFigures(v);
    $$('.nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === S.tab));
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }

  /* ================= layers ================= */
  function openLayer(name, html, sheet) {
    let l = $('.layer-' + name);
    if (!l) {
      l = document.createElement('div');
      l.className = 'layer layer-' + name + (sheet ? ' sheet' : '');
      $('#layers').appendChild(l);
      requestAnimationFrame(() => requestAnimationFrame(() => l.classList.add('open')));
    }
    l.innerHTML = html;
    mountFigures(l);
    document.body.style.overflow = 'hidden';
    return l;
  }
  function closeLayer(name) {
    const l = $('.layer-' + name);
    if (!l) return;
    l.classList.remove('open');
    setTimeout(() => {
      l.remove();
      if (!$('#layers').children.length) document.body.style.overflow = '';
    }, 380);
  }

  /* ================= exercise info sheet ================= */
  function openExInfo(id) {
    const e = EX[id]; if (!e) return;
    const where = e.place === 'both' ? 'Home & Gym' : e.place === 'home' ? 'Home' : 'Gym';
    openLayer('info', '<div class="panel"><div class="grabber"></div><div class="sheet-fig">' + slot(e.anim) + '</div>' +
      '<p class="eyebrow">' + where + ' · ' + esc(e.muscles) + '</p><h2 class="hero-title" style="margin:6px 0 0">' + esc(e.name) + '</h2>' +
      '<p class="muted small">Default: ' + (e.type === 'time' ? e.value + ' seconds' : e.value + ' reps') + (e.kg ? ' · ' + e.kg + ' kg' : '') + '</p>' +
      '<ul class="cues">' + e.cues.map((c, i) => '<li><b>' + (i + 1) + '</b><span>' + esc(c) + '</span></li>').join('') + '</ul>' +
      '<div class="row2"><button class="btn btn-soft" data-action="hearEx" data-ex="' + id + '">' + I.sound + 'Listen (EN)</button><button class="btn btn-accent" data-action="closeInfo">Got it</button></div></div>', true);
  }

  /* ================= editor ================= */
  let E = null; // working copy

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
    const typeToggle = ' <button class="type-toggle" data-action="edType" data-idx="' + i + '">' + (it.type === 'time' ? 'TIME ⇄' : 'REPS ⇄') + '</button>';
    return '<div class="card ed-item"><div class="ed-top"><span class="ed-num">' + (i + 1) + '</span><div class="ed-fig">' + slot(e.anim) + '</div>' +
      '<div class="ed-name"><b>' + esc(e.name) + '</b><span>' + esc(e.muscles) + '</span></div>' +
      '<div class="ed-move"><button class="icon-btn sm" data-action="edMove" data-idx="' + i + '" data-d="-1" aria-label="Move up">' + I.up + '</button>' +
      '<button class="icon-btn sm" data-action="edMove" data-idx="' + i + '" data-d="1" aria-label="Move down">' + I.down + '</button>' +
      '<button class="icon-btn sm" data-action="edRemove" data-idx="' + i + '" aria-label="Remove">' + I.trash + '</button></div></div>' +
      '<div class="ed-controls">' +
      stepper('Sets', it.sets, '', i, 'sets') +
      stepper(it.type === 'time' ? 'Time' : 'Reps', it.value, it.type === 'time' ? 's' : '', i, 'value', typeToggle) +
      stepper('Rest', it.rest, 's', i, 'rest') +
      (e.equip ? stepper('Weight', it.kg, 'kg', i, 'kg') : '<div></div>') +
      '</div></div>';
  }

  function editorEstimate() {
    const e = estimate(E);
    return '≈ ' + e.min + ' min · ~' + e.kcal + ' kcal · ' + E.items.reduce((a, it) => a + it.sets, 0) * (E.rounds || 1) + ' sets total';
  }

  function renderEditor() {
    const y = ($('.layer-editor') || {}).scrollTop || 0;
    const html = '<div class="layer-head"><div class="layer-head-inner"><button class="icon-btn" data-action="closeEditor" aria-label="Close">' + I.back + '</button>' +
      '<h2>' + (E.__isNew ? 'New workout' : 'Edit workout') + '</h2><button class="btn btn-accent btn-sm" data-action="saveWorkout">Save</button></div></div>' +
      '<div class="layer-inner">' +
      '<label class="field"><span>Name</span><input class="input" id="ed-name" placeholder="e.g. Morning Shred" value="' + esc(E.name) + '"></label>' +
      '<div class="row2"><div class="field"><span>Workshop</span>' + placeSwitch(E.place, 'edPlace').replace('class="seg ', 'class="seg small ') + '</div>' +
      '<div class="field"><span>Rounds (circuit)</span>' + stepper('', E.rounds || 1, '×', -1, 'rounds').replace('<span class="st-label"></span>', '') + '</div></div>' +
      '<p class="muted small" id="ed-est" style="margin:-2px 0 12px">' + editorEstimate() + '</p>' +
      '<div class="ed-list">' + (E.items.length ? E.items.map(editorItem).join('') : '<div class="card empty">No exercises yet. Add your first move 👇</div>') + '</div>' +
      '<button class="btn btn-ghost wide btn-lg" data-action="openPicker">' + I.plus + 'Add exercise</button>' +
      (!E.__isNew ? '<div class="row2" style="margin-top:24px"><button class="btn btn-soft" data-action="dupWorkout">' + I.copy + 'Duplicate</button><button class="btn btn-danger" data-action="delWorkout">' + I.trash + 'Delete</button></div>' : '') +
      '</div>';
    const l = openLayer('editor', html);
    l.scrollTop = y;
    // editor colours follow the workout's workshop
    l.style.setProperty('--accent', E.place === 'gym' ? 'var(--gym)' : 'var(--home)');
    l.style.setProperty('--accent-ink', E.place === 'gym' ? '#0f1303' : '#160a05');
  }

  function edStep(btn) {
    const idx = +btn.dataset.idx, field = btn.dataset.field, d = +btn.dataset.d;
    if (idx === -1) {
      E.rounds = clamp((E.rounds || 1) + d, 1, 10);
      btn.parentElement.querySelector('output').innerHTML = E.rounds + '<small>×</small>';
    } else {
      const it = E.items[idx];
      const steps = { sets: [1, 1, 10], rest: [5, 0, 300], kg: [2.5, 0, 300] };
      let cfg = steps[field];
      if (field === 'value') cfg = it.type === 'time' ? [5, 5, 600] : [1, 1, 100];
      it[field] = clamp(Math.round((it[field] + d * cfg[0]) * 10) / 10, cfg[1], cfg[2]);
      const unit = field === 'rest' ? 's' : field === 'kg' ? 'kg' : field === 'value' && it.type === 'time' ? 's' : '';
      btn.parentElement.querySelector('output').innerHTML = it[field] + '<small>' + unit + '</small>';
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
      '<div class="layer-inner">' + filterChips(pickerFilter, 'pickFilter') + '<div class="lib-grid">' + libraryList(E.place, pickerFilter, 'pickEx') + '</div></div>');
    l.style.setProperty('--accent', E.place === 'gym' ? 'var(--gym)' : 'var(--home)');
  }

  function saveWorkout() {
    E.name = ($('#ed-name').value || '').trim() || 'My Workout';
    if (!E.items.length) { toast('Add at least one exercise'); return; }
    const w = clone(E); delete w.__isNew;
    const i = S.workouts.findIndex((x) => x.id === w.id);
    if (i >= 0) S.workouts[i] = w; else S.workouts.push(w);
    S.place = w.place;
    save();
    closeLayer('editor');
    render(true);
    toast('Workout saved ✓');
  }

  /* ================= player ================= */
  let PL = null, plTimer = null, plLast = 0, wakeLock = null;

  function buildSteps(w) {
    const steps = [];
    const R = w.rounds || 1;
    for (let r = 1; r <= R; r++) {
      w.items.forEach((it) => {
        for (let s = 1; s <= it.sets; s++) {
          steps.push({ kind: 'work', it, set: s, round: r });
          steps.push({ kind: 'rest', it, dur: it.rest });
        }
      });
    }
    steps.pop();
    return steps.filter((s) => !(s.kind === 'rest' && s.dur <= 0));
  }

  async function acquireWake() {
    try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { wakeLock = null; }
  }
  function releaseWake() { try { if (wakeLock) wakeLock.release(); } catch (e) { /* ignore */ } wakeLock = null; }
  document.addEventListener('visibilitychange', () => { if (PL && !PL.done && document.visibilityState === 'visible') acquireWake(); });

  function startWorkout(id) {
    const w = S.workouts.find((x) => x.id === id);
    if (!w || !w.items.length) { toast('Add exercises first'); return; }
    initAudio();
    PL = { w, steps: buildSteps(w), i: -1, remaining: 10, total: 10, paused: false, elapsed: 0, kcal: 0, done: false, doneSet: new Set(), lastSec: null, figKey: null, spokeHalf: false, spoke10: false, cueIdx: 0, cueT: 0 };
    document.body.dataset.place = w.place;
    openLayer('player', playerSkeleton(w));
    acquireWake();
    enterStep(-1);
    plLast = performance.now();
    clearInterval(plTimer);
    plTimer = setInterval(plTick, 200);
  }

  function playerSkeleton(w) {
    const C = 2 * Math.PI * 54;
    return '<div class="pl" data-phase="ready"><div class="pl-top"><button class="icon-btn" data-action="plQuit" aria-label="Quit">' + I.close + '</button>' +
      '<div class="pl-title"><b>' + esc(w.name) + '</b><span id="pl-elapsed">00:00</span></div>' +
      '<button class="icon-btn" data-action="plVoice" id="pl-voice" aria-label="Voice">' + (S.settings.voice ? I.sound : I.mute) + '</button></div>' +
      '<div class="pl-progress"><i id="pl-bar"></i></div>' +
      '<div class="pl-stage"><p class="pl-phase" id="pl-phase">GET READY</p><h2 class="pl-name" id="pl-name"></h2><p class="pl-sub" id="pl-sub"></p>' +
      '<div class="pl-fig" id="pl-fig"></div>' +
      '<div class="pl-count"><svg class="pl-ring" viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="54"/><circle class="fg" id="pl-ring" cx="60" cy="60" r="54" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="0"/></svg>' +
      '<div class="pl-num-wrap"><div class="pl-num" id="pl-num">10</div><div class="pl-unit" id="pl-unit">sec</div></div></div>' +
      '<p class="pl-cue" id="pl-cue"></p></div>' +
      '<div class="pl-controls"><button class="ctl" data-action="plPrev" aria-label="Previous">' + I.prev + '</button>' +
      '<button class="ctl main" id="pl-main" data-action="plMain" aria-label="Pause"></button>' +
      '<button class="ctl" data-action="plNext" aria-label="Next">' + I.next + '</button></div>' +
      '<div class="pl-extra" id="pl-extra"></div></div>';
  }

  const curStep = () => (PL.i < 0 ? { kind: 'ready' } : PL.steps[PL.i]);
  function nextWorkIndex(from) {
    for (let j = from + 1; j < PL.steps.length; j++) if (PL.steps[j].kind === 'work') return j;
    return -1;
  }

  function sayWork(st) {
    const ex = EX[st.it.ex];
    const lang = S.settings.voiceLang === 'fr' ? 'fr' : 'en';
    const setTxt = st.it.sets > 1 ? VOICE[lang].setOf.replace('{s}', st.set).replace('{n}', st.it.sets) : '';
    say(st.it.type === 'time' ? 'time' : 'reps', { name: ex.name, set: setTxt, v: st.it.value });
  }

  function enterStep(i) {
    PL.i = i;
    PL.spokeHalf = false; PL.spoke10 = false; PL.lastSec = null; PL.cueIdx = 0; PL.cueT = 0;
    const st = curStep();
    if (st.kind === 'ready') {
      PL.total = PL.remaining = 10;
      say('ready', { name: EX[PL.steps[0].it.ex].name });
    } else if (st.kind === 'work') {
      if (st.it.type === 'time') { PL.total = PL.remaining = st.it.value; } else { PL.total = PL.remaining = null; }
      beep(1320, 0.18, 0.3);
      sayWork(st);
    } else {
      PL.total = PL.remaining = st.dur;
      const nx = PL.steps[nextWorkIndex(i)];
      say('rest', { secs: st.dur, name: nx ? EX[nx.it.ex].name : '' });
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
    PL.kcal += (st.kind === 'work' ? EX[st.it.ex].met : 2) * kg * dt / 3600;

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
        if (sec <= 3 && sec > 0) beep(660, 0.1, 0.25);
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
      if (st.it.type === 'reps') txt += PL.cueIdx === 0 ? '' : '';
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
    let name = '', sub = '', figAnim, unit = 'sec';
    const R = PL.w.rounds || 1;
    if (st.kind === 'ready') {
      const ex = EX[PL.steps[0].it.ex];
      $('#pl-phase').textContent = 'GET READY';
      name = ex.name; sub = 'First exercise'; figAnim = ex.anim;
    } else if (st.kind === 'work') {
      const ex = EX[st.it.ex];
      $('#pl-phase').textContent = 'WORK';
      name = ex.name;
      sub = 'Set ' + st.set + ' of ' + st.it.sets + (R > 1 ? ' · Round ' + st.round + '/' + R : '') + (ex.equip && st.it.kg ? ' · ' + st.it.kg + ' kg' : '');
      figAnim = ex.anim;
      unit = st.it.type === 'time' ? 'sec' : 'reps';
    } else {
      const nx = PL.steps[nextWorkIndex(PL.i)];
      const ex = EX[nx.it.ex];
      $('#pl-phase').textContent = 'REST';
      name = 'Next: ' + ex.name;
      sub = 'Set ' + nx.set + ' of ' + nx.it.sets + ' · ' + valueLabel(nx.it) + (ex.equip && nx.it.kg ? ' · ' + nx.it.kg + ' kg' : '');
      figAnim = ex.anim;
    }
    $('#pl-name').textContent = name;
    $('#pl-sub').textContent = sub;
    $('#pl-unit').textContent = unit;
    if (PL.figKey !== figAnim) {
      PL.figKey = figAnim;
      const box = $('#pl-fig');
      box.innerHTML = '';
      box.appendChild(window.FIG.create(figAnim));
    }
    const fig = $('#pl-fig svg');
    if (fig) window.FIG.setFrozen(fig, PL.paused);

    const main = $('#pl-main');
    const isReps = st.kind === 'work' && st.it.type === 'reps';
    main.classList.toggle('is-done', isReps);
    main.setAttribute('aria-label', isReps ? 'Done' : PL.paused ? 'Resume' : 'Pause');
    main.innerHTML = isReps ? I.check + 'DONE' : PL.paused ? I.play : I.pause;

    const extra = $('#pl-extra');
    if (st.kind === 'rest') extra.innerHTML = '<button class="btn btn-soft btn-sm" data-action="plAdd">+15s</button><button class="btn btn-soft btn-sm" data-action="plNext">Skip rest</button>';
    else if (st.kind === 'ready') extra.innerHTML = '<button class="btn btn-soft btn-sm" data-action="plNext">Skip · Start now</button>';
    else if (isReps) extra.innerHTML = '<button class="btn btn-soft btn-sm" data-action="plMain2">' + (PL.paused ? I.play + 'Resume' : I.pause + 'Pause') + '</button>';
    else extra.innerHTML = '';
    showCue();
  }

  function updatePlayerDynamic() {
    if (!PL) return;
    const st = curStep();
    const C = 2 * Math.PI * 54;
    const num = $('#pl-num'), ringEl = $('#pl-ring'), bar = $('#pl-bar'), el = $('#pl-elapsed');
    if (!num) return;
    if (PL.remaining != null) {
      num.textContent = Math.max(0, Math.ceil(PL.remaining));
      ringEl.setAttribute('stroke-dashoffset', (C * (1 - Math.max(0, PL.remaining) / PL.total)).toFixed(1));
    } else {
      num.textContent = st.it.value;
      ringEl.setAttribute('stroke-dashoffset', '0');
    }
    el.textContent = mmss(PL.elapsed);
    bar.style.width = (PL.steps.length ? (Math.max(0, PL.i) / PL.steps.length) * 100 : 0) + '%';
  }

  function togglePause() {
    if (!PL || PL.done) return;
    PL.paused = !PL.paused;
    if (PL.paused && 'speechSynthesis' in window) speechSynthesis.cancel();
    renderPlayerStep();
  }

  function finishWorkout() {
    PL.done = true;
    clearInterval(plTimer);
    const entry = {
      id: uid(), date: new Date().toISOString(), day: dk(), workoutId: PL.w.id, name: PL.w.name, place: PL.w.place,
      duration: Math.round(PL.elapsed), kcal: Math.round(PL.kcal), sets: PL.doneSet.size, feeling: null
    };
    S.history.unshift(entry);
    const earnedXP = 100 + entry.sets * 5;
    addXP(earnedXP, true);
    completeQuest('workout');
    save();
    PL.entryId = entry.id;
    const pl = $('.pl');
    pl.dataset.phase = 'work';
    pl.innerHTML = '<div class="done"><div class="done-badge">' + I.check + '</div><p class="eyebrow">' + esc(PL.w.name) + '</p><h2>Workout<br>complete!</h2>' +
      '<p class="muted" style="margin-top:6px">Streak: ' + streak() + ' day' + (streak() === 1 ? '' : 's') + ' 🔥 · <b style="color:var(--accent)">+' + earnedXP + ' XP</b></p>' +
      '<div class="done-stats"><div class="card"><p class="eyebrow">Time</p><p class="big">' + mmss(entry.duration) + '</p></div>' +
      '<div class="card"><p class="eyebrow">Kcal</p><p class="big">' + entry.kcal + '</p></div>' +
      '<div class="card"><p class="eyebrow">Sets</p><p class="big">' + entry.sets + '</p></div></div>' +
      '<p class="eyebrow">How did it feel?</p><div class="feel">' + FEEL.map((f, i) => '<button data-action="feel" data-v="' + i + '">' + f.e + '<span>' + f.l + '</span></button>').join('') + '</div>' +
      '<button class="btn btn-soft wide" style="margin-bottom:10px" data-action="openQuiz">🇬🇧 Quick English Quiz (+25 XP)</button>' +
      '<button class="btn btn-accent btn-lg wide" data-action="plClose">Finish</button></div>';
    fanfare();
    say('done');
    confetti();
    releaseWake();
  }

  /* ================= V2: English Mini-Quiz sheet ================= */
  let QZ = null;
  function openQuiz() {
    const pool = WORDS.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    const qs = pool.map((w) => {
      const wrongs = WORDS.filter((x) => x.en !== w.en).sort(() => Math.random() - 0.5).slice(0, 2);
      const opts = [w, wrongs[0], wrongs[1]].sort(() => Math.random() - 0.5);
      return { w, opts };
    });
    QZ = { qs, i: 0, score: 0, locked: false };
    renderQuiz();
  }

  function renderQuiz() {
    if (!QZ) return;
    if (QZ.i >= QZ.qs.length) {
      const pts = QZ.score === 3 ? 25 : QZ.score * 8;
      if (pts > 0) addXP(pts, false);
      completeQuest('english');
      openLayer('quiz', '<div class="panel" style="text-align:center"><div class="grabber"></div>' +
        '<p class="eyebrow">English Mini-Quiz</p><h2 class="hero-title" style="margin:8px 0">' + QZ.score + ' / 3</h2>' +
        '<p class="muted">' + (QZ.score === 3 ? 'Perfect score! 🔥' : 'Nice practice! Keep learning.') + (pts ? ' <b>+' + pts + ' XP</b>' : '') + '</p>' +
        '<button class="btn btn-accent btn-lg wide" style="margin-top:20px" data-action="closeQuiz">Awesome</button></div>', true);
      if (QZ.score === 3) confetti();
      return;
    }
    const cur = QZ.qs[QZ.i];
    const dots = QZ.qs.map((_, idx) => '<span class="' + (idx <= QZ.i ? 'on' : '') + '"></span>').join('');
    openLayer('quiz', '<div class="panel"><div class="grabber"></div><div class="quiz-dots">' + dots + '</div>' +
      '<p class="eyebrow" style="text-align:center">What does this mean in French?</p>' +
      '<p class="quiz-word">' + esc(cur.w.en) + '</p>' +
      '<p class="muted small" style="text-align:center;font-style:italic">“' + esc(cur.w.ex) + '”</p>' +
      '<div class="quiz-choices">' + cur.opts.map((o, idx) => '<button class="quiz-opt" data-action="quizPick" data-idx="' + idx + '">' + esc(o.fr) + '</button>').join('') + '</div>' +
      '<button class="btn btn-soft wide" data-action="quizHear">' + I.sound + 'Listen (EN)</button></div>', true);
  }

  /* ================= V2: Body Measurements sheet ================= */
  function openMeasurements() {
    const ms = S.measurements.slice().sort((a, b) => a.date.localeCompare(b.date));
    const last = ms.length ? ms[ms.length - 1] : {};
    openLayer('meas', '<div class="panel"><div class="grabber"></div>' +
      '<p class="eyebrow">Body measurements</p><h2 class="hero-title" style="margin:4px 0 14px">Log today (cm)</h2>' +
      '<div class="row2"><label class="field"><span>Waist (cm)</span><input class="input" id="m-waist" type="number" step="0.1" inputmode="decimal" placeholder="88" value="' + (last.waist || '') + '"></label>' +
      '<label class="field"><span>Chest (cm)</span><input class="input" id="m-chest" type="number" step="0.1" inputmode="decimal" placeholder="98" value="' + (last.chest || '') + '"></label></div>' +
      '<div class="row2"><label class="field"><span>Arms (cm)</span><input class="input" id="m-arms" type="number" step="0.1" inputmode="decimal" placeholder="34" value="' + (last.arms || '') + '"></label>' +
      '<label class="field"><span>Thighs (cm)</span><input class="input" id="m-thighs" type="number" step="0.1" inputmode="decimal" placeholder="56" value="' + (last.thighs || '') + '"></label></div>' +
      '<div class="row2" style="margin-top:8px"><button class="btn btn-soft" data-action="closeMeas">Cancel</button><button class="btn btn-accent" data-action="saveMeas">Save (+15 XP)</button></div></div>', true);
  }

  function closePlayer() {
    clearInterval(plTimer);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    releaseWake();
    PL = null;
    closeLayer('player');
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

  /* ================= onboarding ================= */
  function openOnboarding() {
    openLayer('onb', '<div class="layer-inner"><div class="onb-hero"><div class="onb-fig">' + slot('jack') + '</div>' +
      '<p class="eyebrow">My Health Sport</p><h1>New year.<br><em>New you.</em></h1><p>Burn fat, build muscle, learn English.<br>Let\'s set up your coach.</p></div>' +
      '<div class="card settings-card pad" style="margin-top:14px">' +
      '<label class="field"><span>Your name</span><input class="input" id="onb-name" value="' + esc(S.profile.name) + '"></label>' +
      '<div class="row2"><label class="field"><span>Weight (kg)</span><input class="input" id="onb-w" type="number" step="0.1" inputmode="decimal" placeholder="80"></label>' +
      '<label class="field"><span>Goal (kg)</span><input class="input" id="onb-g" type="number" step="0.1" inputmode="decimal" placeholder="72"></label></div>' +
      '<label class="field"><span>Workouts per week</span><input class="input" id="onb-f" type="number" min="1" max="14" inputmode="numeric" value="4"></label>' +
      '<div class="field" style="margin:0"><span>Where do you train right now?</span>' + placeSwitch(S.place, 'onbPlace').replace('class="seg ', 'class="seg small ') + '</div></div>' +
      '<button class="btn btn-accent btn-lg wide" style="margin-top:14px" data-action="finishOnb">Let\'s go ' + I.next + '</button></div>');
  }

  /* ================= actions ================= */
  const A = {
    tab: (el) => { S.tab = el.dataset.tab; save(); render(); },
    place: (el) => { if (S.place === el.dataset.v) return; S.place = el.dataset.v; save(); render(true); },
    start: (el) => startWorkout(el.dataset.id),
    edit: (el) => openEditor(el.dataset.id),
    newWorkout: () => openEditor(null),
    exInfo: (el) => openExInfo(el.dataset.ex),
    closeInfo: () => closeLayer('info'),
    hearEx: (el) => { const e = EX[el.dataset.ex]; speak(e.name + '. ' + e.cues.join(' '), 'en', true); },
    sayWord: () => { const w = wordOfDay(); speak(w.en + '. ' + w.ex, 'en', true); completeQuest('english'); render(true); },
    libFilter: (el) => { libFilter = el.dataset.v; render(true); },

    // V2: coach, water, quiz, measurements
    toggleCoachTr: () => { showCoachFr = !showCoachFr; render(true); },
    sayCoach: () => { const cs = coachState(); speak(cs.en, 'en', true); },
    coachStyle: (el) => { S.settings.coachStyle = el.dataset.v; save(); render(true); toast('Spark updated ✨'); },
    water: (el) => {
      const day = dk();
      const next = clamp((S.water[day] || 0) + (+el.dataset.d), 0, 20);
      S.water[day] = next;
      if (next >= 8) completeQuest('water');
      save();
      render(true);
    },
    openQuiz: () => openQuiz(),
    quizHear: () => { if (QZ && QZ.qs[QZ.i]) { const w = QZ.qs[QZ.i].w; speak(w.en + '. ' + w.ex, 'en', true); } },
    quizPick: (el) => {
      if (!QZ || QZ.locked) return;
      QZ.locked = true;
      const cur = QZ.qs[QZ.i];
      const idx = +el.dataset.idx;
      const ok = cur.opts[idx].en === cur.w.en;
      if (ok) { QZ.score++; el.classList.add('ok'); beep(880, 0.12, 0.22); }
      else {
        el.classList.add('bad');
        beep(320, 0.16, 0.2);
        const rightIdx = cur.opts.findIndex((o) => o.en === cur.w.en);
        const btns = $$('.quiz-opt');
        if (btns[rightIdx]) btns[rightIdx].classList.add('ok');
      }
      setTimeout(() => { QZ.i++; QZ.locked = false; renderQuiz(); }, 850);
    },
    closeQuiz: () => { QZ = null; closeLayer('quiz'); if (!PL) render(true); },
    openMeas: () => openMeasurements(),
    closeMeas: () => closeLayer('meas'),
    saveMeas: () => {
      const val = (id) => { const v = parseFloat($(id).value); return v > 10 && v < 250 ? Math.round(v * 10) / 10 : null; };
      const entry = { date: dk(), waist: val('#m-waist'), chest: val('#m-chest'), arms: val('#m-arms'), thighs: val('#m-thighs') };
      if (!entry.waist && !entry.chest && !entry.arms && !entry.thighs) { toast('Enter at least one value'); return; }
      S.measurements = S.measurements.filter((m) => m.date !== entry.date);
      S.measurements.push(entry);
      const lv = addXP(15, false);
      save();
      closeLayer('meas');
      render(true);
      if (!lv) toast('Measurements saved! +15 XP ✓');
    },

    // editor
    closeEditor: () => closeLayer('editor'),
    edPlace: (el) => { E.name = $('#ed-name').value; E.place = el.dataset.v; renderEditor(); },
    edStep: (el) => edStep(el),
    edType: (el) => {
      E.name = $('#ed-name').value;
      const it = E.items[+el.dataset.idx];
      it.type = it.type === 'time' ? 'reps' : 'time';
      it.value = it.type === 'time' ? 30 : 12;
      renderEditor();
    },
    edMove: (el) => {
      E.name = $('#ed-name').value;
      const i = +el.dataset.idx, j = i + (+el.dataset.d);
      if (j < 0 || j >= E.items.length) return;
      const t = E.items[i]; E.items[i] = E.items[j]; E.items[j] = t;
      renderEditor();
    },
    edRemove: (el) => { E.name = $('#ed-name').value; E.items.splice(+el.dataset.idx, 1); renderEditor(); },
    openPicker: () => { E.name = $('#ed-name').value; openPicker(); },
    closePicker: () => closeLayer('picker'),
    pickFilter: (el) => { pickerFilter = el.dataset.v; renderPicker(); },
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
      E.name = $('#ed-name').value;
      const w = clone(E); delete w.__isNew; w.id = uid(); w.name = (E.name || 'Workout') + ' (copy)';
      S.workouts.push(w); save(); closeLayer('editor'); render(true); toast('Duplicated ✓');
    },
    delWorkout: () => {
      if (!confirm('Delete "' + E.name + '"?')) return;
      S.workouts = S.workouts.filter((w) => w.id !== E.id); save(); closeLayer('editor'); render(true); toast('Deleted');
    },

    // player
    plMain: () => {
      const st = curStep();
      if (st.kind === 'work' && st.it.type === 'reps') plNext(); else togglePause();
    },
    plMain2: () => togglePause(),
    plNext: () => plNext(),
    plPrev: () => plPrev(),
    plAdd: () => { if (PL && PL.remaining != null) { PL.remaining += 15; PL.total += 15; updatePlayerDynamic(); } },
    plVoice: (el) => {
      S.settings.voice = !S.settings.voice; save();
      el.innerHTML = S.settings.voice ? I.sound : I.mute;
      if (!S.settings.voice && 'speechSynthesis' in window) speechSynthesis.cancel();
      toast(S.settings.voice ? 'Coach voice on' : 'Coach voice off');
    },
    plQuit: () => {
      if (PL && !PL.done && PL.elapsed > 5 && !confirm('End this workout? It won\'t be saved.')) return;
      closePlayer();
    },
    plClose: () => closePlayer(),
    feel: (el) => {
      const h = S.history.find((x) => x.id === PL.entryId);
      if (h) { h.feeling = +el.dataset.v; save(); }
      $$('.feel button').forEach((b) => b.classList.toggle('on', b === el));
    },

    // progress
    logWeight: () => {
      const v = parseFloat($('#wt-input').value);
      if (!v || v < 30 || v > 250) { toast('Enter a valid weight'); return; }
      const day = dk();
      S.weights = S.weights.filter((w) => w.date !== day);
      S.weights.push({ date: day, kg: Math.round(v * 10) / 10 });
      S.profile.weight = Math.round(v * 10) / 10;
      const lv = addXP(15, false);
      save(); render(true); if (!lv) toast('Weight logged! +15 XP ✓');
    },
    delHist: (el) => {
      if (!confirm('Delete this workout from history?')) return;
      S.history = S.history.filter((h) => h.id !== el.dataset.id); save(); render(true);
    },

    // settings
    voiceLang: (el) => { S.settings.voiceLang = el.dataset.v; save(); render(true); },
    testVoice: () => { initAudio(); const l = S.settings.voiceLang; speak(VOICE[l].test.replace('{user}', S.profile.name), l, true); },
    export: () => {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'my-health-sport-backup-' + dk() + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    import: () => $('#import-file').click(),
    resetPresets: () => {
      if (!confirm('Restore the 6 default workouts? Your custom workouts are kept.')) return;
      const ids = PRESETS.map((p) => p.id);
      S.workouts = clone(PRESETS).concat(S.workouts.filter((w) => ids.indexOf(w.id) < 0));
      save(); toast('Default workouts restored');
    },
    eraseAll: () => {
      if (!confirm('Erase ALL data (history, weights, workouts)? This cannot be undone.')) return;
      localStorage.removeItem(KEY); S = defaults(); render(); openOnboarding();
    },

    // onboarding
    onbPlace: (el) => {
      S.place = el.dataset.v;
      document.body.dataset.place = S.place;
      const seg = el.parentElement;
      seg.className = 'seg small is-' + S.place;
      $$('button', seg).forEach((b) => b.classList.toggle('on', b === el));
    },
    finishOnb: () => {
      const n = $('#onb-name').value.trim(), w = parseFloat($('#onb-w').value), g = parseFloat($('#onb-g').value), f = parseInt($('#onb-f').value, 10);
      if (n) S.profile.name = n;
      if (w) { S.profile.weight = w; S.weights = [{ date: dk(), kg: w }]; }
      if (g) S.profile.goalWeight = g;
      if (f) S.profile.weeklyGoal = clamp(f, 1, 14);
      S.onboarded = true;
      save();
      initAudio();
      closeLayer('onb');
      render();
      setTimeout(() => speak(S.settings.voiceLang === 'fr' ? 'Bienvenue ' + S.profile.name + ' ! On y va.' : 'Welcome, ' + S.profile.name + '! Let\'s get to work.', S.settings.voiceLang, false), 300);
    }
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (el && A[el.dataset.action]) { A[el.dataset.action](el, e); return; }
    // tap outside a sheet panel closes it
    if (e.target.classList && e.target.classList.contains('sheet')) {
      if (e.target.classList.contains('layer-info')) closeLayer('info');
      else if (e.target.classList.contains('layer-meas')) closeLayer('meas');
      else if (e.target.classList.contains('layer-quiz')) { QZ = null; closeLayer('quiz'); }
    }
  });

  function setPath(path, val) {
    const [a, b] = path.split('.');
    S[a][b] = val;
  }
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.bind === 'settings.rate') { $('#rate-val').textContent = (+el.value).toFixed(1) + '×'; }
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'import-file' && el.files && el.files[0]) {
      const r = new FileReader();
      r.onload = () => {
        try {
          const data = JSON.parse(r.result);
          if (!data || !Array.isArray(data.workouts)) throw new Error('bad');
          localStorage.setItem(KEY, JSON.stringify(data)); S = load(); save(); render(); toast('Backup imported ✓');
        } catch (err) { toast('Invalid backup file'); }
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
    setPath(el.dataset.bind, v);
    save();
  });

  /* ================= boot ================= */
  document.body.dataset.place = S.place;
  checkAutoFreeze();
  render();
  if (!S.onboarded) openOnboarding();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();

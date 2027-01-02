/* My Health Sport — state persistence, migrations & backup validation */
(function () {
  'use strict';

  var KEY = 'mhs.v1';
  var lastSaveWarnAt = 0;

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function defaults(opts) {
    opts = opts || {};
    var presets = Array.isArray(opts.presets) ? opts.presets : (window.PRESETS || []);
    var lang = opts.lang || (window.I18N && window.I18N.lang) || 'en';
    var units = opts.units || (window.UNITS && typeof window.UNITS.detect === 'function' ? window.UNITS.detect() : 'metric');
    return {
      onboarded: false,
      tab: 'today',
      place: 'home',
      profile: { name: '', weight: 75, goalWeight: 70, weeklyGoal: 4, height: 175, age: 25, sex: 'unspecified', bio: '', avatar: '', goalType: 'fit', level: 'intermediate', equipment: 'bodyweight', waterGoal: 8, waterGoalAuto: true },
      settings: { voice: true, voiceMode: 'ai', lang: lang, voiceLang: lang, voiceName: '', rate: 1, sounds: true, haptics: true, defaultRest: 45, restAuto: true, coachStyle: 'friendly', musicUrl: '', musicSource: '', spotifyUrl: '', youtubeUrl: '', musicVol: 0.8, musicWaves: true, theme: 'default', outfit: 'none', reminderTime: '', proMode: false, figStyle: 'anatomy', units: units, sparkFab: true, sparkFabPos: null, sparkAiUrl: '', sparkAiKey: '', devHash: '', autoCloudBackup: true },
      workouts: clone(presets),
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
      tourSeen: false,
      v3PresetsAdded: true,
      v58PresetsAdded: true
    };
  }

  function load(opts) {
    opts = opts || {};
    var presets = Array.isArray(opts.presets) ? opts.presets : (window.PRESETS || []);
    var d = defaults(opts);
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s === 'object') {
        var out = Object.assign(d, s, {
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
        if (out.profile.equipment !== 'bodyweight' && out.profile.equipment !== 'dumbbells' && out.profile.equipment !== 'gym') {
          out.profile.equipment = out.place === 'gym' ? 'gym' : 'bodyweight';
        }
        var st = out.settings;
        st.proMode = !!st.proMode;
        st.haptics = st.haptics !== false;
        st.restAuto = st.restAuto !== false;
        st.autoCloudBackup = st.autoCloudBackup !== false;
        st.sparkFab = st.sparkFab !== false;
        if (!st.sparkFabPos || typeof st.sparkFabPos !== 'object' || (st.sparkFabPos.side !== 'left' && st.sparkFabPos.side !== 'right') || !Number.isFinite(Number(st.sparkFabPos.y))) {
          st.sparkFabPos = null;
        }
        if (st.figStyle !== 'classic' && st.figStyle !== 'anatomy') st.figStyle = 'anatomy';
        if (st.units !== 'metric' && st.units !== 'imperial') {
          st.units = opts.units || (window.UNITS && typeof window.UNITS.detect === 'function' ? window.UNITS.detect() : 'metric');
        }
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
          var haveV3 = new Set(out.workouts.map(function (w) { return w.id; }));
          presets.forEach(function (pr) { if (!haveV3.has(pr.id)) out.workouts.push(clone(pr)); });
          out.v3PresetsAdded = true;
        }
        if (!s.v58PresetsAdded && Array.isArray(out.workouts)) {
          var haveV58 = new Set(out.workouts.map(function (w) { return w.id; }));
          presets.forEach(function (pr) { if (!haveV58.has(pr.id)) out.workouts.push(clone(pr)); });
          var legacyUpper = out.workouts.find(function (w) { return w.id === 'home-upper'; });
          var freshUpper = presets.find(function (w) { return w.id === 'home-upper'; });
          if (legacyUpper && freshUpper && Array.isArray(legacyUpper.items)) {
            var sig = legacyUpper.items.map(function (it) { return it.ex; }).join(',');
            if (sig === 'pushup,chair-dip,mountain-climber,plank') {
              legacyUpper.items = clone(freshUpper.items);
            }
          }
          out.v58PresetsAdded = true;
        }
        return out;
      }
    } catch (e) { /* ignore corrupt JSON */ }
    d.settings.musicSource = 'local';
    return d;
  }

  function save(state, onQuotaError) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      var now = Date.now();
      if (now - lastSaveWarnAt > 15000) {
        lastSaveWarnAt = now;
        if (typeof onQuotaError === 'function') {
          try { onQuotaError(e); } catch (err) { /* ignore */ }
        }
      }
      return false;
    }
  }

  function validateBackup(data) {
    return !!(
      data &&
      typeof data === 'object' &&
      Array.isArray(data.workouts) &&
      data.workouts.every(function (w) {
        return w && typeof w === 'object' && Array.isArray(w.items);
      })
    );
  }

  function restoreBackup(data, opts) {
    if (!validateBackup(data)) return null;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      return load(opts);
    } catch (e) {
      return null;
    }
  }

  window.MHS_STORE = {
    KEY: KEY,
    defaults: defaults,
    load: load,
    save: save,
    validateBackup: validateBackup,
    restoreBackup: restoreBackup
  };
})();

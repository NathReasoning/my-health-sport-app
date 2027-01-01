/* My Health Sport — V3.15: Bonus Flash Challenges & Pro Interval Timers */
(function () {
  'use strict';

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  var CHALLENGES = [
    {
      id: 'squat-200',
      icon: 'flameDt',
      anim: 'squat',
      group: 'legs',
      type: 'reps',
      name: { en: '200 Squats Challenge', fr: 'Défi 200 Squats' },
      short: { en: '200 Squats', fr: '200 Squats' },
      tiers: [100, 150, 200],
      defaultTier: 200,
      increments: [5, 10, 20, 25],
      xp: 150,
      kcalPerUnit: 0.42,
      baseFatigue: { legs: 82, core: 18 },
      desc: {
        en: 'Break into sets at your pace. Heavy leg & glute load.',
        fr: 'Découpe en séries à ton rythme. Grosse charge jambes & fessiers.'
      }
    },
    {
      id: 'pushup-100',
      icon: 'muscle',
      anim: 'pushup',
      group: 'upper',
      type: 'reps',
      name: { en: '100 Push-ups Challenge', fr: 'Défi 100 Pompes' },
      short: { en: '100 Push-ups', fr: '100 Pompes' },
      tiers: [50, 75, 100],
      defaultTier: 100,
      increments: [5, 10, 15, 20],
      xp: 150,
      kcalPerUnit: 0.48,
      baseFatigue: { chest: 80, arms: 58, shoulders: 46, core: 20 },
      desc: {
        en: 'Upper-body endurance blast. Rest anytime between sets.',
        fr: 'Endurance haut du corps. Prends des pauses entre tes séries.'
      }
    },
    {
      id: 'plank-300',
      icon: 'shield',
      anim: 'plank',
      group: 'core',
      type: 'time',
      name: { en: '5-Min Plank Challenge', fr: 'Défi Planche 5 min' },
      short: { en: '5-Min Plank', fr: 'Planche 5 min' },
      tiers: [120, 180, 300],
      defaultTier: 300,
      xp: 140,
      kcalPerUnit: 0.08,
      baseFatigue: { core: 78, shoulders: 36, back: 24 },
      desc: {
        en: 'Cumulative hold timer — pause and resume as needed.',
        fr: 'Chrono cumulatif — mets en pause et reprends quand tu veux.'
      }
    },
    {
      id: 'burpee-100',
      icon: 'boltDt',
      anim: 'burpee',
      group: 'cardio',
      type: 'reps',
      name: { en: '100 Burpees Challenge', fr: 'Défi 100 Burpees' },
      short: { en: '100 Burpees', fr: '100 Burpees' },
      tiers: [40, 70, 100],
      defaultTier: 100,
      increments: [5, 10, 15, 20],
      xp: 180,
      kcalPerUnit: 0.95,
      baseFatigue: { legs: 68, chest: 55, shoulders: 52, arms: 38, core: 48 },
      desc: {
        en: 'Full-body conditioning test. Intense cardio & power.',
        fr: 'Test complet du corps. Cardio intense et explosivité.'
      }
    },
    {
      id: 'wallsit-300',
      icon: 'target',
      anim: 'wallsit',
      group: 'legs',
      type: 'time',
      name: { en: '5-Min Wall Sit', fr: 'Chaise 5 min' },
      short: { en: '5-Min Wall Sit', fr: 'Chaise 5 min' },
      tiers: [120, 180, 300],
      defaultTier: 300,
      xp: 140,
      kcalPerUnit: 0.09,
      baseFatigue: { legs: 76, core: 20 },
      desc: {
        en: 'Cumulative isometric quad burn against the wall.',
        fr: 'Gainage cuisses cumulatif dos au mur.'
      }
    }
  ];

  var TIMERS = [
    {
      id: 'tabata',
      icon: 'flameDt',
      name: { en: 'Tabata', fr: 'Tabata' },
      sub: { en: '20s / 10s × 8', fr: '20s / 10s × 8' },
      defaults: { work: 20, rest: 10, rounds: 8, focus: 'cardio' }
    },
    {
      id: 'emom',
      icon: 'timer',
      name: { en: 'EMOM', fr: 'EMOM' },
      sub: { en: 'Every Min', fr: 'Chaque min' },
      defaults: { work: 60, rest: 0, rounds: 10, focus: 'full' }
    },
    {
      id: 'amrap',
      icon: 'repeat',
      name: { en: 'AMRAP', fr: 'AMRAP' },
      sub: { en: 'Max Rounds', fr: 'Max Tours' },
      defaults: { work: 600, rest: 0, rounds: 1, focus: 'full' }
    }
  ];

  var TIMER_FOCUSES = {
    full: { en: 'Full body', fr: 'Corps entier', weights: { legs: 0.65, chest: 0.5, back: 0.45, shoulders: 0.5, arms: 0.4, core: 0.55 } },
    legs: { en: 'Legs', fr: 'Jambes', weights: { legs: 1.0, core: 0.25 } },
    upper: { en: 'Upper body', fr: 'Haut du corps', weights: { chest: 0.75, back: 0.6, shoulders: 0.7, arms: 0.65 } },
    core: { en: 'Core', fr: 'Gainage', weights: { core: 1.0, back: 0.3, shoulders: 0.25 } },
    cardio: { en: 'Cardio', fr: 'Cardio', weights: { legs: 0.65, core: 0.35, shoulders: 0.25 } }
  };

  function getChallenge(id) {
    return CHALLENGES.find(function (c) { return c.id === id; }) || null;
  }

  function getTimer(id) {
    return TIMERS.find(function (t) { return t.id === id; }) || TIMERS[0];
  }

  function primaryZoneOf(ch) {
    if (!ch || !ch.baseFatigue) return null;
    var best = null;
    var bestV = -1;
    Object.keys(ch.baseFatigue).forEach(function (k) {
      if (ch.baseFatigue[k] > bestV) {
        bestV = ch.baseFatigue[k];
        best = k;
      }
    });
    return best;
  }

  function recommendedTier(ch, rec, level) {
    if (!ch || !Array.isArray(ch.tiers) || !ch.tiers.length) return 100;
    var pz = primaryZoneOf(ch);
    var r = (pz && rec && rec.zones && rec.zones[pz]) ? rec.zones[pz].readiness : 100;
    if (r < 55 || level === 'beginner') return ch.tiers[0];
    if (level === 'intermediate') return ch.tiers[Math.min(1, ch.tiers.length - 1)];
    return ch.tiers[ch.tiers.length - 1];
  }

  function challengeFatigue(ch, completedAmount) {
    var out = {};
    if (!ch || !ch.baseFatigue || !completedAmount || completedAmount <= 0) return out;
    var ratio = clamp(completedAmount / (ch.defaultTier || 1), 0.2, 1.15);
    Object.keys(ch.baseFatigue).forEach(function (z) {
      var v = clamp(Math.round(ch.baseFatigue[z] * ratio), 1, 88);
      if (v > 0) out[z] = v;
    });
    return out;
  }

  function timerFatigue(mode, focusId, activeSec) {
    var out = {};
    var f = TIMER_FOCUSES[focusId] || TIMER_FOCUSES.full;
    if (!activeSec || activeSec <= 0) return out;
    var mult = clamp(activeSec / 600, 0.25, 1.1) * (mode === 'tabata' ? 1.15 : 1.0);
    Object.keys(f.weights).forEach(function (z) {
      var v = clamp(Math.round(f.weights[z] * 56 * mult), 1, 75);
      if (v > 0) out[z] = v;
    });
    return out;
  }

  window.BONUS = {
    CHALLENGES: CHALLENGES,
    TIMERS: TIMERS,
    TIMER_FOCUSES: TIMER_FOCUSES,
    getChallenge: getChallenge,
    getTimer: getTimer,
    primaryZoneOf: primaryZoneOf,
    recommendedTier: recommendedTier,
    challengeFatigue: challengeFatigue,
    timerFatigue: timerFatigue
  };
})();

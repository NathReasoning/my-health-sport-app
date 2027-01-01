/* My Health Sport — V3.20: Badges 2.0 (30 tiered badges: Bronze / Silver / Gold / Titanium) */
(function () {
  'use strict';

  var TIERS = {
    bronze:   { en: 'Bronze',   fr: 'Bronze',   order: 1 },
    silver:   { en: 'Silver',   fr: 'Argent',   order: 2 },
    gold:     { en: 'Gold',     fr: 'Or',       order: 3 },
    titanium: { en: 'Titanium', fr: 'Titane',   order: 4 }
  };

  var CATS = [
    { id: 'all',         en: 'All',         fr: 'Tous' },
    { id: 'consistency', en: 'Consistency', fr: 'Régularité' },
    { id: 'volume',      en: 'Volume',      fr: 'Volume' },
    { id: 'strength',    en: 'Strength',    fr: 'Force' },
    { id: 'cardio',      en: 'Cardio',      fr: 'Cardio' },
    { id: 'mastery',     en: 'Mastery',     fr: 'Maîtrise' }
  ];

  function computeMetrics(state, totalsObj) {
    state = state || {};
    totalsObj = totalsObj || { total: 0, min: 0, kcal: 0, best: 0 };
    var hist = Array.isArray(state.history) ? state.history : [];
    var totalVolKg = 0;
    var machineCount = 0;
    var machineSet = {};
    var earlyCount = 0;
    var weekendCount = 0;

    hist.forEach(function (h) {
      if (!h) return;
      totalVolKg += Number(h.volume) || 0;
      if (h.kind === 'machine' || h.machineId) {
        machineCount++;
        if (h.machineId) machineSet[h.machineId] = true;
      }
      if (h.date) {
        var d = new Date(h.date);
        if (!isNaN(d.getTime())) {
          if (d.getHours() < 8) earlyCount++;
          var dw = d.getDay();
          if (dw === 0 || dw === 6) weekendCount++;
        }
      }
    });

    var prCount = state.prs ? Object.keys(state.prs).length : 0;
    var chCount = state.challenges ? Object.keys(state.challenges).length : 0;
    var customProgCount = Array.isArray(state.customPrograms) ? state.customPrograms.length : 0;
    var waterGoal = (state.profile && state.profile.waterGoal) || 8;
    var waterDays = 0;
    if (state.water && typeof state.water === 'object') {
      Object.keys(state.water).forEach(function (k) {
        if ((Number(state.water[k]) || 0) >= waterGoal) waterDays++;
      });
    }

    return {
      total: totalsObj.total || hist.length,
      min: totalsObj.min || 0,
      kcal: totalsObj.kcal || 0,
      best: totalsObj.best || 0,
      volKg: Math.round(totalVolKg),
      prCount: prCount,
      machineCount: machineCount,
      uniqueMachines: Object.keys(machineSet).length,
      earlyCount: earlyCount,
      weekendCount: weekendCount,
      chCount: chCount,
      customProgCount: customProgCount,
      waterDays: waterDays,
      xp: Number(state.xp) || 0
    };
  }

  function b(id, cat, tier, icon, enName, frName, enDesc, frDesc, metric, target) {
    return {
      id: id,
      cat: cat,
      tier: tier,
      icon: icon,
      name: { en: enName, fr: frName },
      desc: { en: enDesc, fr: frDesc },
      metric: metric,
      target: target
    };
  }

  var LIST = [
    // Consistency (7)
    b('first_step',      'consistency', 'bronze',   'sprout',    'First Step',       'Premier pas',       '1 workout',           '1 séance',             'total',        1),
    b('streak_3',        'consistency', 'bronze',   'flameDt',   'On Fire',          'En feu',            '3-day streak',        'Série de 3 j',         'best',         3),
    b('streak_7',        'consistency', 'silver',   'boltDt',    'Unstoppable',      'Inarrêtable',       '7-day streak',        'Série de 7 j',         'best',         7),
    b('streak_14',       'consistency', 'gold',     'shield',    'Iron Habit',       'Habitude de fer',   '14-day streak',       'Série de 14 j',        'best',         14),
    b('streak_30',       'consistency', 'titanium', 'crown',     'Legend Streak',    'Série légendaire',  '30-day streak',       'Série de 30 j',        'best',         30),
    b('early_bird',      'consistency', 'bronze',   'compass',   'Early Bird',       'Lève-tôt',          'Train before 8 AM',   'Séance avant 8 h',     'earlyCount',   1),
    b('weekend_warrior', 'consistency', 'silver',   'calendar',  'Weekend Warrior',  'Guerrier week-end', '4 weekend sessions',  '4 séances week-end',   'weekendCount', 4),

    // Volume & Calories (7)
    b('sessions_10',     'volume',      'bronze',   'muscle',    'Committed',        'Engagé',            '10 workouts',         '10 séances',           'total',        10),
    b('sessions_25',     'volume',      'silver',   'award',     'Consistent',       'Régulier',          '25 workouts',         '25 séances',           'total',        25),
    b('sessions_50',     'volume',      'gold',     'trophy',    'Dedicated',        'Déterminé',         '50 workouts',         '50 séances',           'total',        50),
    b('sessions_100',    'volume',      'titanium', 'star',      'Centurion',        'Centurion',         '100 workouts',        '100 séances',          'total',        100),
    b('kcal_2k',         'volume',      'bronze',   'flame',     'Spark Ignited',    'Étincelle',         '2,000 kcal burned',   '2 000 kcal brûlées',   'kcal',         2000),
    b('kcal_10k',        'volume',      'gold',     'flameDt',   'Furnace',          'Fournaise',         '10,000 kcal burned',  '10 000 kcal brûlées',  'kcal',         10000),
    b('kcal_25k',        'volume',      'titanium', 'rocket',    'Solar Burn',       'Fusion solaire',    '25,000 kcal burned',  '25 000 kcal brûlées',  'kcal',         25000),

    // Strength (6)
    b('tonnage_1t',      'strength',    'bronze',   'barbell',   'First Ton',        'Première tonne',    '1,000 kg lifted',     '1 t soulevée',         'volKg',        1000),
    b('tonnage_5t',      'strength',    'silver',   'barbell',   'Iron Mover',       'Déménageur',        '5,000 kg lifted',     '5 t soulevées',        'volKg',        5000),
    b('tonnage_20t',     'strength',    'gold',     'dumbbell',  'Heavy Lifter',     'Poids lourd',       '20,000 kg lifted',    '20 t soulevées',       'volKg',        20000),
    b('tonnage_50t',     'strength',    'titanium', 'crown',     'Titan Strength',   'Force de Titan',    '50,000 kg lifted',    '50 t soulevées',       'volKg',        50000),
    b('pr_3',            'strength',    'silver',   'target',    'Record Breaker',   'Chasseur de PR',    '3 exercises w/ PR',   '3 exos avec PR',       'prCount',      3),
    b('pr_10',           'strength',    'gold',     'star',      'PR Machine',       'Machine à records', '10 exercises w/ PR',  '10 exos avec PR',      'prCount',      10),

    // Cardio & Machines (5)
    b('machine_first',   'cardio',      'bronze',   'gauge',     'First Telemetry',  'Première machine',  '1 machine session',   '1 séance machine',     'machineCount',   1),
    b('machine_10',      'cardio',      'silver',   'repeat',    'Cardio Engine',    'Moteur cardio',     '10 machine sessions', '10 séances machines',  'machineCount',   10),
    b('cardio_all5',     'cardio',      'gold',     'heartPulse','Full Circuit',     '5/5 Machines',      'Use all 5 machines',  'Les 5 machines',       'uniqueMachines', 5),
    b('time_300',        'cardio',      'bronze',   'clock',     '5 Hours In',       '5 heures d’effort', '300 min trained',     '300 min cumulées',     'min',            300),
    b('time_1500',       'cardio',      'gold',     'timer',     'Endurance Pro',    'Endurance Pro',     '1,500 min trained',   '1 500 min cumulées',   'min',            1500),

    // Mastery & Habits (5)
    b('water_7',         'mastery',     'bronze',   'droplet',   'Hydrated',         'Bien hydraté',      '7 hydrated days',     '7 j hydratés',         'waterDays',       7),
    b('challenge_1',     'mastery',     'bronze',   'target',    'Challenger',       'Challenger',        '1 flash challenge',   '1 défi flash',         'chCount',         1),
    b('challenge_5',     'mastery',     'gold',     'trophy',    'Daredevil',        'Maître des défis',  '5 diff. challenges',  '5 défis différents',   'chCount',         5),
    b('custom_plan',     'mastery',     'silver',   'sliders',   'Architect',        'Architecte',        'Build 1 custom plan', 'Créer 1 programme',    'customProgCount', 1),
    b('level_5',         'mastery',     'titanium', 'sparkles',  'Apex Athlete',     'Athlète Apex',      '2,500 XP earned',     '2 500 XP atteints',    'xp',              2500)
  ];

  function evaluateAll(state, totalsObj) {
    var m = computeMetrics(state, totalsObj);
    return LIST.map(function (item) {
      var cur = m[item.metric] || 0;
      var unlocked = cur >= item.target;
      var pct = Math.min(100, Math.round((cur / item.target) * 100));
      return {
        id: item.id,
        cat: item.cat,
        tier: item.tier,
        icon: item.icon,
        name: item.name,
        desc: item.desc,
        metric: item.metric,
        cur: cur,
        target: item.target,
        pct: pct,
        unlocked: unlocked
      };
    });
  }

  function summary(state, totalsObj) {
    var items = evaluateAll(state, totalsObj);
    var unlocked = 0;
    var byTier = { bronze: 0, silver: 0, gold: 0, titanium: 0 };
    items.forEach(function (x) {
      if (x.unlocked) {
        unlocked++;
        byTier[x.tier] = (byTier[x.tier] || 0) + 1;
      }
    });
    return { total: items.length, unlocked: unlocked, byTier: byTier, items: items };
  }

  window.BADGES_SYS = {
    TIERS: TIERS,
    CATS: CATS,
    LIST: LIST,
    computeMetrics: computeMetrics,
    evaluateAll: evaluateAll,
    summary: summary
  };
})();

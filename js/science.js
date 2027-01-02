/* My Health Sport — V3.18: Scientific Physiology & Gym Cardio Machines Engine */
(function () {
  'use strict';

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function round(v, dec) {
    var d = dec != null ? dec : 1;
    var p = Math.pow(10, d);
    return Math.round(v * p) / p;
  }

  /* ================= 1RM (Epley, 1985) ================= */
  function epley1RM(weightKg, reps) {
    var w = Number(weightKg) || 0;
    var r = Math.round(Number(reps) || 0);
    if (w <= 0 || r <= 0) return 0;
    if (r === 1) return round(w, 1);
    return round(w * (1 + Math.min(r, 30) / 30), 1);
  }

  function trainingZones(oneRM) {
    var m = Number(oneRM) || 0;
    return {
      strength: [round(m * 0.85, 1), round(m * 0.95, 1)],
      hypertrophy: [round(m * 0.70, 1), round(m * 0.85, 1)],
      endurance: [round(m * 0.55, 1), round(m * 0.70, 1)]
    };
  }

  /* ================= BMR (Mifflin-St Jeor, 1990) & TDEE ================= */
  function bmr(weightKg, heightCm, age, sex) {
    var w = Number(weightKg) || 75;
    var h = Number(heightCm) || 175;
    var a = Number(age) || 25;
    var base = 10 * w + 6.25 * h - 5 * a;
    var offset = sex === 'male' ? 5 : sex === 'female' ? -161 : -78;
    return Math.max(900, Math.round(base + offset));
  }

  function weeklyWorkoutsAvg(history, weeklyGoal, nowMs) {
    nowMs = nowMs || Date.now();
    var hist = Array.isArray(history) ? history : [];
    var relevant = [];
    var oldestTs = nowMs;
    hist.forEach(function (h) {
      if (!h || !h.date) return;
      if (h.kind === 'warmup' || h.kind === 'stretch') return;
      var ts = new Date(h.date).getTime();
      if (!Number.isFinite(ts)) return;
      if (ts < oldestTs) oldestTs = ts;
      var ageD = (nowMs - ts) / 86400000;
      if (ageD >= 0 && ageD < 28) relevant.push(h);
    });
    var spanDays = (nowMs - oldestTs) / 86400000;
    if (!relevant.length || spanDays < 7) {
      return Number(weeklyGoal) || 3;
    }
    return relevant.length / 4;
  }

  function tdee(profile, history, nowMs) {
    profile = profile || {};
    var wk = weeklyWorkoutsAvg(history, profile.weeklyGoal, nowMs);
    var act;
    if (wk < 0.5) act = { mult: 1.2, en: 'Sedentary', fr: 'Sédentaire' };
    else if (wk < 2.5) act = { mult: 1.375, en: 'Lightly active', fr: 'Peu actif' };
    else if (wk < 5.5) act = { mult: 1.55, en: 'Moderately active', fr: 'Modérément actif' };
    else if (wk < 7.5) act = { mult: 1.725, en: 'Very active', fr: 'Très actif' };
    else act = { mult: 1.9, en: 'Athlete', fr: 'Athlète' };

    var b = bmr(profile.weight, profile.height, profile.age, profile.sex);
    var t = Math.round(b * act.mult);
    return {
      bmr: b,
      tdee: t,
      mult: act.mult,
      actLabel: { en: act.en, fr: act.fr },
      cut: Math.max(1200, t - 400),
      maintain: t,
      bulk: t + 250
    };
  }

  /* ================= Hydration Recommendation (33 ml/kg) ================= */
  function waterRec(weightKg, activeMinToday) {
    var w = clamp(Number(weightKg) || 75, 30, 250);
    var m = clamp(Number(activeMinToday) || 0, 0, 240);
    var baseL = round(w * 0.033, 2);
    var extraL = round((m / 60) * 0.5, 2);
    var totalL = round(Math.min(5.0, baseL + extraL), 2);
    var glasses = clamp(Math.round(totalL / 0.25), 4, 20);
    return { baseL: baseL, extraL: extraL, totalL: totalL, glasses: glasses };
  }

  /* ================= Daily Protein Target (ISSN 2017) ================= */
  function proteinTarget(weightKg, goalType) {
    var w = clamp(Number(weightKg) || 75, 30, 250);
    var effW = Math.min(w, 115);
    var lo = 1.4, hi = 1.6;
    if (goalType === 'cut') { lo = 1.8; hi = 2.2; }
    else if (goalType === 'muscle' || goalType === 'strength') { lo = 1.6; hi = 2.0; }
    return {
      minG: Math.round(effW * lo),
      maxG: Math.round(effW * hi),
      targetG: Math.round(effW * ((lo + hi) / 2))
    };
  }

  /* ================= ACWR (Foster sRPE + Gabbett 2016) ================= */
  var FEEL_RPE = [9.0, 8.0, 6.5, 4.5, 7.5];

  function sessionLoad(h) {
    if (!h) return 0;
    var durMin = Math.max(1, (Number(h.duration) || 0) / 60);
    var rpe;
    if (h.kind === 'warmup' || h.kind === 'stretch') {
      rpe = 2.5;
    } else if (h.kind === 'machine' && h.met) {
      rpe = clamp(Number(h.met) * 0.78, 3.5, 9.5);
    } else if (h.feeling != null && FEEL_RPE[h.feeling] != null) {
      rpe = FEEL_RPE[h.feeling];
    } else {
      rpe = 6.5;
    }
    return durMin * rpe;
  }

  function acwr(history, nowMs) {
    nowMs = nowMs || Date.now();
    var hist = Array.isArray(history) ? history : [];
    var acute = 0;
    var sum28 = 0;
    var oldestTs = nowMs;

    hist.forEach(function (h) {
      if (!h || !h.date) return;
      var ts = new Date(h.date).getTime();
      if (!Number.isFinite(ts)) return;
      var ageD = (nowMs - ts) / 86400000;
      if (ageD < 0 || ageD >= 28) return;
      if (ts < oldestTs) oldestTs = ts;
      var load = sessionLoad(h);
      sum28 += load;
      if (ageD < 7) acute += load;
    });

    var spanDays = (nowMs - oldestTs) / 86400000;
    var chronic = sum28 / 4;
    if (chronic < 20 || spanDays < 13) {
      return {
        ratio: null,
        acute: Math.round(acute),
        chronic: Math.round(chronic),
        zone: 'calibrating',
        label: { en: 'Calibrating', fr: 'Calibration' },
        tip: {
          en: 'Log a few workouts across 2+ weeks to activate workload balance.',
          fr: 'Enregistrez quelques séances sur 2+ semaines pour activer le ratio.'
        }
      };
    }

    var ratio = round(acute / chronic, 2);
    var zone, label, tip;
    if (ratio < 0.8) {
      zone = 'under';
      label = { en: 'Underload', fr: 'Sous-charge' };
      tip = {
        en: 'Load is light compared to your 4-week baseline. Good for recovery or building up.',
        fr: 'Charge faible par rapport à votre moyenne sur 4 sem. Idéal en récupération ou reprise.'
      };
    } else if (ratio <= 1.3) {
      zone = 'optimal';
      label = { en: 'Sweet spot', fr: 'Zone optimale' };
      tip = {
        en: 'Optimal progression zone (0.8–1.3) with minimal injury risk.',
        fr: 'Zone idéale de progression (0,8–1,3) avec faible risque de blessure.'
      };
    } else if (ratio <= 1.5) {
      zone = 'caution';
      label = { en: 'High load', fr: 'Vigilance' };
      tip = {
        en: 'Weekly load jumped noticeably. Prioritize sleep, hydration & mobility.',
        fr: 'Hausse marquée de la charge hebdo. Priorisez sommeil, eau et mobilité.'
      };
    } else {
      zone = 'overload';
      label = { en: 'Overload risk', fr: 'Risque surcharge' };
      tip = {
        en: 'Acute spike above 1.5× chronic baseline. Consider an easier or stretch day.',
        fr: 'Pic aigu > 1,5× votre moyenne habituelle. Prévoyez une séance légère ou de récupération.'
      };
    }

    return {
      ratio: ratio,
      acute: Math.round(acute),
      chronic: Math.round(chronic),
      zone: zone,
      label: label,
      tip: tip
    };
  }

  /* ================= Gym Cardio Machines (ACSM / Concept2 / Compendium) ================= */
  function bikeLevelToWatts(lvl) {
    return Math.round(32 + clamp(Math.round(Number(lvl) || 1), 1, 20) * 12);
  }

  function bikeWattsToLevel(watts) {
    return clamp(Math.round(((Number(watts) || 32) - 32) / 12), 1, 20);
  }

  var MACHINES = [
    {
      id: 'treadmill',
      anim: 'treadmill',
      icon: 'runner',
      badge: 'ACSM',
      formulaKey: 'treadmill',
      name: { en: 'Treadmill', fr: 'Tapis de course' },
      short: { en: 'Walk · Run · Incline', fr: 'Marche · Course · Pente' },
      muscles: { en: 'Quads · Glutes · Calves', fr: 'Quadriceps · Fessiers · Mollets' },
      defaults: { speedKmh: 8.5, inclinePct: 1, minutes: 20 },
      presets: [
        { id: 'incline-walk', label: { en: '12-3-30 Walk', fr: 'Marche 12%' }, params: { speedKmh: 4.8, inclinePct: 12, minutes: 30 } },
        { id: 'steady-run', label: { en: 'Steady Jog', fr: 'Footing' }, params: { speedKmh: 9.0, inclinePct: 1, minutes: 25 } },
        { id: 'tempo', label: { en: 'Tempo Run', fr: 'Allure rapide' }, params: { speedKmh: 11.5, inclinePct: 1.5, minutes: 20 } }
      ]
    },
    {
      id: 'bike',
      anim: 'bike',
      icon: 'gauge',
      badge: 'ACSM',
      formulaKey: 'bike',
      name: { en: 'Stationary Bike', fr: 'Vélo d’appartement' },
      short: { en: 'Watts · Resistance', fr: 'Watts · Résistance' },
      muscles: { en: 'Quads · Glutes · Calves', fr: 'Quadriceps · Fessiers · Mollets' },
      defaults: { watts: 140, level: 9, minutes: 25 },
      presets: [
        { id: 'endurance', label: { en: 'Zone 2', fr: 'Endurance' }, params: { watts: 104, level: 6, minutes: 30 } },
        { id: 'tempo', label: { en: 'Tempo', fr: 'Rythmé' }, params: { watts: 152, level: 10, minutes: 25 } },
        { id: 'power', label: { en: 'Power', fr: 'Puissance' }, params: { watts: 212, level: 15, minutes: 20 } }
      ]
    },
    {
      id: 'rower',
      anim: 'rower',
      icon: 'repeat',
      badge: 'Concept2',
      formulaKey: 'rower',
      name: { en: 'Rowing Machine', fr: 'Rameur' },
      short: { en: 'Watts · /500m Split', fr: 'Watts · Allure /500m' },
      muscles: { en: 'Back · Legs · Arms', fr: 'Dos · Jambes · Bras' },
      defaults: { watts: 140, minutes: 15 },
      presets: [
        { id: 'base', label: { en: 'Aerobic', fr: 'Aérobie' }, params: { watts: 110, minutes: 20 } },
        { id: 'mod', label: { en: 'Steady', fr: 'Soutenu' }, params: { watts: 150, minutes: 15 } },
        { id: 'hard', label: { en: 'Sprint', fr: 'Intense' }, params: { watts: 210, minutes: 10 } }
      ]
    },
    {
      id: 'elliptical',
      anim: 'elliptical',
      icon: 'compass',
      badge: 'MET',
      formulaKey: 'elliptical',
      name: { en: 'Elliptical', fr: 'Vélo elliptique' },
      short: { en: 'Low-impact · Full body', fr: 'Sans impact · Complet' },
      muscles: { en: 'Legs · Shoulders · Core', fr: 'Jambes · Épaules · Gainage' },
      defaults: { resistance: 8, cadence: 60, minutes: 25 },
      presets: [
        { id: 'easy', label: { en: 'Flow', fr: 'Fluide' }, params: { resistance: 5, cadence: 54, minutes: 25 } },
        { id: 'mid', label: { en: 'Burn', fr: 'Cardio' }, params: { resistance: 9, cadence: 62, minutes: 25 } },
        { id: 'climb', label: { en: 'Climb', fr: 'Côte' }, params: { resistance: 14, cadence: 66, minutes: 20 } }
      ]
    },
    {
      id: 'stair',
      anim: 'stair',
      icon: 'flameDt',
      badge: 'ACSM',
      formulaKey: 'stair',
      name: { en: 'Stair Climber', fr: 'Escalier / Stepper' },
      short: { en: 'Steps/min · Floors', fr: 'Marches/min · Étages' },
      muscles: { en: 'Quads · Glutes · Calves', fr: 'Quadriceps · Fessiers · Mollets' },
      defaults: { stepsPerMin: 65, minutes: 15 },
      presets: [
        { id: 'steady', label: { en: 'Steady', fr: 'Régulier' }, params: { stepsPerMin: 50, minutes: 20 } },
        { id: 'burn', label: { en: 'Glute Burn', fr: 'Fessiers' }, params: { stepsPerMin: 70, minutes: 15 } },
        { id: 'tower', label: { en: 'Tower', fr: 'Intense' }, params: { stepsPerMin: 90, minutes: 12 } }
      ]
    }
  ];

  function getMachine(id) {
    return MACHINES.find(function (m) { return m.id === id; }) || MACHINES[0];
  }

  function calcMachine(id, params, weightKg) {
    var m = getMachine(id);
    var p = Object.assign({}, m.defaults, params || {});
    var w = clamp(Number(weightKg) || 75, 30, 250);
    var minutes = clamp(Number(p.minutes) || m.defaults.minutes, 1, 180);

    var vo2 = 3.5;
    var grossPerMin = (3.5 * w) / 200;
    var netPerMin = 0;
    var met = 1;
    var distanceKm = 0;
    var distanceM = 0;
    var floors = 0;
    var pace500mSec = 0;
    var watts = Number(p.watts) || 0;
    var animSpeed = 1;
    var weights = { legs: 0.7 };

    if (m.id === 'treadmill') {
      var speedKmh = clamp(Number(p.speedKmh) || 8.5, 1.5, 22);
      var inclinePct = clamp(Number(p.inclinePct) || 0, 0, 20);
      var v = (speedKmh * 1000) / 60;
      var G = inclinePct / 100;
      vo2 = speedKmh < 6.4
        ? (0.1 * v + 1.8 * v * G + 3.5)
        : (0.2 * v + 0.9 * v * G + 3.5);
      grossPerMin = (vo2 * w) / 200;
      netPerMin = (Math.max(0, vo2 - 3.5) * w) / 200;
      met = vo2 / 3.5;
      distanceKm = speedKmh * (minutes / 60);
      distanceM = Math.round(distanceKm * 1000);
      weights = { legs: 0.88 * (1 + inclinePct * 0.015), core: 0.2 };
      animSpeed = clamp(0.6 + (speedKmh - 3) * 0.11, 0.55, 2.0);
    } else if (m.id === 'bike') {
      watts = clamp(Number(p.watts) || bikeLevelToWatts(p.level || 9), 20, 450);
      vo2 = (1.8 * (watts * 6.12)) / w + 7.0;
      grossPerMin = (vo2 * w) / 200;
      netPerMin = (Math.max(0, vo2 - 3.5) * w) / 200;
      met = vo2 / 3.5;
      weights = { legs: 0.92, core: 0.15 };
      animSpeed = clamp(0.65 + (watts - 60) / 190, 0.55, 1.9);
    } else if (m.id === 'rower') {
      watts = clamp(Number(p.watts) || 140, 25, 450);
      pace500mSec = Math.round(500 * Math.cbrt(2.80 / Math.max(25, watts)));
      distanceM = Math.round((minutes * 60) * Math.cbrt(Math.max(25, watts) / 2.80));
      distanceKm = distanceM / 1000;
      var restPerMin = (3.5 * w) / 200;
      netPerMin = (watts * 0.01433) / 0.19;
      grossPerMin = netPerMin + restPerMin;
      vo2 = (grossPerMin * 200) / w;
      met = vo2 / 3.5;
      weights = { back: 0.85, legs: 0.78, arms: 0.55, core: 0.45 };
      animSpeed = clamp(0.65 + (watts - 70) / 210, 0.55, 1.85);
    } else if (m.id === 'elliptical') {
      var res = clamp(Number(p.resistance) || 8, 1, 20);
      var cad = clamp(Number(p.cadence) || 60, 30, 100);
      met = clamp(3.2 + 0.22 * res + 0.038 * (cad - 40), 3.5, 11.5);
      vo2 = met * 3.5;
      grossPerMin = (vo2 * w) / 200;
      netPerMin = ((met - 1) * 3.5 * w) / 200;
      weights = { legs: 0.72, shoulders: 0.35, core: 0.3 };
      animSpeed = clamp(cad / 55, 0.6, 1.85);
    } else if (m.id === 'stair') {
      var spm = clamp(Number(p.stepsPerMin) || 65, 20, 140);
      vo2 = 1.8 * (spm * 0.20) + 0.1 * (spm * 0.35) + 3.5;
      grossPerMin = (vo2 * w) / 200;
      netPerMin = (Math.max(0, vo2 - 3.5) * w) / 200;
      met = vo2 / 3.5;
      floors = Math.round((spm * minutes) / 16);
      weights = { legs: 0.95, core: 0.25 };
      animSpeed = clamp(spm / 60, 0.55, 1.95);
    }

    var effortMult = clamp((minutes / 28) * (met / 7.5), 0.12, 1.25);
    var fatigue = {};
    Object.keys(weights).forEach(function (z) {
      var vF = clamp(Math.round(weights[z] * 58 * effortMult), 1, 78);
      if (vF > 0) fatigue[z] = vF;
    });

    return {
      machine: m,
      grossKcal: Math.round(grossPerMin * minutes),
      netKcal: Math.round(netPerMin * minutes),
      grossPerMin: grossPerMin,
      netPerMin: netPerMin,
      met: round(met, 1),
      vo2: round(vo2, 1),
      distanceKm: round(distanceKm, 2),
      distanceM: distanceM,
      floors: floors,
      pace500mSec: pace500mSec,
      watts: watts,
      animSpeed: animSpeed,
      fatigue: fatigue
    };
  }

  /* ================= Formula Reference Registry ================= */
  var FORMULAS = {
    oneRM: {
      title: { en: 'Estimated 1RM (Epley)', fr: '1RM estimé (Epley)' },
      equation: '1RM = W × (1 + R / 30)',
      explain: {
        en: 'Estimates your maximum single-rep lift from a submaximal set of weight W and reps R (capped at 30 reps for accuracy).',
        fr: 'Estime la charge maximale sur 1 répétition à partir d’une série de poids W et R répétitions (plafonné à 30 reps pour rester réaliste).'
      },
      source: 'Epley (1985), Boyd Epley Workout'
    },
    bmr: {
      title: { en: 'Basal Metabolic Rate (BMR)', fr: 'Métabolisme de base (BMR)' },
      equation: '10W + 6.25H − 5A + S  (S: +5 / −161 / −78)',
      explain: {
        en: 'Daily energy burned strictly at rest for vital functions. Uses weight (kg), height (cm), age, and biological sex constant (neutral average −78 if unspecified).',
        fr: 'Énergie dépensée chaque jour au repos complet. Utilise poids (kg), taille (cm), âge et constante sexe (moyenne neutre −78 si non précisé).'
      },
      source: 'Mifflin–St Jeor et al. (1990), Am J Clin Nutr'
    },
    tdee: {
      title: { en: 'Total Daily Energy (TDEE)', fr: 'Dépense journalière (TDEE)' },
      equation: 'TDEE = BMR × Activity Factor (1.2 – 1.9)',
      explain: {
        en: 'Multiplies your Mifflin–St Jeor BMR by an activity coefficient inferred from your trailing 4-week workout frequency (or weekly goal while calibrating).',
        fr: 'Multiplie votre BMR Mifflin–St Jeor par un facteur d’activité estimé d’après votre fréquence sur les 4 dernières semaines (ou votre objectif au départ).'
      },
      source: 'Mifflin–St Jeor (1990) · FAO/WHO PAL'
    },
    water: {
      title: { en: 'Daily Hydration Target', fr: 'Objectif d’hydratation' },
      equation: 'L/day = 0.033 × Weight(kg) + 0.5 × ActiveHours',
      explain: {
        en: 'Baseline of 33 ml per kg of body weight, plus ~500 ml per hour of active training to offset sweat loss.',
        fr: 'Base de 33 ml par kg de poids corporel, plus ~500 ml par heure d’entraînement pour compenser la sudation.'
      },
      source: 'EFSA / ACSM Fluid Replacement Guidelines'
    },
    acwr: {
      title: { en: 'Workload Balance (ACWR)', fr: 'Ratio Charge Aiguë / Chronique' },
      equation: 'ACWR = Load(7d) / (Load(28d) / 4)',
      explain: {
        en: 'Compares your last 7 days of sRPE training load (duration × intensity) against your 4-week rolling average. The 0.8–1.3 sweet spot balances fitness gains and injury prevention.',
        fr: 'Compare votre charge d’entraînement sRPE des 7 derniers jours (durée × intensité) à votre moyenne sur 4 semaines. La zone 0,8–1,3 optimise vos progrès en limitant le risque de blessure.'
      },
      source: 'Foster sRPE · Gabbett (2016), Br J Sports Med'
    },
    grossVsNet: {
      title: { en: 'Gross vs Net Calories', fr: 'Calories Brutes vs Nettes' },
      equation: 'Net kcal = Gross kcal − Resting BMR(1 MET)',
      explain: {
        en: 'Gross calories include your resting baseline metabolism during the session (what gym consoles show). Net calories isolate the extra energy burned solely by the exercise.',
        fr: 'Les kcal brutes incluent votre métabolisme de repos pendant la séance (ce qu’affichent les machines). Les kcal nettes isolent l’énergie dépensée uniquement par l’effort.'
      },
      source: 'ACSM Guidelines for Exercise Testing & Prescription'
    },
    treadmill: {
      title: { en: 'Treadmill Metabolic Equation', fr: 'Équation Tapis de course' },
      equation: 'Walk (<6.4 km/h): 0.1v + 1.8vG + 3.5 | Run: 0.2v + 0.9vG + 3.5',
      explain: {
        en: 'Computes VO₂ (ml/kg/min) from belt speed v (m/min) and fractional grade G = incline%/100. Converts VO₂ to energy via 1 L O₂ ≈ 5 kcal.',
        fr: 'Calcule le VO₂ (ml/kg/min) à partir de la vitesse v (m/min) et de la pente G = %/100. Convertit le VO₂ en énergie via 1 L O₂ ≈ 5 kcal.'
      },
      source: 'ACSM Metabolic Equations (11th Ed.)'
    },
    bike: {
      title: { en: 'Stationary Bike Equation', fr: 'Équation Vélo d’appartement' },
      equation: 'VO₂ = 1.8 × (Watts × 6.12) / Weight(kg) + 7.0',
      explain: {
        en: 'ACSM leg-ergometry equation converting mechanical power (Watts → kg·m/min) and body mass into oxygen uptake and energy expenditure.',
        fr: 'Équation d’ergométrie des jambes ACSM convertissant la puissance mécanique (Watts → kg·m/min) et le poids en consommation d’O₂ et calories.'
      },
      source: 'ACSM Leg Ergometry Equation'
    },
    rower: {
      title: { en: 'Rowing Power & Concept2 Pace', fr: 'Puissance Rameur & Allure' },
      equation: 'Pace(500m) = 500 × ∛(2.80 / Watts) | Net = (W × 0.01433) / 0.19',
      explain: {
        en: 'Uses the official Concept2 cubic drag law for /500m split & distance, and 19% gross muscular efficiency plus resting 1 MET for calorie burn.',
        fr: 'Applique la loi cubique officielle Concept2 pour l’allure /500m et la distance, et un rendement musculaire de 19% (+ 1 MET repos) pour les calories.'
      },
      source: 'Concept2 Physics · Compendium of Physical Activities'
    },
    elliptical: {
      title: { en: 'Elliptical MET Model', fr: 'Modèle MET Elliptique' },
      equation: 'MET = 3.2 + 0.22 × Res + 0.038 × (RPM − 40)',
      explain: {
        en: 'Maps machine resistance level (1–20) and stride cadence (RPM) onto the Compendium of Physical Activities MET range (3.5–11.5 MET).',
        fr: 'Relie le niveau de résistance (1–20) et la cadence (RPM) à la plage officielle MET du Compendium (3,5–11,5 MET).'
      },
      source: 'Compendium of Physical Activities (Ainsworth et al.)'
    },
    stair: {
      title: { en: 'Stair Climber Equation', fr: 'Équation Escalier / Stepper' },
      equation: 'VO₂ = 1.8 × (SPM × 0.20m) + 0.1 × (SPM × 0.35) + 3.5',
      explain: {
        en: 'Adapted ACSM vertical stepping equation assuming a standard 20 cm step height per step at rate SPM (steps/min). 16 steps ≈ 1 floor.',
        fr: 'Équation verticale ACSM adaptée avec une hauteur standard de 20 cm par marche à cadence SPM (marches/min). 16 marches ≈ 1 étage.'
      },
      source: 'ACSM Stepping Metabolic Equation'
    },
    protein: {
      title: { en: 'Daily Protein Target', fr: 'Objectif protéines / jour' },
      equation: 'g/day = Weight(kg, max 115) × Factor (1.4–2.2)',
      explain: {
        en: 'Recommended daily protein range tailored to your goal: 1.4–1.6 g/kg for general fitness, 1.6–2.0 g/kg for muscle or strength, and 1.8–2.2 g/kg during a fat-loss phase to preserve lean mass.',
        fr: 'Plage quotidienne recommandée selon votre objectif : 1,4–1,6 g/kg pour la forme générale, 1,6–2,0 g/kg pour le muscle ou la force, et 1,8–2,2 g/kg en sèche pour préserver votre masse musculaire.'
      },
      source: 'ISSN Position Stand (Jäger et al., 2017)'
    }
  };

  window.SCIENCE = {
    epley1RM: epley1RM,
    trainingZones: trainingZones,
    bmr: bmr,
    weeklyWorkoutsAvg: weeklyWorkoutsAvg,
    tdee: tdee,
    waterRec: waterRec,
    proteinTarget: proteinTarget,
    sessionLoad: sessionLoad,
    acwr: acwr,
    bikeLevelToWatts: bikeLevelToWatts,
    bikeWattsToLevel: bikeWattsToLevel,
    MACHINES: MACHINES,
    getMachine: getMachine,
    calcMachine: calcMachine,
    FORMULAS: FORMULAS
  };
})();

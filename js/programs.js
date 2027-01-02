/* My Health Sport — V3.8: multi-week guided programs & feeling-based auto-progression */
(function () {
  'use strict';

  var LIST = [
    {
      id: 'fit-4w', icon: '🌱', place: 'home', weeks: 4, perWeek: 3,
      level: { en: 'Beginner', fr: 'Débutant' },
      name: { en: '4-Week Reset', fr: 'Remise en forme 4 sem.' },
      desc: { en: 'Balanced full-body & low-impact home sessions to build rhythm safely.', fr: 'Séances maison complètes et sans saut pour reprendre le rythme en douceur.' },
      schedule: { 0: 'home-beginner-full', 1: 'rest', 2: 'home-lowimpact', 3: 'rest', 4: 'home-lower', 5: 'rest', 6: 'rest' },
      seq: ['home-beginner-full', 'home-lowimpact', 'home-lower']
    },
    {
      id: 'home-muscle-6w', icon: '💪', place: 'home', weeks: 6, perWeek: 4,
      level: { en: 'Intermediate', fr: 'Intermédiaire' },
      name: { en: '6-Week Home Strength & Muscle', fr: 'Force & Muscle Maison 6 sem.' },
      desc: { en: 'Balanced push/pull & unilateral lower-body progression at home.', fr: 'Progression équilibrée poussée/tirage et jambes unilatérales à la maison.' },
      schedule: { 0: 'home-strength', 1: 'home-lower', 2: 'rest', 3: 'home-upper', 4: 'rest', 5: 'home-strength', 6: 'rest' },
      seq: ['home-strength', 'home-lower', 'home-upper', 'home-strength']
    },
    {
      id: 'burn-4w', icon: '🔥', place: 'home', weeks: 4, perWeek: 4,
      level: { en: 'Intermediate', fr: 'Intermédiaire' },
      name: { en: '4-Week Fat Burn', fr: 'Brûle-graisse 4 sem.' },
      desc: { en: 'HIIT + sculpt mix to torch calories at home.', fr: 'Mix HIIT et renfo pour brûler un max à la maison.' },
      schedule: { 0: 'home-hiit', 1: 'home-upper', 2: 'rest', 3: 'home-lower', 4: 'rest', 5: 'home-hiit', 6: 'rest' },
      seq: ['home-hiit', 'home-upper', 'home-lower', 'home-hiit']
    },
    {
      id: 'muscle-6w', icon: '🏋️', place: 'gym', weeks: 6, perWeek: 4,
      level: { en: 'Intermediate', fr: 'Intermédiaire' },
      name: { en: '6-Week Muscle Builder', fr: 'Prise de muscle 6 sem.' },
      desc: { en: 'Balanced Push / Pure Pull / Legs + Full Body gym split.', fr: 'Programme salle équilibré Push / Tirage / Jambes + Corps entier.' },
      schedule: { 0: 'gym-push', 1: 'gym-pull-back', 2: 'rest', 3: 'gym-legs', 4: 'rest', 5: 'gym-full', 6: 'rest' },
      seq: ['gym-push', 'gym-pull-back', 'gym-legs', 'gym-full']
    },
    {
      id: 'core-3w', icon: '⚡', place: 'both', weeks: 3, perWeek: 5,
      level: { en: 'All levels', fr: 'Tous niveaux' },
      name: { en: '21-Day Core Challenge', fr: 'Défi Gainage 21 jours' },
      desc: { en: 'Quick daily core blasts to strengthen abs & back.', fr: 'Séances gainage rapides pour renforcer abdos et dos.' },
      schedule: { 0: 'home-core', 1: 'home-core', 2: 'rest', 3: 'home-core', 4: 'home-core', 5: 'home-core', 6: 'rest' },
      seq: ['home-core']
    },
    {
      id: 'upper-lower-6w', icon: '💪', place: 'gym', weeks: 6, perWeek: 4,
      level: { en: 'Intermediate', fr: 'Intermédiaire' },
      name: { en: 'Upper / Lower Hypertrophy', fr: 'Hypertrophie Upper / Lower' },
      desc: { en: 'True 4-day Upper / Lower split optimizing recovery & weekly volume.', fr: 'Vrai split Upper / Lower 4 jours optimisant récupération et volume hebdomadaire.' },
      schedule: { 0: 'gym-upper', 1: 'gym-legs', 2: 'rest', 3: 'gym-upper', 4: 'rest', 5: 'gym-legs', 6: 'rest' },
      seq: ['gym-upper', 'gym-legs', 'gym-upper', 'gym-legs']
    },
    {
      id: 'hybrid-cut-4w', icon: '🔥', place: 'gym', weeks: 4, perWeek: 4,
      level: { en: 'Intermediate', fr: 'Intermédiaire' },
      name: { en: 'Gym Hybrid Cut', fr: 'Sèche Hybride Salle' },
      desc: { en: 'Dumbbells & cables paired with calibrated treadmill & rower cardio.', fr: 'Musculation salle combinée au tapis incliné et rameur calibrés.' },
      schedule: { 0: 'gym-full', 1: 'machine:treadmill', 2: 'rest', 3: 'gym-legs', 4: 'rest', 5: 'machine:rower', 6: 'rest' },
      seq: ['gym-full', 'machine:treadmill', 'gym-legs', 'machine:rower']
    },
    {
      id: 'cardio-engine-4w', icon: '🫀', place: 'gym', weeks: 4, perWeek: 3,
      level: { en: 'All levels', fr: 'Tous niveaux' },
      name: { en: 'Cardio Engine (Machines)', fr: 'Moteur Cardio Machines' },
      desc: { en: 'Structured aerobic progression on treadmill, bike & stair climber.', fr: 'Progression aérobie structurée sur tapis, vélo et escalier.' },
      schedule: { 0: 'machine:treadmill', 1: 'rest', 2: 'machine:bike', 3: 'rest', 4: 'machine:stair', 5: 'rest', 6: 'rest' },
      seq: ['machine:treadmill', 'machine:bike', 'machine:stair']
    }
  ];

  function all(customList) {
    return LIST.concat(Array.isArray(customList) ? customList : []);
  }

  function get(id, customList) {
    return all(customList).find(function (p) { return p.id === id; }) || null;
  }

  function progress(progState, customList) {
    if (!progState || !progState.id) return null;
    var prog = get(progState.id, customList);
    if (!prog) return null;
    var completed = Math.max(0, progState.completed || 0);
    var total = prog.weeks * prog.perWeek;
    var week = Math.min(prog.weeks, Math.floor(completed / prog.perWeek) + 1);
    var pct = Math.min(100, Math.round((completed / total) * 100));
    var seq = Array.isArray(prog.seq) && prog.seq.length ? prog.seq : ['rest'];
    var nextWorkoutId = seq[completed % seq.length];
    var finished = completed >= total;
    var isDeloadWeek = prog.weeks >= 6 && week === prog.weeks;
    return { prog: prog, completed: completed, total: total, week: week, pct: pct, nextWorkoutId: nextWorkoutId, finished: finished, isDeloadWeek: isDeloadWeek };
  }

  function suggestProgression(workout, feelingIdx, lang, EX) {
    if (!workout || workout.kind || !workout.items || !workout.items.length) return null;
    var fr = lang === 'fr';
    if (feelingIdx === 3 || feelingIdx === 4) {
      var hasWeightedReps = workout.items.some(function (it) { return (it.kg || 0) > 0 && it.type === 'reps'; });
      var hasBwReps = workout.items.some(function (it) { return !(it.kg > 0) && it.type === 'reps'; });
      var hasTime = workout.items.some(function (it) { return !(it.kg > 0) && it.type === 'time'; });
      var parts = [];
      if (hasWeightedReps) parts.push(fr ? '+2 reps ou +1–2,5 kg' : '+2 reps or +1–2.5 kg');
      if (hasBwReps) parts.push('+2 reps');
      if (hasTime) parts.push('+5 s');
      if (!parts.length) return null;
      return {
        dir: 'up',
        title: fr ? 'Prêt à progresser en sécurité ?' : 'Ready to progress safely?',
        summary: (fr ? 'Double progression : ' : 'Double progression: ') + parts.join(' · ')
      };
    }
    if (feelingIdx === 0) {
      return {
        dir: 'ease',
        title: fr ? 'Mieux récupérer la prochaine fois ?' : 'Recover better next time?',
        summary: fr ? 'Prochaine séance : +10 s de repos par exercice' : 'Next session: +10s rest per exercise'
      };
    }
    return null;
  }

  function applyProgression(workout, dir) {
    if (!workout || !workout.items || !workout.items.length) return false;
    if (dir === 'up') {
      workout.items.forEach(function (it) {
        if ((it.kg || 0) > 0 && it.type === 'reps') {
          var curReps = it.value || 10;
          if (curReps < 12) {
            it.value = Math.min(12, curReps + 2);
          } else {
            var step = it.kg <= 10 ? 1 : it.kg <= 35 ? 2 : 2.5;
            it.kg = Math.min(300, Math.round((it.kg + step) * 10) / 10);
            it.value = 8;
          }
        } else if (it.type === 'reps') {
          it.value = Math.min(50, (it.value || 10) + 2);
        } else {
          it.value = Math.min(120, (it.value || 30) + 5);
        }
      });
      return true;
    }
    if (dir === 'ease') {
      workout.items.forEach(function (it) {
        it.rest = Math.min(180, (it.rest || 30) + 10);
      });
      return true;
    }
    return false;
  }

  window.PROGRAMS = {
    LIST: LIST,
    all: all,
    get: get,
    progress: progress,
    suggestProgression: suggestProgression,
    applyProgression: applyProgression
  };
})();

/* My Health Sport — V3.8: multi-week guided programs & feeling-based auto-progression */
(function () {
  'use strict';

  var LIST = [
    {
      id: 'fit-4w', icon: '🌱', place: 'home', weeks: 4, perWeek: 3,
      level: { en: 'Beginner', fr: 'Débutant' },
      name: { en: '4-Week Reset', fr: 'Remise en forme 4 sem.' },
      desc: { en: 'Low-impact home sessions to build stamina & rhythm.', fr: 'Séances maison sans saut pour reprendre le rythme en douceur.' },
      schedule: { 0: 'home-lowimpact', 1: 'rest', 2: 'home-core', 3: 'rest', 4: 'home-lower', 5: 'rest', 6: 'rest' },
      seq: ['home-lowimpact', 'home-core', 'home-lower']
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
      desc: { en: 'Push / Pull / Legs + Full Body gym split.', fr: 'Programme salle Push / Pull / Jambes + Corps entier.' },
      schedule: { 0: 'gym-push', 1: 'gym-pull', 2: 'rest', 3: 'gym-legs', 4: 'rest', 5: 'gym-full', 6: 'rest' },
      seq: ['gym-push', 'gym-pull', 'gym-legs', 'gym-full']
    },
    {
      id: 'core-3w', icon: '⚡', place: 'both', weeks: 3, perWeek: 5,
      level: { en: 'All levels', fr: 'Tous niveaux' },
      name: { en: '21-Day Core Challenge', fr: 'Défi Gainage 21 jours' },
      desc: { en: 'Quick daily core blasts to strengthen abs & back.', fr: 'Séances gainage rapides pour bétonner abdos et dos.' },
      schedule: { 0: 'home-core', 1: 'home-core', 2: 'rest', 3: 'home-core', 4: 'home-core', 5: 'home-core', 6: 'rest' },
      seq: ['home-core']
    },
    {
      id: 'upper-lower-6w', icon: '💪', place: 'gym', weeks: 6, perWeek: 4,
      level: { en: 'Intermediate', fr: 'Intermédiaire' },
      name: { en: 'Upper / Lower Hypertrophy', fr: 'Hypertrophie Upper / Lower' },
      desc: { en: 'Classic gym strength split balancing upper push/pull & lower volume.', fr: 'Split salle classique équilibrant volume haut du corps et jambes.' },
      schedule: { 0: 'gym-push', 1: 'gym-legs', 2: 'rest', 3: 'gym-pull', 4: 'rest', 5: 'gym-full', 6: 'rest' },
      seq: ['gym-push', 'gym-legs', 'gym-pull', 'gym-full']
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
    return { prog: prog, completed: completed, total: total, week: week, pct: pct, nextWorkoutId: nextWorkoutId, finished: finished };
  }

  function suggestProgression(workout, feelingIdx, lang, EX) {
    if (!workout || workout.kind || !workout.items || !workout.items.length) return null;
    var fr = lang === 'fr';
    if (feelingIdx === 3 || feelingIdx === 4) {
      var hasWeight = workout.items.some(function (it) { return (it.kg || 0) > 0; });
      var hasReps = workout.items.some(function (it) { return !(it.kg > 0) && it.type === 'reps'; });
      var hasTime = workout.items.some(function (it) { return !(it.kg > 0) && it.type === 'time'; });
      var parts = [];
      if (hasWeight) parts.push('+2,5 kg'.replace(',', fr ? ',' : '.'));
      if (hasReps) parts.push('+2 reps');
      if (hasTime) parts.push('+5 s');
      if (!parts.length) return null;
      return {
        dir: 'up',
        title: fr ? 'Prêt à monter d\'un cran ?' : 'Ready to level up?',
        summary: (fr ? 'Prochaine séance : ' : 'Next session: ') + parts.join(' · ')
      };
    }
    if (feelingIdx === 0) {
      return {
        dir: 'ease',
        title: fr ? 'Mieux récupérer la prochaine fois ?' : 'Recover better next time?',
        summary: fr ? 'Prochaine séance : +10 s de repos' : 'Next session: +10s rest per exercise'
      };
    }
    return null;
  }

  function applyProgression(workout, dir) {
    if (!workout || !workout.items || !workout.items.length) return false;
    if (dir === 'up') {
      workout.items.forEach(function (it) {
        if ((it.kg || 0) > 0) {
          it.kg = Math.min(300, Math.round((it.kg + 2.5) * 10) / 10);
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

/* My Health Sport — data: exercises, presets, English words */
(function () {
  'use strict';

  // place: 'home' = home only, 'gym' = gym only, 'both' = anywhere
  // group: cardio | legs | upper | core
  // met: metabolic equivalent used for calorie estimates
  const EXERCISES = {
    'jumping-jack': {
      name: 'Jumping Jacks', place: 'both', group: 'cardio', muscles: 'Full body · Cardio',
      type: 'time', value: 40, anim: 'jack', met: 8,
      cues: ['Jump your feet out and your arms up at the same time.', 'Land softly on the balls of your feet.', 'Keep a steady rhythm and breathe.']
    },
    'jump-squat': {
      name: 'Jump Squats', place: 'both', group: 'cardio', muscles: 'Legs · Glutes · Cardio',
      type: 'time', value: 30, anim: 'jumpsquat', met: 8.5,
      cues: ['Squat down, then explode up.', 'Land softly and go straight into the next rep.', 'Keep your chest up.']
    },
    'mountain-climber': {
      name: 'Mountain Climbers', place: 'both', group: 'cardio', muscles: 'Core · Shoulders · Cardio',
      type: 'time', value: 30, anim: 'mclimb', met: 8,
      cues: ['Start in a high plank.', 'Drive your knees to your chest, one at a time.', 'Keep your hips low and your back flat.']
    },
    'burpee': {
      name: 'Burpees', place: 'both', group: 'cardio', muscles: 'Full body · Cardio',
      type: 'reps', value: 10, anim: 'burpee', met: 10,
      cues: ['Squat, hands on the floor, jump back to a plank.', 'Jump your feet in, then jump up high.', 'Move fast but stay in control.']
    },
    'high-knees': {
      name: 'High Knees', place: 'both', group: 'cardio', muscles: 'Legs · Cardio',
      type: 'time', value: 30, anim: 'highknees', met: 8,
      cues: ['Run on the spot.', 'Bring your knees up to hip height.', 'Pump your arms.']
    },
    'squat': {
      name: 'Bodyweight Squats', place: 'both', group: 'legs', muscles: 'Legs · Glutes',
      type: 'reps', value: 15, anim: 'squat', met: 5,
      cues: ['Feet shoulder-width apart.', 'Push your hips back, like sitting on a chair.', 'Knees follow your toes, chest up.']
    },
    'lunge': {
      name: 'Alternating Lunges', place: 'both', group: 'legs', muscles: 'Legs · Glutes',
      type: 'reps', value: 12, anim: 'lunge', met: 5,
      cues: ['Step forward and lower your back knee.', 'Both knees at about ninety degrees.', 'Push back up through your front heel.']
    },
    'glute-bridge': {
      name: 'Glute Bridge', place: 'both', group: 'legs', muscles: 'Glutes · Hamstrings',
      type: 'reps', value: 15, anim: 'bridge', met: 3.5,
      cues: ['Lie on your back, knees bent.', 'Squeeze your glutes and lift your hips.', 'Hold for one second at the top.']
    },
    'pushup': {
      name: 'Push-ups', place: 'both', group: 'upper', muscles: 'Chest · Triceps · Shoulders',
      type: 'reps', value: 10, anim: 'pushup', met: 6,
      cues: ['Hands under your shoulders.', 'Keep your body in one straight line.', 'Lower your chest close to the floor, then push.']
    },
    'chair-dip': {
      name: 'Chair Dips', place: 'home', group: 'upper', muscles: 'Triceps · Shoulders',
      type: 'reps', value: 12, anim: 'dip', met: 5,
      cues: ['Hands on the edge of a stable chair.', 'Bend your elbows straight back.', 'Push up until your arms are straight.']
    },
    'plank': {
      name: 'Forearm Plank', place: 'both', group: 'core', muscles: 'Core',
      type: 'time', value: 40, anim: 'plank', met: 3.8,
      cues: ['Elbows under your shoulders.', 'Squeeze your abs and your glutes.', 'Do not let your hips drop.']
    },
    'crunch': {
      name: 'Crunches', place: 'both', group: 'core', muscles: 'Abs',
      type: 'reps', value: 15, anim: 'crunch', met: 3.8,
      cues: ['Lie on your back, knees bent.', 'Lift your shoulders off the floor.', 'Breathe out as you come up.']
    },
    'leg-raise': {
      name: 'Leg Raises', place: 'both', group: 'core', muscles: 'Lower abs',
      type: 'reps', value: 12, anim: 'legraise', met: 3.8,
      cues: ['Lie flat with your legs straight.', 'Lift your legs up slowly.', 'Lower them without touching the floor.']
    },
    'goblet-squat': {
      name: 'Goblet Squats', place: 'gym', group: 'legs', muscles: 'Legs · Glutes',
      type: 'reps', value: 12, anim: 'gobletsquat', met: 6, equip: true, kg: 12,
      cues: ['Hold one dumbbell close to your chest.', 'Sit deep between your knees.', 'Drive up through your heels.']
    },
    'db-lunge': {
      name: 'Dumbbell Lunges', place: 'gym', group: 'legs', muscles: 'Legs · Glutes',
      type: 'reps', value: 10, anim: 'lungedb', met: 6, equip: true, kg: 10,
      cues: ['A dumbbell in each hand, arms relaxed.', 'Long step forward, back knee down.', 'Stay tall, do not lean forward.']
    },
    'deadlift': {
      name: 'Barbell Deadlift', place: 'gym', group: 'legs', muscles: 'Back · Glutes · Hamstrings',
      type: 'reps', value: 8, anim: 'deadlift', met: 6, equip: true, kg: 40,
      cues: ['Bar over the middle of your feet.', 'Flat back, push the floor away.', 'Stand tall and squeeze your glutes.']
    },
    'bench-press': {
      name: 'Bench Press', place: 'gym', group: 'upper', muscles: 'Chest · Triceps',
      type: 'reps', value: 10, anim: 'bench', met: 6, equip: true, kg: 30,
      cues: ['Feet flat, shoulder blades squeezed.', 'Lower the bar to your mid-chest.', 'Press up in a straight line.']
    },
    'db-row': {
      name: 'Dumbbell Row', place: 'gym', group: 'upper', muscles: 'Back · Biceps',
      type: 'reps', value: 10, anim: 'row', met: 5, equip: true, kg: 14,
      cues: ['Hinge forward with a flat back.', 'Pull the weights to your hips.', 'Squeeze your shoulder blades together.']
    },
    'lat-pulldown': {
      name: 'Lat Pulldown', place: 'gym', group: 'upper', muscles: 'Back · Biceps',
      type: 'reps', value: 12, anim: 'pulldown', met: 5, equip: true, kg: 35,
      cues: ['Wide grip, chest up.', 'Pull the bar down to your upper chest.', 'Control the bar on the way up.']
    },
    'shoulder-press': {
      name: 'Shoulder Press', place: 'gym', group: 'upper', muscles: 'Shoulders · Triceps',
      type: 'reps', value: 10, anim: 'press', met: 5, equip: true, kg: 10,
      cues: ['Dumbbells at shoulder height.', 'Press straight up over your head.', 'Keep your core tight, do not arch.']
    },
    'lateral-raise': {
      name: 'Lateral Raises', place: 'gym', group: 'upper', muscles: 'Shoulders',
      type: 'reps', value: 12, anim: 'lateral', met: 4, equip: true, kg: 5,
      cues: ['Slight bend in your elbows.', 'Raise your arms out to shoulder height.', 'Lower slowly.']
    },
    'bicep-curl': {
      name: 'Biceps Curls', place: 'gym', group: 'upper', muscles: 'Biceps',
      type: 'reps', value: 12, anim: 'curl', met: 4, equip: true, kg: 10,
      cues: ['Elbows close to your body.', 'Curl the weights up to your shoulders.', 'Lower slowly, no swinging.']
    }
  };

  // helper to build a workout item
  const it = (ex, sets, value, rest, kg) => {
    const e = EXERCISES[ex];
    return { ex, sets, value, type: e.type, rest, kg: kg != null ? kg : (e.kg || 0) };
  };

  const PRESETS = [
    {
      id: 'home-hiit', name: 'Fat Burner HIIT', place: 'home', rounds: 3,
      items: [it('jumping-jack', 1, 40, 15), it('jump-squat', 1, 30, 15), it('mountain-climber', 1, 30, 15),
        it('burpee', 1, 10, 15), it('high-knees', 1, 30, 15), it('plank', 1, 40, 45)]
    },
    {
      id: 'home-upper', name: 'Upper Body Sculpt', place: 'home', rounds: 1,
      items: [it('pushup', 3, 10, 45), it('chair-dip', 3, 12, 45), it('mountain-climber', 3, 30, 30), it('plank', 3, 40, 30)]
    },
    {
      id: 'home-lower', name: 'Legs & Core Burn', place: 'home', rounds: 1,
      items: [it('squat', 3, 15, 40), it('lunge', 3, 12, 40), it('glute-bridge', 3, 15, 30), it('leg-raise', 3, 12, 30), it('crunch', 3, 15, 30)]
    },
    {
      id: 'gym-full', name: 'Full Body Fat Loss', place: 'gym', rounds: 1,
      items: [it('goblet-squat', 3, 12, 60), it('bench-press', 3, 10, 60), it('db-row', 3, 10, 60), it('shoulder-press', 3, 10, 60), it('plank', 3, 45, 30)]
    },
    {
      id: 'gym-push', name: 'Push Day', place: 'gym', rounds: 1,
      items: [it('bench-press', 4, 8, 90, 35), it('shoulder-press', 3, 10, 60), it('lateral-raise', 3, 12, 45), it('pushup', 2, 12, 45)]
    },
    {
      id: 'gym-pull', name: 'Pull & Legs', place: 'gym', rounds: 1,
      items: [it('deadlift', 4, 8, 90), it('lat-pulldown', 3, 12, 60), it('db-row', 3, 10, 60), it('bicep-curl', 3, 12, 45), it('db-lunge', 3, 10, 60)]
    }
  ];

  // English word of the day (with French translation) — to learn English while training
  const WORDS = [
    { en: 'Sweat', fr: 'Transpirer · la sueur', ex: 'No sweat, no progress.' },
    { en: 'Strength', fr: 'La force', ex: 'Strength grows one rep at a time.' },
    { en: 'To burn', fr: 'Brûler', ex: 'HIIT helps you burn fat faster.' },
    { en: 'Rest', fr: 'Le repos · se reposer', ex: 'Rest is part of the training.' },
    { en: 'Goal', fr: 'Un objectif', ex: 'My goal is to lose fat this year.' },
    { en: 'Lean', fr: 'Sec · mince et musclé', ex: 'I want a lean and strong body.' },
    { en: 'Stamina', fr: "L'endurance", ex: 'Running builds your stamina.' },
    { en: 'Core', fr: 'La sangle abdominale', ex: 'Keep your core tight.' },
    { en: 'Warm-up', fr: "L'échauffement", ex: 'Never skip your warm-up.' },
    { en: 'Cool-down', fr: 'Le retour au calme', ex: 'Stretch during your cool-down.' },
    { en: 'To stretch', fr: "S'étirer", ex: 'Stretch your legs after a run.' },
    { en: 'To breathe', fr: 'Respirer', ex: 'Breathe out when you push.' },
    { en: 'Consistency', fr: 'La régularité', ex: 'Consistency beats motivation.' },
    { en: 'Sore', fr: 'Courbaturé · avoir des courbatures', ex: 'My legs are sore today.' },
    { en: 'Bodyweight', fr: 'Le poids du corps', ex: 'You can train with just your bodyweight.' },
    { en: 'Dumbbell', fr: 'Un haltère', ex: 'Grab a pair of dumbbells.' },
    { en: 'To push', fr: 'Pousser', ex: 'Push through the last rep.' },
    { en: 'To pull', fr: 'Tirer', ex: 'Pull the bar to your chest.' },
    { en: 'Keep going', fr: 'Continue · ne lâche rien', ex: "Keep going, you're almost there!" },
    { en: 'Fat loss', fr: 'La perte de graisse', ex: 'Fat loss starts in the kitchen.' },
    { en: 'Set', fr: 'Une série', ex: 'Do three sets of ten.' },
    { en: 'Rep', fr: 'Une répétition', ex: 'Count every rep.' },
    { en: 'Progress', fr: 'Le progrès', ex: 'Small progress is still progress.' },
    { en: 'To get fit', fr: 'Se mettre en forme', ex: 'This year I will get fit.' },
    { en: 'Tough', fr: 'Dur · difficile', ex: 'That workout was tough!' },
    { en: 'Shredded', fr: 'Très sec, muscles dessinés', ex: 'One day I will be shredded.' },
    { en: 'Heart rate', fr: 'La fréquence cardiaque', ex: 'Get your heart rate up.' },
    { en: 'Hydrated', fr: 'Hydraté', ex: 'Stay hydrated, drink water.' }
  ];

  const RANKS = [
    { name: 'Rookie', min: 0, icon: '🌱' },
    { name: 'Challenger', min: 300, icon: '🔥' },
    { name: 'Athlete', min: 800, icon: '⚡' },
    { name: 'Warrior', min: 1600, icon: '🛡️' },
    { name: 'Beast', min: 2800, icon: '🦁' },
    { name: 'Legend', min: 4500, icon: '👑' }
  ];

  // Mini Coach ("Spark") lines by personality and mood (EN + FR translation)
  const COACH_LINES = {
    friendly: {
      ready: [
        { en: 'Ready to crush today, {name}? Even 15 minutes counts!', fr: 'Prêt à tout donner aujourd\'hui, {name} ? Même 15 minutes comptent !' },
        { en: 'Small steps every day build a brand new body.', fr: 'Les petits pas chaque jour bâtissent un tout nouveau corps.' },
        { en: 'Let\'s burn some energy and level up today!', fr: 'Brûlons de l\'énergie et montons de niveau aujourd\'hui !' }
      ],
      done: [
        { en: 'You showed up today! I\'m proud of you, {name}.', fr: 'Tu as répondu présent aujourd\'hui ! Je suis fier de toi, {name}.' },
        { en: 'Workout done! Now hydrate and let your muscles grow.', fr: 'Séance terminée ! Hydrate-toi bien et laisse tes muscles se construire.' }
      ],
      streak: [
        { en: '{streak} days in a row! Keep that fire alive!', fr: '{streak} jours d\'affilée ! Garde cette flamme allumée !' },
        { en: 'Consistency looks great on you, {name}!', fr: 'La régularité te va super bien, {name} !' }
      ],
      comeback: [
        { en: 'Missed a day? No stress — today is a fresh start.', fr: 'Un jour manqué ? Pas de stress — aujourd\'hui est un nouveau départ.' }
      ]
    },
    strict: {
      ready: [
        { en: 'No excuses, {name}. Lace up and start the timer.', fr: 'Aucune excuse, {name}. Prépare-toi et lance le chrono.' },
        { en: 'Fat doesn\'t burn itself. Hit Start now.', fr: 'La graisse ne brûle pas toute seule. Appuie sur Start.' },
        { en: 'Discipline beats motivation every single day.', fr: 'La discipline bat la motivation tous les jours.' }
      ],
      done: [
        { en: 'Solid work, soldier. Drink your water and recover.', fr: 'Bon boulot, soldat. Bois ton eau et récupère.' },
        { en: 'Mission complete. Tomorrow we go even harder.', fr: 'Mission accomplie. Demain on pousse encore plus fort.' }
      ],
      streak: [
        { en: '{streak}-day streak. Do NOT break the chain.', fr: 'Série de {streak} jours. Ne brise PAS la chaîne.' }
      ],
      comeback: [
        { en: 'You rested enough. Time to get back to work.', fr: 'Tu t\'es assez reposé. Retour au travail.' }
      ]
    },
    funny: {
      ready: [
        { en: 'Your future six-pack is waiting for you to tap Start.', fr: 'Tes futurs abdos attendent que tu appuies sur Start.' },
        { en: 'Sweat is just fat crying, {name}. Let\'s go!', fr: 'La sueur, c\'est juste la graisse qui pleure, {name}. On y va !' },
        { en: 'Don\'t skip leg day… I\'m watching you 👀', fr: 'Ne saute pas la séance jambes… je te surveille 👀' }
      ],
      done: [
        { en: 'Boom! You officially earned your couch time today.', fr: 'Boum ! Tu as officiellement mérité ton repos aujourd\'hui.' },
        { en: 'Look at you, turning into a machine!', fr: 'Regarde-toi, tu deviens une vraie machine !' }
      ],
      streak: [
        { en: '{streak} days straight! Are you even human?! 🔥', fr: '{streak} jours d\'affilée ! Tu es vraiment humain ?! 🔥' }
      ],
      comeback: [
        { en: 'I missed you! Let\'s pretend yesterday was a strategic rest.', fr: 'Tu m\'as manqué ! Disons qu\'hier était un repos stratégique.' }
      ]
    }
  };

  window.EXERCISES = EXERCISES;
  window.PRESETS = PRESETS;
  window.WORDS = WORDS;
  window.RANKS = RANKS;
  window.COACH_LINES = COACH_LINES;
})();

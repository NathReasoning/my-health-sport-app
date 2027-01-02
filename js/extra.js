/* My Health Sport — V3 extra content: more exercises, warm-up & stretch routines, new presets */
(function () {
  'use strict';
  const EX = window.EXERCISES, PRESETS = window.PRESETS, FIG = window.FIG;
  const P = FIG.P;

  /* ---------- new poses ---------- */
  const MARCH_A = [100, 36, 100, 54, 100, 106, 110, 78, 118, 62, 90, 80, 86, 98, 98, 143, 96, 180, 120, 122, 116, 154];
  const MARCH_B = [100, 36, 100, 54, 100, 106, 90, 80, 86, 98, 110, 78, 118, 62, 120, 122, 116, 154, 102, 143, 104, 180];
  const SJ_B = [100, 34, 100, 52, 100, 104, 80, 34, 72, 12, 120, 34, 128, 12, 80, 142, 68, 180, 105, 142, 107, 180];
  const SJ_C = [100, 34, 100, 52, 100, 104, 80, 34, 72, 12, 120, 34, 128, 12, 95, 142, 93, 180, 120, 142, 132, 180];
  const BOX_G = [104, 36, 102, 54, 100, 106, 110, 80, 124, 58, 118, 84, 130, 62, 88, 146, 76, 180, 116, 144, 130, 180];
  const BOX_J = [106, 36, 104, 54, 102, 106, 110, 80, 124, 58, 134, 64, 158, 58, 88, 146, 76, 180, 116, 144, 130, 180];
  const BOX_C = [108, 36, 106, 54, 102, 106, 132, 66, 158, 58, 118, 84, 130, 62, 88, 146, 76, 180, 116, 144, 130, 180];
  const WS_A = [74, 58, 74, 76, 76, 132, 90, 104, 108, 128, 92, 106, 110, 130, 120, 134, 122, 180, 122, 134, 124, 180];
  const WS_B = [74, 60, 74, 78, 76, 132, 90, 104, 108, 128, 92, 106, 110, 130, 120, 134, 122, 180, 122, 134, 124, 180];
  const SM_DOWN = [46, 166, 58, 170, 110, 172, 40, 172, 22, 174, 42, 172, 22, 174, 140, 174, 170, 176, 142, 174, 172, 176];
  const SM_UP = [44, 152, 56, 160, 110, 170, 36, 160, 18, 150, 38, 160, 20, 150, 142, 162, 172, 150, 144, 162, 174, 150];
  const CALF_UP = [100, 28, 100, 46, 100, 98, 98, 72, 98, 96, 102, 72, 104, 96, 98, 136, 96, 180, 102, 136, 104, 180];
  const SUMO_UP = [100, 36, 100, 54, 100, 106, 90, 84, 98, 92, 110, 84, 102, 92, 84, 143, 72, 180, 116, 143, 128, 180];
  const SUMO_DOWN = [100, 70, 100, 88, 100, 138, 90, 108, 98, 116, 110, 108, 102, 116, 70, 158, 66, 180, 130, 158, 134, 180];
  const RDL_DOWN = [164, 82, 147, 88, 98, 106, 148, 112, 148, 136, 150, 112, 150, 136, 102, 143, 96, 180, 106, 143, 104, 180];
  const PUK_UP = [150, 124, 136, 134, 88, 158, 134, 156, 136, 178, 138, 156, 140, 178, 62, 178, 36, 158, 64, 178, 38, 158];
  const PUK_DOWN = [150, 150, 136, 158, 88, 172, 112, 162, 136, 178, 114, 162, 140, 178, 62, 178, 36, 164, 64, 178, 38, 164];
  const TW_A = [100, 36, 100, 54, 100, 106, 80, 58, 60, 60, 126, 58, 140, 58, 95, 143, 93, 180, 105, 143, 107, 180];
  const TW_B = [100, 36, 100, 54, 100, 106, 74, 58, 60, 58, 124, 58, 148, 58, 95, 143, 93, 180, 105, 143, 107, 180];
  const LSW_A = [100, 36, 100, 54, 100, 106, 84, 70, 70, 84, 112, 70, 124, 84, 118, 140, 140, 164, 102, 143, 104, 180];
  const LSW_B = [100, 36, 100, 54, 100, 106, 84, 70, 70, 84, 112, 70, 124, 84, 86, 144, 66, 170, 102, 143, 104, 180];
  const QS_A = [100, 36, 100, 54, 100, 106, 112, 76, 124, 84, 90, 100, 80, 118, 98, 143, 96, 180, 98, 144, 80, 118];
  const QS_B = [100, 36, 100, 54, 100, 106, 112, 76, 124, 84, 88, 96, 78, 112, 98, 143, 96, 180, 98, 144, 78, 112];
  const HF_A = [166, 94, 149, 97, 98, 106, 152, 126, 148, 156, 154, 126, 150, 156, 98, 143, 96, 180, 102, 143, 104, 180];
  const HF_B = [165, 124, 148, 116, 98, 106, 152, 142, 150, 172, 154, 142, 152, 172, 98, 143, 96, 180, 102, 143, 104, 180];
  const COB_DOWN = [60, 166, 72, 170, 112, 172, 82, 176, 74, 176, 84, 176, 76, 176, 142, 174, 172, 176, 144, 174, 174, 176];
  const COB_UP = [66, 132, 74, 148, 112, 172, 78, 164, 80, 176, 80, 164, 82, 176, 142, 174, 172, 176, 144, 174, 174, 176];
  const CS_A = [124, 50, 116, 68, 92, 116, 134, 76, 150, 80, 136, 78, 152, 82, 128, 148, 124, 180, 72, 148, 52, 180];
  const CS_B = [126, 52, 118, 70, 94, 118, 134, 78, 150, 82, 136, 80, 152, 84, 130, 150, 126, 180, 72, 150, 52, 180];
  const TR_EXT = [46, 164, 58, 170, 110, 172, 38, 166, 18, 166, 40, 168, 20, 168, 140, 174, 170, 176, 142, 174, 172, 176];
  const TR_PULL = [46, 154, 58, 162, 110, 171, 80, 152, 56, 162, 82, 154, 58, 164, 140, 174, 170, 176, 142, 174, 172, 176];
  const IR_DOWN = [46, 128, 60, 134, 114, 154, 62, 110, 62, 92, 66, 110, 66, 92, 142, 165, 166, 176, 144, 167, 168, 176];
  const IR_UP = [48, 96, 62, 102, 114, 142, 78, 108, 62, 92, 80, 110, 66, 92, 142, 160, 166, 176, 144, 162, 168, 176];
  const PK_UP = [118, 118, 108, 108, 82, 78, 124, 144, 136, 178, 126, 144, 138, 178, 66, 128, 46, 178, 68, 128, 48, 178];
  const PK_DOWN = [128, 154, 112, 138, 84, 88, 110, 152, 136, 178, 112, 154, 138, 178, 68, 134, 46, 178, 70, 134, 48, 178];
  const PY_DOWN = [46, 166, 58, 170, 110, 172, 42, 172, 22, 174, 44, 172, 24, 174, 140, 174, 170, 176, 142, 174, 172, 176];
  const PY_UP = [44, 154, 56, 162, 110, 171, 66, 146, 86, 142, 68, 148, 88, 144, 140, 174, 170, 176, 142, 174, 172, 176];
  const SS_UP = [104, 38, 102, 56, 100, 108, 92, 82, 98, 104, 112, 82, 106, 104, 80, 128, 54, 146, 120, 144, 130, 180];
  const SS_DOWN = [106, 66, 102, 84, 98, 132, 90, 110, 96, 130, 110, 110, 104, 130, 80, 162, 54, 146, 128, 140, 130, 180];
  const SB_DOWN = [50, 168, 62, 174, 104, 176, 82, 178, 104, 178, 84, 178, 106, 178, 128, 150, 144, 178, 118, 144, 132, 112];
  const SB_UP = [50, 168, 62, 174, 102, 146, 82, 178, 104, 178, 84, 178, 106, 178, 130, 140, 144, 178, 112, 112, 122, 82];

  FIG.addAnims({
    march: { poses: [MARCH_A, MARCH_B], dur: 420, hold: 40 },
    stepjack: { poses: [P.FSTAND, SJ_B, P.FSTAND, SJ_C], dur: 380, hold: 40, front: true },
    boxing: { poses: [BOX_G, BOX_J, BOX_G, BOX_C], dur: 260, hold: 30 },
    wallsit: { poses: [WS_A, WS_B], dur: 1800, hold: 200 },
    superman: { poses: [SM_DOWN, SM_UP], dur: 900, hold: 500 },
    calf: { poses: [P.STAND, CALF_UP], dur: 700, hold: 250 },
    sumo: { poses: [SUMO_UP, SUMO_DOWN], dur: 1000, hold: 250, front: true },
    rdl: { poses: [P.STAND, RDL_DOWN], dur: 1200, hold: 300, prop: 'db' },
    kneepush: { poses: [PUK_UP, PUK_DOWN], dur: 900, hold: 200 },
    armcircles: { poses: [P.LAT_UP, P.SP_UP, P.LAT_UP, P.LAT_DOWN], dur: 650, hold: 20, front: true },
    twist: { poses: [TW_A, TW_B], dur: 700, hold: 60, front: true },
    legswing: { poses: [LSW_A, LSW_B], dur: 700, hold: 40 },
    quadstretch: { poses: [QS_A, QS_B], dur: 2400, hold: 600 },
    hamstretch: { poses: [HF_A, HF_B], dur: 2600, hold: 700 },
    cobra: { poses: [COB_DOWN, COB_UP], dur: 1600, hold: 900 },
    calfstretch: { poses: [CS_A, CS_B], dur: 2200, hold: 600 },
    chestopen: { poses: [P.SP_DOWN, P.LAT_UP], dur: 1600, hold: 700, front: true },
    towelrow: { poses: [TR_EXT, TR_PULL], dur: 1000, hold: 350 },
    invrow: { poses: [IR_DOWN, IR_UP], dur: 1050, hold: 250 },
    pikepush: { poses: [PK_UP, PK_DOWN], dur: 1050, hold: 200 },
    proneytw: { poses: [PY_DOWN, PY_UP], dur: 1100, hold: 400 },
    splitsquat: { poses: [SS_UP, SS_DOWN], dur: 1150, hold: 220 },
    singlebridge: { poses: [SB_DOWN, SB_UP], dur: 1000, hold: 350 }
  });

  /* ---------- new exercises ---------- */
  const add = (id, o) => { EX[id] = o; };

  add('march', {
    name: 'Marching on the Spot', place: 'both', group: 'cardio', muscles: 'Legs · Cardio', type: 'time', value: 40, anim: 'march', met: 3.8,
    cues: ['Lift your knees at a steady pace.', 'Swing your arms opposite to your legs.', 'Low impact: no jumping, easy on your joints.'],
    fr: { name: 'Marche sur place', muscles: 'Jambes · Cardio', cues: ['Montez les genoux à un rythme régulier.', 'Balancez les bras à l’opposé des jambes.', 'Sans impact : aucun saut, doux pour les articulations.'] }
  });
  add('step-jack', {
    name: 'Step Jacks (no jump)', place: 'both', group: 'cardio', muscles: 'Full body · Cardio', type: 'time', value: 40, anim: 'stepjack', met: 5.5,
    cues: ['Step one foot out while your arms go up.', 'Come back to the middle and switch sides.', 'No jumping: keep it smooth and quiet.'],
    fr: { name: 'Jacks sans saut', muscles: 'Corps entier · Cardio', cues: ['Écartez un pied sur le côté en levant les bras.', 'Revenez au centre et changez de côté.', 'Pas de saut : restez fluide et silencieux.'] }
  });
  add('shadow-box', {
    name: 'Shadow Boxing', place: 'both', group: 'cardio', muscles: 'Shoulders · Core · Cardio', type: 'time', value: 40, anim: 'boxing', met: 6,
    cues: ['Stay light on your feet, hands up.', 'Jab, cross: rotate your hips with every punch.', 'Breathe out sharply on each punch.'],
    fr: { name: 'Boxe dans le vide', muscles: 'Épaules · Gainage · Cardio', cues: ['Restez léger sur vos appuis, garde haute.', 'Direct, croisé : tournez les hanches à chaque coup.', 'Expirez fort à chaque coup.'] }
  });
  add('sumo-squat', {
    name: 'Sumo Squats', place: 'both', group: 'legs', muscles: 'Legs · Glutes', type: 'reps', value: 15, anim: 'sumo', met: 5,
    cues: ['Feet wide, toes pointing out.', 'Sit straight down between your legs.', 'Squeeze your glutes as you stand.'],
    fr: { name: 'Squats sumo', muscles: 'Jambes · Fessiers', cues: ['Pieds écartés, pointes vers l’extérieur.', 'Descendez bien droit entre les jambes.', 'Serrez les fessiers en remontant.'] }
  });
  add('calf-raise', {
    name: 'Calf Raises', place: 'both', group: 'legs', muscles: 'Calves', type: 'reps', value: 20, anim: 'calf', met: 3,
    cues: ['Stand tall, feet hip-width apart.', 'Rise up on your toes as high as you can.', 'Lower slowly.'],
    fr: { name: 'Montées sur pointes', muscles: 'Mollets', cues: ['Tenez-vous droit, pieds largeur de hanches.', 'Montez sur la pointe des pieds le plus haut possible.', 'Redescendez lentement.'] }
  });
  add('wall-sit', {
    name: 'Wall Sit', place: 'both', group: 'legs', muscles: 'Legs · Glutes', type: 'time', value: 40, anim: 'wallsit', met: 4,
    cues: ['Back flat against the wall.', 'Thighs parallel to the floor, knees at 90 degrees.', 'Breathe and hold.'],
    fr: { name: 'Chaise contre le mur', muscles: 'Jambes · Fessiers', cues: ['Dos bien plaqué contre le mur.', 'Cuisses parallèles au sol, genoux à 90 degrés.', 'Respirez et tenez la position.'] }
  });
  add('knee-pushup', {
    name: 'Knee Push-ups', place: 'both', group: 'upper', muscles: 'Chest · Triceps · Shoulders', type: 'reps', value: 12, anim: 'kneepush', met: 4,
    cues: ['Knees on the floor, body straight from knees to head.', 'Lower your chest towards the floor.', 'Push up with control.'],
    fr: { name: 'Pompes sur les genoux', muscles: 'Pectoraux · Triceps · Épaules', cues: ['Genoux au sol, corps aligné des genoux à la tête.', 'Descendez la poitrine vers le sol.', 'Remontez en contrôlant.'] }
  });
  add('superman', {
    name: 'Superman', place: 'both', group: 'core', muscles: 'Lower back · Glutes', type: 'reps', value: 12, anim: 'superman', met: 3.5,
    cues: ['Lie face down, arms stretched forward.', 'Lift your arms, chest and legs at the same time.', 'Hold for a second, then lower slowly.'],
    fr: { name: 'Superman', muscles: 'Bas du dos · Fessiers', cues: ['Allongé sur le ventre, bras tendus devant.', 'Levez bras, poitrine et jambes en même temps.', 'Tenez une seconde, puis redescendez lentement.'] }
  });
  add('rdl', {
    name: 'Romanian Deadlift (dumbbells)', place: 'gym', group: 'legs', muscles: 'Hamstrings · Glutes · Back', type: 'reps', value: 10, anim: 'rdl', met: 6, equip: true, kg: 14,
    cues: ['Slight bend in the knees, flat back.', 'Push your hips back and slide the weights down your legs.', 'Feel the stretch in your hamstrings, then drive the hips forward.'],
    fr: { name: 'Soulevé de terre roumain (haltères)', muscles: 'Ischios · Fessiers · Dos', cues: ['Genoux légèrement fléchis, dos plat.', 'Reculez les hanches et faites glisser les haltères le long des jambes.', 'Sentez l’étirement des ischios, puis avancez les hanches.'] }
  });
  add('hip-thrust', {
    name: 'Hip Thrust', place: 'gym', group: 'legs', muscles: 'Glutes · Hamstrings', type: 'reps', value: 12, anim: 'bridge', met: 5, equip: true, kg: 20,
    cues: ['Upper back on a bench, weight on your hips.', 'Drive your hips up by squeezing your glutes.', 'Pause at the top, lower with control.'],
    fr: { name: 'Hip thrust', muscles: 'Fessiers · Ischios', cues: ['Haut du dos sur un banc, charge sur les hanches.', 'Montez le bassin en serrant les fessiers.', 'Marquez une pause en haut, redescendez en contrôle.'] }
  });
  // V5.8: Home pull & unilateral strength moves
  add('towel-row', {
    name: 'Floor Towel Pull', place: 'both', group: 'upper', muscles: 'Back · Biceps · Rear delts', type: 'reps', value: 12, anim: 'towelrow', met: 4.5,
    cues: ['Lie face down holding a towel taut in front of you.', 'Pull the towel toward your chest, squeezing shoulder blades.', 'Hold 1 second and extend slowly with tension.'],
    fr: { name: 'Tirage serviette au sol', muscles: 'Dos · Biceps · Arrière d’épaule', cues: ['Allongé sur le ventre, tendez une serviette devant vous.', 'Tirez la serviette vers la poitrine en serrant les omoplates.', 'Tenez 1 seconde puis retendez lentement.'] }
  });
  add('inverted-row', {
    name: 'Inverted Row (under table)', place: 'home', group: 'upper', muscles: 'Back · Biceps · Core', type: 'reps', value: 10, anim: 'invrow', met: 5.5,
    cues: ['Grip the edge of a sturdy table, body straight.', 'Pull your chest up to the edge by driving elbows back.', 'Lower under full control without sagging your hips.'],
    fr: { name: 'Rowing inversé (table)', muscles: 'Dos · Biceps · Gainage', cues: ['Saisissez le rebord d’une table solide, corps bien gainé.', 'Tirez la poitrine vers le rebord en reculant les coudes.', 'Redescendez lentement sans creuser le bassin.'] }
  });
  add('pike-pushup', {
    name: 'Pike Push-ups', place: 'both', group: 'upper', muscles: 'Shoulders · Triceps', type: 'reps', value: 10, anim: 'pikepush', met: 5.5,
    cues: ['Form an inverted V with hips pushed high.', 'Lower the crown of your head forward between your hands.', 'Press back up smoothly through your shoulders.'],
    fr: { name: 'Pompes piquées', muscles: 'Épaules · Triceps', cues: ['Formez un V inversé avec les hanches bien hautes.', 'Descendez le sommet du crâne entre les mains.', 'Repoussez le sol avec contrôle par les épaules.'] }
  });
  add('prone-ytw', {
    name: 'Prone Y-T-W Raises', place: 'both', group: 'upper', muscles: 'Upper back · Shoulders', type: 'reps', value: 12, anim: 'proneytw', met: 3.5,
    cues: ['Lie face down, thumbs pointing upward.', 'Lift your arms in Y, then T, then W shapes.', 'Pause briefly to activate your upper back and posture.'],
    fr: { name: 'Élévations Y-T-W au sol', muscles: 'Haut du dos · Épaules', cues: ['Allongé sur le ventre, pouces orientés vers le haut.', 'Levez les bras en Y, puis en T, puis en W.', 'Marquez une courte pause pour renforcer la posture.'] }
  });
  add('split-squat', {
    name: 'Bulgarian Split Squats', place: 'both', group: 'legs', muscles: 'Quads · Glutes · Balance', type: 'reps', value: 10, anim: 'splitsquat', met: 5.5,
    cues: ['Rest your rear foot on a chair or bench behind you.', 'Lower straight down until your front thigh is parallel.', 'Drive through your front heel; switch legs halfway.'],
    fr: { name: 'Squats bulgares', muscles: 'Quadriceps · Fessiers · Équilibre', cues: ['Posez le pied arrière sur une chaise ou un banc.', 'Descendez bien droit jusqu’à la cuisse parallèle.', 'Poussez sur le talon avant ; changez de jambe à mi-série.'] }
  });
  add('single-bridge', {
    name: 'Single-Leg Glute Bridge', place: 'both', group: 'legs', muscles: 'Glutes · Hamstrings', type: 'reps', value: 12, anim: 'singlebridge', met: 4.0,
    cues: ['Lie on your back with one leg extended skyward.', 'Press through your planted heel to lift your hips level.', 'Squeeze glutes at the top; switch sides halfway.'],
    fr: { name: 'Pont fessier unilatéral', muscles: 'Fessiers · Ischios', cues: ['Allongé sur le dos, une jambe tendue vers le haut.', 'Poussez sur le talon au sol pour aligner le bassin.', 'Serrez les fessiers en haut ; changez de côté à mi-série.'] }
  });

  // warm-up & mobility
  add('arm-circles', {
    name: 'Arm Circles', place: 'both', group: 'mobility', muscles: 'Shoulders', type: 'time', value: 30, anim: 'armcircles', met: 2.5,
    cues: ['Arms out to the sides.', 'Draw big smooth circles.', 'Switch direction halfway.'],
    fr: { name: 'Cercles de bras', muscles: 'Épaules', cues: ['Bras tendus sur les côtés.', 'Tracez de grands cercles fluides.', 'Changez de sens à mi-parcours.'] }
  });
  add('torso-twist', {
    name: 'Torso Twists', place: 'both', group: 'mobility', muscles: 'Core · Spine', type: 'time', value: 30, anim: 'twist', met: 2.5,
    cues: ['Feet planted, arms out.', 'Rotate your upper body side to side.', 'Keep your hips facing forward.'],
    fr: { name: 'Rotations du buste', muscles: 'Gainage · Colonne', cues: ['Pieds ancrés, bras écartés.', 'Tournez le haut du corps d’un côté à l’autre.', 'Gardez les hanches face à vous.'] }
  });
  add('leg-swings', {
    name: 'Leg Swings', place: 'both', group: 'mobility', muscles: 'Hips · Hamstrings', type: 'time', value: 30, anim: 'legswing', met: 2.5,
    cues: ['Hold onto something if you need balance.', 'Swing one leg forward and back.', 'Keep it loose, then switch legs.'],
    fr: { name: 'Balancés de jambe', muscles: 'Hanches · Ischios', cues: ['Tenez-vous à un support si besoin.', 'Balancez une jambe d’avant en arrière.', 'Restez relâché, puis changez de jambe.'] }
  });
  add('quad-stretch', {
    name: 'Quad Stretch', place: 'both', group: 'mobility', muscles: 'Quads', type: 'time', value: 30, anim: 'quadstretch', met: 2,
    cues: ['Pull your heel towards your glute.', 'Knees together, hips pushed slightly forward.', 'Breathe slowly, switch legs halfway.'],
    fr: { name: 'Étirement des quadriceps', muscles: 'Quadriceps', cues: ['Ramenez le talon vers la fesse.', 'Genoux serrés, hanches légèrement en avant.', 'Respirez lentement, changez de jambe à mi-parcours.'] }
  });
  add('hamstring-stretch', {
    name: 'Hamstring Stretch', place: 'both', group: 'mobility', muscles: 'Hamstrings · Lower back', type: 'time', value: 30, anim: 'hamstretch', met: 2,
    cues: ['Fold forward from your hips.', 'Legs almost straight, let your arms hang.', 'Relax your neck and breathe out.'],
    fr: { name: 'Étirement des ischios', muscles: 'Ischios · Bas du dos', cues: ['Penchez-vous en avant depuis les hanches.', 'Jambes presque tendues, laissez pendre les bras.', 'Relâchez la nuque et expirez.'] }
  });
  add('calf-stretch', {
    name: 'Calf Stretch', place: 'both', group: 'mobility', muscles: 'Calves', type: 'time', value: 30, anim: 'calfstretch', met: 2,
    cues: ['Hands on a wall, one leg back.', 'Keep the back heel on the floor.', 'Lean forward gently, switch legs halfway.'],
    fr: { name: 'Étirement des mollets', muscles: 'Mollets', cues: ['Mains sur un mur, une jambe en arrière.', 'Gardez le talon arrière au sol.', 'Penchez-vous doucement, changez de jambe à mi-parcours.'] }
  });
  add('cobra', {
    name: 'Cobra Stretch', place: 'both', group: 'mobility', muscles: 'Abs · Lower back', type: 'time', value: 30, anim: 'cobra', met: 2,
    cues: ['Lie face down, hands under your shoulders.', 'Press up and open your chest.', 'Keep your hips on the floor and breathe.'],
    fr: { name: 'Étirement du cobra', muscles: 'Abdos · Bas du dos', cues: ['Allongé sur le ventre, mains sous les épaules.', 'Poussez et ouvrez la poitrine.', 'Gardez le bassin au sol et respirez.'] }
  });
  add('chest-opener', {
    name: 'Chest Opener', place: 'both', group: 'mobility', muscles: 'Chest · Shoulders', type: 'time', value: 30, anim: 'chestopen', met: 2,
    cues: ['Start with your hands at your shoulders.', 'Open your arms wide and squeeze your shoulder blades.', 'Breathe in as you open.'],
    fr: { name: 'Ouverture de poitrine', muscles: 'Pectoraux · Épaules', cues: ['Commencez avec les mains aux épaules.', 'Ouvrez grand les bras en serrant les omoplates.', 'Inspirez en ouvrant.'] }
  });

  /* ---------- new presets ---------- */
  const it = (ex, sets, value, rest, kg) => {
    const e = EX[ex];
    return { ex, sets, value, type: e.type, rest, kg: kg != null ? kg : (e.kg || 0) };
  };
  // V5.8: Upgrade home-upper to a balanced 1:1 push/pull routine
  const homeUpper = PRESETS.find((p) => p.id === 'home-upper');
  if (homeUpper) {
    homeUpper.items = [it('pushup', 3, 10, 45), it('inverted-row', 3, 10, 45), it('pike-pushup', 3, 10, 45), it('towel-row', 3, 12, 35), it('plank', 3, 40, 30)];
  }
  PRESETS.push(
    { id: 'warmup-3', name: 'Quick Warm-up', place: 'both', kind: 'warmup', rounds: 1,
      items: [it('march', 1, 30, 5), it('arm-circles', 1, 30, 5), it('torso-twist', 1, 30, 5), it('leg-swings', 1, 30, 5), it('step-jack', 1, 30, 0)] },
    { id: 'stretch-4', name: 'Cool-down Stretch', place: 'both', kind: 'stretch', rounds: 1,
      items: [it('quad-stretch', 1, 30, 5), it('hamstring-stretch', 1, 30, 5), it('calf-stretch', 1, 30, 5), it('chest-opener', 1, 30, 5), it('cobra', 1, 30, 0)] },
    { id: 'home-lowimpact', name: 'Low-Impact Cardio', place: 'home', rounds: 3,
      items: [it('march', 1, 40, 10), it('step-jack', 1, 40, 10), it('shadow-box', 1, 40, 10), it('sumo-squat', 1, 15, 10), it('calf-raise', 1, 20, 20)] },
    { id: 'home-core', name: 'Core Crusher', place: 'home', rounds: 1,
      items: [it('plank', 3, 40, 30), it('superman', 3, 12, 30), it('crunch', 3, 15, 30), it('leg-raise', 3, 12, 30), it('wall-sit', 2, 40, 30)] },
    { id: 'gym-legs', name: 'Leg Day (Dumbbells)', place: 'gym', rounds: 1,
      items: [it('goblet-squat', 3, 12, 60), it('rdl', 3, 10, 60), it('db-lunge', 3, 10, 60), it('hip-thrust', 3, 12, 60), it('calf-raise', 3, 20, 30)] },
    // V5.8: Balanced scientifically structured presets
    { id: 'home-beginner-full', name: 'Beginner Full Body', place: 'home', rounds: 1,
      items: [it('knee-pushup', 3, 10, 45), it('towel-row', 3, 12, 40), it('squat', 3, 12, 40), it('glute-bridge', 3, 15, 30), it('plank', 2, 30, 30)] },
    { id: 'home-strength', name: 'Home Strength Push/Pull', place: 'home', rounds: 1,
      items: [it('pushup', 4, 12, 60), it('inverted-row', 4, 10, 60), it('pike-pushup', 3, 10, 60), it('split-squat', 3, 10, 60), it('single-bridge', 3, 12, 45), it('plank', 3, 45, 30)] },
    { id: 'gym-pull-back', name: 'Pure Pull Day', place: 'gym', rounds: 1,
      items: [it('lat-pulldown', 4, 10, 75), it('db-row', 4, 10, 75), it('rdl', 3, 10, 75), it('bicep-curl', 3, 12, 45), it('prone-ytw', 2, 12, 35)] },
    { id: 'gym-upper', name: 'Upper Body Hypertrophy', place: 'gym', rounds: 1,
      items: [it('bench-press', 4, 8, 90, 35), it('db-row', 4, 10, 75), it('shoulder-press', 3, 10, 60), it('lat-pulldown', 3, 10, 60), it('lateral-raise', 3, 12, 45), it('bicep-curl', 3, 12, 45)] }
  );
})();

/* My Health Sport — i18n (EN source strings -> FR) */
(function () {
  'use strict';

  var KEY = 'mhs.v1';
  var lang = 'en';
  try {
    var saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.settings && saved.settings.lang) lang = saved.settings.lang;
    else if (saved && saved.onboarded) lang = 'fr'; // existing user (French speaker) migrating to V3
    else lang = /^fr/i.test(navigator.language || '') ? 'fr' : 'en';
  } catch (e) { lang = /^fr/i.test(navigator.language || '') ? 'fr' : 'en'; }
  document.documentElement.lang = lang;

  /* ---------- UI dictionary (exact text -> French) ---------- */
  var FR = {
    // nav & places
    'Today': "Aujourd'hui", 'Workouts': 'Séances', 'Progress': 'Progrès', 'Me': 'Moi',
    'Home': 'Maison', 'Gym': 'Salle', 'Home & Gym': 'Maison & Salle',
    'Late night grind': 'Séance de nuit', 'Good morning': 'Bonjour', 'Good afternoon': 'Bon après-midi', 'Good evening': 'Bonsoir',
    'Champion': 'Champion', 'day': 'jour', 'days': 'jours', 'Streak Freezes': 'Gels de série',
    // coach
    'Spark · Your Coach': 'Spark · Votre coach', 'Listen to Spark': 'Écouter Spark',
    'Level up!': 'Niveau supérieur !',
    // today
    'Start workout': 'Démarrer la séance', 'Create one': 'En créer une',
    'Finish 1 workout': 'Terminer 1 séance', 'Drink 8 glasses of water': "Boire 8 verres d'eau",
    'Log your weight or measurements': 'Noter votre poids ou vos mensurations',
    'Bonus claimed ✓': 'Bonus récupéré ✓',
    'Hydration 💧': 'Hydratation 💧', 'Remove glass': 'Retirer un verre', '1 glass': '1 verre',
    'Weekly goal': 'Objectif hebdo', 'workouts this week': 'séances cette semaine', 'this week': 'cette semaine',
    'Minutes': 'Minutes', 'Burned': 'Brûlées', 'More workouts': 'Autres séances',
    // workouts
    'Your training': 'Votre entraînement', 'New workout': 'Nouvelle séance', 'Create a custom workout': 'Créer une séance perso',
    'Exercise library': "Bibliothèque d'exercices", 'tap to learn': 'touche pour voir',
    'All': 'Tout', 'Cardio': 'Cardio', 'Legs': 'Jambes', 'Upper body': 'Haut du corps', 'Core': 'Gainage',
    'Edit': 'Modifier', 'Start': 'Démarrer',
    // feelings / badges
    'Brutal': 'Brutal', 'Hard': 'Dur', 'Good': 'Bien', 'Easy': 'Facile', 'On fire': 'En feu',
    'First step': 'Premier pas', '1 workout': '1 séance', '3-day streak': 'Série de 3 jours',
    'Unstoppable': 'Inarrêtable', '7-day streak': 'Série de 7 jours', 'Committed': 'Engagé', '10 workouts': '10 séances',
    'Donut melter': 'Fondeur de donuts', '2,000 kcal': '2 000 kcal', 'Beast mode': 'Mode bête', '30 workouts': '30 séances',
    // progress
    'Keep the fire burning': 'Gardez la flamme allumée', 'Streak': 'Série', 'Last 5 weeks': '5 dernières semaines',
    'Weight': 'Poids', 'Goal reached 🎉': 'Objectif atteint 🎉', "Today's weight (kg)": 'Poids du jour (kg)', 'Log': 'Noter',
    'Log your weight a few times to see your curve 📉': 'Notez votre poids quelques fois pour voir votre courbe 📉',
    'Body measurements': 'Mensurations', 'Track fat loss & muscle gain': 'Suivez votre perte de gras et votre prise de muscle',
    'Waist': 'Taille', 'Chest': 'Poitrine', 'Arms': 'Bras', 'Thighs': 'Cuisses', 'Not logged': 'Non renseigné', 'Badges': 'Badges',
    'History': 'Historique', 'Your finished workouts will show up here.': 'Vos séances terminées apparaîtront ici.',
    'Go crush your first one 💪': 'Lancez votre première séance 💪', 'Delete': 'Supprimer',
    // settings
    'Make it yours': 'Personnalise', 'Settings': 'Réglages', 'Profile': 'Profil', 'Name': 'Prénom',
    'Weight (kg)': 'Poids (kg)', 'Goal (kg)': 'Objectif (kg)', 'Weekly goal (workouts)': 'Objectif hebdo (séances)',
    'Language': 'Langue', 'App & coach language': "Langue de l'app et du coach",
    'Coach': 'Coach', "Spark's personality": 'Personnalité de Spark', 'How your mini coach talks to you': 'La façon dont votre coach vous parle',
    '😊 Friendly': '😊 Sympa', '🫡 Strict': '🫡 Strict', '😂 Funny': '😂 Drôle',
    'Voice coach': 'Coach vocal', 'Announces exercises, sets and rest': 'Annonce les exercices, séries et repos',
    'Voice': 'Voix', 'Coach voice': 'Voix du coach', 'Automatic (best available)': 'Automatique (la meilleure dispo)',
    'Pick the most natural voice on your phone. Download "Enhanced" or "Premium" voices in your phone settings for even better quality.': 'Choisissez la voix la plus naturelle de votre téléphone. Téléchargez les voix « Améliorées » ou « Premium » dans les réglages du téléphone pour une qualité encore meilleure.',
    'No voice found for this language on this device.': 'Aucune voix trouvée pour cette langue sur cet appareil.',
    'Speech speed': 'Vitesse de la voix', 'Beeps': 'Bips', 'Countdown sounds 3 · 2 · 1': 'Sons du compte à rebours 3 · 2 · 1',
    'Test the coach': 'Tester le coach', 'Defaults': 'Par défaut', 'Default rest for new exercises (sec)': 'Repos par défaut pour les nouveaux exercices (s)',
    'Data': 'Données', 'Everything stays private on this phone. Export a backup from time to time.': 'Tout reste privé sur ce téléphone. Pensez à exporter une sauvegarde de temps en temps.',
    'Export': 'Exporter', 'Import': 'Importer', 'Restore default workouts': 'Restaurer les séances par défaut', 'Erase all data': 'Effacer toutes les données',
    'Install on your phone': 'Installer sur votre téléphone', 'iPhone: Safari → Share →': 'iPhone : Safari → Partager →',
    'Add to Home Screen': "Sur l'écran d'accueil", 'Android: Chrome → ⋮ →': 'Android : Chrome → ⋮ →', 'Install app': "Installer l'application",
    'It works offline once installed.': 'Fonctionne hors ligne une fois installée.',
    // info sheet / editor
    'Listen (EN)': 'Écouter', 'Listen': 'Écouter', 'Got it': 'Compris',
    'Edit workout': 'Modifier la séance', 'Save': 'Enregistrer', 'e.g. Morning Shred': 'ex. Brûle-graisse du matin',
    'Workshop': 'Lieu', 'Rounds (circuit)': 'Tours (circuit)', 'No exercises yet. Add your first move 👇': "Pas encore d'exercice. Ajoutez votre premier mouvement 👇",
    'Add exercise': 'Ajouter un exercice', 'Duplicate': 'Dupliquer', 'Sets': 'Séries', 'Time': 'Durée', 'Reps': 'Reps', 'Rest': 'Repos',
    'TIME ⇄': 'DURÉE ⇄', 'REPS ⇄': 'REPS ⇄', 'Decrease': 'Diminuer', 'Increase': 'Augmenter', 'Move up': 'Monter', 'Move down': 'Descendre',
    'Remove': 'Retirer', 'Close': 'Fermer', 'Back': 'Retour',
    // player
    'GET READY': 'PRÊT ?', 'WORK': 'EFFORT', 'REST': 'REPOS', 'First exercise': 'Premier exercice', 'sec': 'sec', 'reps': 'reps',
    'Quit': 'Quitter', 'Previous': 'Précédent', 'Next': 'Suivant', 'Pause': 'Pause', 'Resume': 'Reprendre', 'Done': 'Fait', 'DONE': 'FAIT',
    'Skip rest': 'Passer le repos', 'Skip · Start now': 'Passer · Démarrer', '+15s': '+15 s',
    'Breathe deeply. Shake it out. Drink some water 💧': "Respirez profondément. Relâchez-vous. Buvez un peu d'eau 💧",
    'Clear some space and get in position.': "Faites de la place et mettez-vous en position.",
    'Workout': 'Séance', 'complete!': 'terminée !', 'Kcal': 'Kcal', 'How did it feel?': "Comment c'était ?", 'Finish': 'Terminer',
    // measurements
    'Log today (cm)': "Noter aujourd'hui (cm)", 'Waist (cm)': 'Taille (cm)', 'Chest (cm)': 'Poitrine (cm)', 'Arms (cm)': 'Bras (cm)', 'Thighs (cm)': 'Cuisses (cm)',
    'Cancel': 'Annuler', 'Save (+15 XP)': 'Enregistrer (+15 XP)',
    // onboarding
    'New year.': 'Nouvelle année.', 'New you.': 'Nouveau départ.', 'Burn fat, build muscle, feel great.': 'Brûlez du gras, gagnez du muscle, sentez-vous au mieux.',
    "Let's set up your coach.": 'Configurons votre coach.', 'Your name': 'Votre prénom', 'Workouts per week': 'Séances par semaine',
    'Where do you train right now?': "Où vous entraînez-vous en ce moment ?", "Let's go": "C'est parti",
    // toasts
    'Streak Freeze saved your streak!': 'Le gel de série a sauvé votre série !', '❄️ Streak Freeze saved your streak!': '❄️ Un gel de série a sauvé votre série !',
    'Quest complete! +30 XP ✨': 'Quête terminée ! +30 XP ✨', 'All 3 quests done! +80 XP 🔥': 'Les 3 quêtes terminées ! +80 XP 🔥',
    'Weight logged! +15 XP ✓': 'Poids noté ! +15 XP ✓', 'Measurements saved! +15 XP ✓': 'Mensurations enregistrées ! +15 XP ✓',
    'Spark updated ✨': 'Spark mis à jour ✨', 'Add at least one exercise': 'Ajoutez au moins un exercice', 'Workout saved ✓': 'Séance enregistrée ✓',
    'Add exercises first': "Ajoutez d'abord des exercices", 'Duplicated ✓': 'Dupliquée ✓', 'Deleted': 'Supprimée',
    'Coach voice on': 'Voix du coach activée', 'Coach voice off': 'Voix du coach coupée', 'Enter a valid weight': 'Saisissez un poids valide',
    'Enter at least one value': 'Saisissez au moins une valeur', 'Default workouts restored': 'Séances par défaut restaurées',
    'Backup imported ✓': 'Sauvegarde importée ✓', 'Invalid backup file': 'Fichier de sauvegarde invalide',
    'My Workout': 'Ma séance',
    // presets
    'Fat Burner HIIT': 'HIIT Brûle-graisse', 'Upper Body Sculpt': 'Haut du corps sculpté', 'Legs & Core Burn': 'Jambes & abdos en feu',
    'Full Body Fat Loss': 'Corps entier · perte de gras', 'Push Day': 'Jour Pousser', 'Pull & Legs': 'Tirer & Jambes',
    'Quick Warm-up': 'Échauffement express', 'Cool-down Stretch': 'Étirements retour au calme',
    'Low-Impact Cardio': 'Cardio sans impact', 'Core Crusher': 'Abdos & gainage', 'Leg Day (Dumbbells)': 'Jambes (haltères)',
    // V3: mobility, music, planner, stats, themes/outfits
    'Mobility': 'Mobilité', 'Music': 'Musique', 'Warm-up': 'Échauffement', 'Stretching': 'Étirements',
    'Warm-up & Stretch': 'Échauffement & Étirements', '3 min · Mobility': '3 min · Mobilité',
    'Stretch 3 min': 'Étirements 3 min', 'Warm-up 3 min': 'Échauffement 3 min',
    'Workout music': 'Musique de séance', 'Spotify / playlist link': 'Lien Spotify / playlist',
    'Paste a Spotify, YouTube Music or Apple Music link': 'Colle un lien Spotify, YouTube Music ou Apple Music',
    'Open in Spotify': 'Ouvrir dans Spotify', 'Open playlist': 'Ouvrir la playlist',
    'Save link': 'Enregistrer le lien', 'Link saved ✓': 'Lien enregistré ✓',
    'No playlist set yet. Paste your Spotify or music link below:': 'Aucune playlist configurée. Collez votre lien Spotify ou musique ci-dessous :',
    'Music plays in Spotify or the mini-player. Keep coach volume balanced.': 'La musique joue dans Spotify ou le mini-lecteur. Ajustez le volume du coach à votre goût.',
    'Weekly planner': 'Planning de la semaine', 'Plan your week': 'Planifiez votre semaine', 'Edit plan': 'Modifier',
    'Planned for today': 'Prévu aujourd\'hui', 'Rest day': 'Jour de repos', 'No workout planned': 'Rien de prévu',
    'Tap a day to assign a workout or rest.': 'Touche un jour pour assigner une séance ou du repos.',
    'Plan saved ✓': 'Planning enregistré ✓', 'Reminder': 'Rappel', 'Daily reminder': 'Rappel quotidien',
    'Reminder time': 'Heure du rappel', 'Enable notifications': 'Activer les notifications', '🔔 Enable notifications': '🔔 Activer les notifications',
    'Notifications enabled ✓': 'Notifications activées ✓', 'Notifications blocked in browser': 'Notifications bloquées par le navigateur',
    'Advanced stats': 'Stats avancées', 'Volume lifted': 'Volume soulevé', 'Total lifted': 'Total soulevé',
    'Muscle balance': 'Équilibre musculaire', 'This month vs last': 'Ce mois vs mois dernier',
    'This month': 'Ce mois', 'Last month': 'Mois dernier', 'Personal records': 'Records personnels',
    'Complete weighted workouts to track volume & PRs.': 'Effectuez des séances avec charges pour suivre votre volume et vos records.',
    'No workouts yet this month.': 'Pas encore de séance ce mois-ci.',
    'Themes & Spark': 'Thèmes & Spark', 'App theme': 'Thème de l\'app', 'Spark outfit': 'Tenue de Spark',
    'Unlock with XP as you level up': 'Débloquez avec votre XP en montant de niveau',
    'Classic': 'Classique', 'Ocean': 'Océan', 'Solar Gold': 'Or solaire', 'Neon Violet': 'Violet néon', 'Crimson': 'Carmin',
    'Ignition': 'Ignition', 'Starship': 'Starship', 'Aurora': 'Aurore', 'Infrared': 'Infrarouge',
    'Headband': 'Bandeau', 'Shades': 'Lunettes', 'Hero Cape': 'Cape', 'Crown': 'Couronne',
    'Theme updated ✨': 'Thème mis à jour ✨', 'Outfit updated ✨': 'Tenue mise à jour ✨',
    'Baseline': 'Départ',
    'Monday': 'Lundi', 'Tuesday': 'Mardi', 'Wednesday': 'Mercredi', 'Thursday': 'Jeudi', 'Friday': 'Vendredi', 'Saturday': 'Samedi', 'Sunday': 'Dimanche',
    'Mon': 'Lun', 'Tue': 'Mar', 'Wed': 'Mer', 'Thu': 'Jeu', 'Fri': 'Ven', 'Sat': 'Sam', 'Sun': 'Dim',
    'workouts': 'séances', 'Volume': 'Volume', 'None': 'Aucune',
    // V3.3: hybrid music & waves
    'Audio waves': 'Vagues audio',
    'Animated equalizer & glow during workouts': 'Égaliseur animé et halo pendant la séance',
    'Configure music': 'Configurer la musique',
    'MP3, YouTube or Spotify': 'MP3, YouTube ou Spotify',
    'My MP3s': 'Mes MP3',
    'Add tracks (MP3, M4A...)': 'Ajouter des musiques (MP3, M4A...)',
    'Music volume': 'Volume musique',
    'Open on YouTube': 'Ouvrir sur YouTube',
    'Background audio waves': 'Vagues audio (arrière-plan)',
    'Press back again to exit': 'Appuyez encore pour quitter',
    // V3.8: programs, auto-progression & Pro Control
    'Training mode': "Mode d'entraînement",
    'Guided': 'Guidé',
    '🧭 Guided': '🧭 Guidé',
    'Pro': 'Pro',
    '🎛️ Pro': '🎛️ Pro',
    'Programs': 'Programmes',
    'Guided programs': 'Programmes guidés',
    'Active program': 'Programme actif',
    'Start program': 'Démarrer ce programme',
    'Leave program': 'Quitter le programme',
    'Create custom exercise': 'Créer un exercice',
    'Custom exercise': 'Exercice personnalisé',
    'Uses weight (kg)': 'Utilise une charge (kg)',
    'Animation style': "Style d'animation",
    'Personal note': 'Note perso',
    'Superset with next': 'Superset avec le suivant',
    'Apply': 'Appliquer',
    'Both': 'Les deux',
    'Form cue (optional)': 'Consigne (optionnel)',
    'Default value': 'Valeur par défaut',
    'Default weight (kg)': 'Charge par défaut (kg)',
    'Group': 'Groupe',
    'Type': 'Type',
    'Custom': 'Perso',
    '🧘 Stretch 3 min': '🧘 Étirements 3 min',
    '🔥 Warm-up 3 min': '🔥 Échauffement 3 min',
    // V3.9: sensory engine & themes
    'Sound effects': 'Sons & tonalités',
    'Telemetry tones, countdown & completions': 'Tonalités de séance, compte à rebours et validations',
    'Haptic feedback': 'Vibrations haptiques',
    'Subtle vibration on actions & timers': 'Vibrations subtiles sur les actions et chronos',
    // V3.10: dual figure engine & anatomy
    'Exercise visuals': 'Style des exercices',
    'Switch between clean minimal figures and sculpted anatomy with active muscles.': 'Choisissez entre le schéma épuré et la silhouette anatomique avec muscles ciblés.',
    '🏃 Minimal': '🏃 Épuré',
    '🧬 Anatomy': '🧬 Anatomie',
    'Primary': 'Primaire',
    'Secondary': 'Secondaire',
    // V3.11: SpaceX Mission Cockpit HUD
    'Up next': 'Ensuite',
    'Final set!': 'Dernière série !',
    'PAUSED': 'PAUSE',
    // V3.12: Pillar 4 screen refinement
    'Your workouts': 'Vos séances',
    'Overview': 'Bilan',
    'Body': 'Corps',
    // V5.8: balanced presets
    'Beginner Full Body': 'Corps entier Débutant',
    'Home Strength Push/Pull': 'Force Maison Push/Pull',
    'Pure Pull Day': 'Tirage Dos & Bras',
    'Upper Body Hypertrophy': 'Haut du corps Hypertrophie'
  };

  /* ---------- pattern rules (applied to each " · " piece) ---------- */
  var RULES = [
    [/^Today's pick$/, function () { return 'Séance du jour'; }],
    [/^Daily quests$/, function () { return 'Quêtes du jour'; }],
    [/^(\d)\/3$/, function (m) { return m[0]; }],
    [/^Drink (\d+) glasses of water$/, function (m) { return 'Boire ' + m[1] + ' verres d\'eau'; }],
    [/^\/ (\d+) glasses \((.+) L\)$/, function (m) { return '/ ' + m[1] + ' verres (' + m[2].replace('.', ',') + ' L)'; }],
    [/^(\d+) moves$/, function (m) { return m[1] + (+m[1] === 1 ? ' exercice' : ' exercices'); }],
    [/^(\d+) moves × (\d+)$/, function (m) { return m[1] + ' exercices × ' + m[2]; }],
    [/^No (home|gym) workout yet\.$/, function (m) { return m[1] === 'home' ? "Pas encore de séance à la maison." : "Pas encore de séance à la salle."; }],
    [/^Best: (\d+)$/, function (m) { return 'Record : ' + m[1]; }],
    [/^(.+) kg to goal$/, function (m) { return m[1] + ' kg avant l\'objectif'; }],
    [/^Last: (.+)$/, function (m) { return 'Dernière : ' + m[1]; }],
    [/^❄️ (\d+) Streak Freezes? available$/, function (m) { return '❄️ ' + m[1] + ' gel' + (+m[1] === 1 ? '' : 's') + ' de série dispo'; }],
    [/^earn \+1 every level up$/, function () { return '+1 à chaque niveau'; }],
    [/^Goal (.+) kg$/, function (m) { return 'Objectif ' + m[1] + ' kg'; }],
    [/^Default: (\d+) seconds$/, function (m) { return 'Par défaut : ' + m[1] + ' secondes'; }],
    [/^Default: (\d+) reps$/, function (m) { return 'Par défaut : ' + m[1] + ' reps'; }],
    [/^(\d+) seconds$/, function (m) { return m[1] + ' secondes'; }],
    [/^≈ (\d+) min$/, function (m) { return '≈ ' + m[1] + ' min'; }],
    [/^~(\d+) kcal$/, function (m) { return m[0]; }],
    [/^(\d+) sets total$/, function (m) { return m[1] + ' séries au total'; }],
    [/^(.+) added$/, function (m) { return m[1] + ' ajouté'; }],
    [/^Set (\d+) of (\d+)$/, function (m) { return 'Série ' + m[1] + ' sur ' + m[2]; }],
    [/^Round (\d+)\/(\d+)$/, function (m) { return 'Tour ' + m[1] + '/' + m[2]; }],
    [/^Next: (.+)$/, function (m) { return 'Ensuite : ' + m[1]; }],
    [/^Level up! (.+) \(\+1 Freeze ❄️\)$/, function (m) { return 'Niveau supérieur ! ' + m[1] + ' (+1 gel ❄️)'; }],
    [/^Unlock at (.+) XP$/, function (m) { return 'Débloqué à ' + m[1] + ' XP'; }],
    [/^(\d+) workouts?$/, function (m) { return m[1] + (+m[1] === 1 ? ' séance' : ' séances'); }],
    [/^(\d+) last$/, function (m) { return m[1] + ' mois dern.'; }]
  ];

  function trPiece(s) {
    if (Object.prototype.hasOwnProperty.call(FR, s)) return FR[s];
    for (var i = 0; i < RULES.length; i++) {
      var m = s.match(RULES[i][0]);
      if (m) return RULES[i][1](m);
    }
    return s;
  }

  var NUM_RE = /^[\d:.,+\-×%°/\s]+$/;
  var cache = {};
  function T(str) {
    if (lang !== 'fr' || !str || NUM_RE.test(str)) return str;
    if (Object.prototype.hasOwnProperty.call(cache, str)) return cache[str];
    var lead = str.match(/^\s*/)[0], trail = str.match(/\s*$/)[0];
    var core = str.trim();
    var out = core;
    if (core) {
      var whole = trPiece(core);
      if (whole !== core) out = whole;
      else if (core.indexOf(' · ') > -1) out = core.split(' · ').map(trPiece).join(' · ');
    }
    var res = lead + out + trail;
    cache[str] = res;
    return res;
  }
  function L(en, fr) { return lang === 'fr' && fr != null ? fr : en; }

  /* ---------- DOM translator ---------- */
  var ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
  function walk(node) {
    if (lang !== 'fr' || !node) return;
    if (node.nodeType === 3) {
      var t = T(node.nodeValue);
      if (t !== node.nodeValue) node.nodeValue = t;
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE') return;
    for (var i = 0; i < ATTRS.length; i++) {
      var v = node.getAttribute && node.getAttribute(ATTRS[i]);
      if (v) { var tv = T(v); if (tv !== v) node.setAttribute(ATTRS[i], tv); }
    }
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }
  function startObserver() {
    if (lang !== 'fr') return;
    walk(document.body);
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === 'characterData') walk(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /* ---------- localized data ---------- */
  var EX_FR = {
    'jumping-jack': { name: 'Jumping Jacks', muscles: 'Corps entier · Cardio', cues: ['Écartez les pieds et levez les bras en même temps.', 'Réceptionnez-vous en douceur sur l’avant des pieds.', 'Gardez un rythme régulier et respirez.'] },
    'jump-squat': { name: 'Squats sautés', muscles: 'Jambes · Fessiers · Cardio', cues: ['Descendez en squat, puis explosez vers le haut.', 'Réceptionnez-vous en douceur et enchaînez.', 'Gardez la poitrine haute.'] },
    'mountain-climber': { name: 'Mountain climbers', muscles: 'Gainage · Épaules · Cardio', cues: ['Position de planche haute.', 'Ramenez les genoux vers la poitrine, un à un.', 'Bassin bas, dos plat.'] },
    'burpee': { name: 'Burpees', muscles: 'Corps entier · Cardio', cues: ['Accroupissez-vous, mains au sol, sautez en planche.', 'Ramenez les pieds, puis sautez bien haut.', 'Allez vite tout en restant maître de votre mouvement.'] },
    'high-knees': { name: 'Montées de genoux', muscles: 'Jambes · Cardio', cues: ['Courez sur place.', 'Montez les genoux à hauteur de hanches.', 'Balancez bien les bras.'] },
    'squat': { name: 'Squats au poids du corps', muscles: 'Jambes · Fessiers', cues: ['Pieds écartés largeur d’épaules.', 'Poussez les hanches en arrière, comme pour vous asseoir.', 'Genoux dans l’axe des orteils, poitrine haute.'] },
    'lunge': { name: 'Fentes alternées', muscles: 'Jambes · Fessiers', cues: ['Faites un pas en avant et descendez le genou arrière.', 'Les deux genoux à environ quatre-vingt-dix degrés.', 'Remontez en poussant sur le talon avant.'] },
    'glute-bridge': { name: 'Pont fessier', muscles: 'Fessiers · Ischios', cues: ['Allongé sur le dos, genoux fléchis.', 'Serrez les fessiers et montez le bassin.', 'Tenez une seconde en haut.'] },
    'pushup': { name: 'Pompes', muscles: 'Pectoraux · Triceps · Épaules', cues: ['Mains sous les épaules.', 'Corps bien aligné, en une seule ligne.', 'Descendez la poitrine près du sol, puis poussez.'] },
    'chair-dip': { name: 'Dips sur chaise', muscles: 'Triceps · Épaules', cues: ['Mains sur le bord d’une chaise stable.', 'Pliez les coudes vers l’arrière.', 'Poussez jusqu’à avoir les bras tendus.'] },
    'plank': { name: 'Planche sur les avant-bras', muscles: 'Gainage', cues: ['Coudes sous les épaules.', 'Serrez les abdos et les fessiers.', 'Ne laissez pas le bassin descendre.'] },
    'crunch': { name: 'Crunchs', muscles: 'Abdos', cues: ['Allongé sur le dos, genoux fléchis.', 'Décollez les épaules du sol.', 'Expirez en montant.'] },
    'leg-raise': { name: 'Relevés de jambes', muscles: 'Bas des abdos', cues: ['Allongé à plat, jambes tendues.', 'Montez les jambes lentement.', 'Redescendez sans toucher le sol.'] },
    'goblet-squat': { name: 'Squats goblet', muscles: 'Jambes · Fessiers', cues: ['Tenez un haltère près de la poitrine.', 'Descendez bien entre les genoux.', 'Remontez en poussant sur les talons.'] },
    'db-lunge': { name: 'Fentes avec haltères', muscles: 'Jambes · Fessiers', cues: ['Un haltère dans chaque main, bras relâchés.', 'Grand pas en avant, genou arrière vers le sol.', 'Restez droit, ne penchez pas le buste.'] },
    'deadlift': { name: 'Soulevé de terre', muscles: 'Dos · Fessiers · Ischios', cues: ['Barre au-dessus du milieu des pieds.', 'Dos plat, poussez le sol.', 'Redressez-vous et serrez les fessiers.'] },
    'bench-press': { name: 'Développé couché', muscles: 'Pectoraux · Triceps', cues: ['Pieds à plat, omoplates serrées.', 'Descendez la barre au milieu de la poitrine.', 'Poussez en ligne droite.'] },
    'db-row': { name: 'Rowing haltère', muscles: 'Dos · Biceps', cues: ['Penchez-vous en avant, dos plat.', 'Tirez les haltères vers les hanches.', 'Serrez les omoplates.'] },
    'lat-pulldown': { name: 'Tirage vertical', muscles: 'Dos · Biceps', cues: ['Prise large, poitrine haute.', 'Tirez la barre vers le haut de la poitrine.', 'Contrôlez la barre à la remontée.'] },
    'shoulder-press': { name: 'Développé épaules', muscles: 'Épaules · Triceps', cues: ['Haltères à hauteur d’épaules.', 'Poussez droit au-dessus de la tête.', 'Gainé, ne cambrez pas le dos.'] },
    'lateral-raise': { name: 'Élévations latérales', muscles: 'Épaules', cues: ['Coudes légèrement fléchis.', 'Montez les bras sur les côtés jusqu’aux épaules.', 'Redescendez lentement.'] },
    'bicep-curl': { name: 'Curls biceps', muscles: 'Biceps', cues: ['Coudes collés au corps.', 'Montez les haltères jusqu’aux épaules.', 'Redescendez lentement, sans élan.'] }
  };
  var RANKS_FR = { Rookie: 'Débutant', Challenger: 'Challenger', Athlete: 'Athlète', Warrior: 'Guerrier', Beast: 'Bête', Legend: 'Légende' };

  function localizeData(EX, RANKS) {
    if (lang !== 'fr') return;
    Object.keys(EX).forEach(function (id) {
      var f = EX[id].fr || EX_FR[id];
      if (f) { EX[id].name = f.name; EX[id].muscles = f.muscles; EX[id].cues = f.cues; }
    });
    RANKS.forEach(function (r) { r.name = RANKS_FR[r.name] || r.name; });
  }

  window.I18N = {
    get lang() { return lang; },
    T: T, L: L, walk: walk, start: startObserver, localizeData: localizeData, FR: FR, EX_FR: EX_FR,
    setLang: function (l) {
      try {
        var s = JSON.parse(localStorage.getItem(KEY)) || {};
        s.settings = s.settings || {}; s.settings.lang = l; s.settings.voiceLang = l;
        localStorage.setItem(KEY, JSON.stringify(s));
      } catch (e) { /* ignore */ }
      location.reload();
    }
  };
})();

/* My Health Sport — V4.1: Spark IA Hybrid Assistant, Prebuilt Actions & Local Intelligence Engine
 * Cleanly decoupled so Phase 2 (Supabase Edge Function + Gemini Flash) can plug in via setEndpoint().
 */
(function () {
  'use strict';

  var DEFAULT_ENDPOINT = 'https://ypkrprqmxyzyhfwwspkx.supabase.co/functions/v1/spark-ai';
  var apiEndpoint = DEFAULT_ENDPOINT;

  function setEndpoint(url) {
    var clean = String(url || '').trim();
    apiEndpoint = clean || DEFAULT_ENDPOINT;
  }
  function getEndpoint() { return apiEndpoint; }

  function pick(lang, en, fr) { return lang === 'fr' ? fr : en; }

  function norm(str) {
    var s = String(str || '').toLowerCase();
    try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { /* ignore */ }
    return s.replace(/[^a-z0-9:\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function parseTime(str) {
    var s = String(str || '').toLowerCase();
    var m = s.match(/\b([01]?\d|2[0-3])\s*[h:]\s*([0-5]\d)?\b/);
    if (!m) return null;
    var hh = parseInt(m[1], 10);
    var mm = m[2] ? parseInt(m[2], 10) : 0;
    if (hh > 23 || mm > 59) return null;
    return (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
  }

  function parseGlasses(str) {
    var s = norm(str);
    var m = s.match(/\b([1-8])\b/);
    if (!m) return 2;
    return Math.max(1, Math.min(8, parseInt(m[1], 10)));
  }

  var CATEGORIES = [
    { id: 'all', label: { en: 'All', fr: 'Tout' } },
    { id: 'workout', label: { en: 'Workouts', fr: 'Séances' } },
    { id: 'plan', label: { en: 'Schedule', fr: 'Planning' } },
    { id: 'coach', label: { en: 'Coach', fr: 'Coach' } }
  ];

  var PRESETS = [
    {
      id: 'adapt-today',
      cat: 'workout',
      kind: 'action',
      icon: 'heartPulse',
      title: { en: 'Adapt today’s workout', fr: 'Adapter ma séance du jour' },
      desc: { en: 'Match today’s plan to your muscle recovery.', fr: 'Ajuste le planning selon votre récupération.' },
      prompt: { en: 'Adapt today’s workout to my recovery', fr: 'Adapte ma séance selon ma récupération' },
      keywords: ['adapt', 'adapte', 'fatigue', 'tired', 'sore', 'courbature', 'recup', 'recovery', 'jambes', 'legs', 'douleur', 'today', 'aujourd hui']
    },
    {
      id: 'quick-15',
      cat: 'workout',
      kind: 'action',
      icon: 'boltDt',
      title: { en: '15-min Express workout', fr: 'Séance Express 15 min' },
      desc: { en: 'Create & schedule a fast high-impact session.', fr: 'Crée et planifie une séance rapide et efficace.' },
      prompt: { en: 'Create a 15-minute express workout', fr: 'Crée une séance express de 15 minutes' },
      keywords: ['15', '10', '20', 'express', 'quick', 'rapide', 'court', 'short', 'press', 'busy', 'vite', 'mini', 'hiit']
    },
    {
      id: 'build-abs',
      cat: 'workout',
      kind: 'action',
      icon: 'flameDt',
      title: { en: 'Core & Abs workout', fr: 'Séance Abdos & Gainage' },
      desc: { en: 'Build a targeted core session for your level.', fr: 'Génère une séance abdos calibrée à votre niveau.' },
      prompt: { en: 'Create a core & abs workout for today', fr: 'Crée une séance abdos et gainage' },
      keywords: ['abs', 'abdos', 'core', 'gainage', 'plank', 'planche', 'ventre', 'six pack', 'crunch', 'taille']
    },
    {
      id: 'build-plan',
      cat: 'plan',
      kind: 'action',
      icon: 'calendar',
      title: { en: 'Organize my week', fr: 'Organiser ma semaine' },
      desc: { en: 'Auto-fill 7 days matching your weekly goal.', fr: 'Remplit les 7 jours selon votre objectif hebdo.' },
      prompt: { en: 'Organize my weekly workout schedule', fr: 'Organise mon planning de la semaine' },
      keywords: ['week', 'semaine', 'plan', 'planning', 'schedule', 'emploi', 'organise', 'organiser', 'agenda', 'calendrier', 'jours', 'days']
    },
    {
      id: 'activate-program',
      cat: 'plan',
      kind: 'action',
      icon: 'award',
      title: { en: 'Activate best program', fr: 'Activer le meilleur programme' },
      desc: { en: 'Pick a multi-week plan suited to your goal.', fr: 'Choisit un programme multi-semaines adapté.' },
      prompt: { en: 'Activate the best program for my goal', fr: 'Active le meilleur programme pour mon objectif' },
      keywords: ['program', 'programme', 'split', 'ppl', 'muscle', 'cut', 'seche', 'perte', 'masse', 'hypertrophy', 'hypertrophie', 'multi']
    },
    {
      id: 'rest-day',
      cat: 'plan',
      kind: 'action',
      icon: 'moon',
      title: { en: 'Set today as Rest', fr: 'Mettre aujourd’hui en repos' },
      desc: { en: 'Protect recovery and mark today as rest.', fr: 'Protège votre récupération et passe ce jour en repos.' },
      prompt: { en: 'Set today as a rest day', fr: 'Mets aujourd’hui en jour de repos' },
      keywords: ['rest', 'repos', 'pause', 'off', 'recuperer', 'sleep', 'break', 'arret', 'jour off', 'conge']
    },
    {
      id: 'set-reminder',
      cat: 'plan',
      kind: 'action',
      icon: 'bell',
      title: { en: 'Set daily reminder', fr: 'Poser un rappel quotidien' },
      desc: { en: 'Schedule your daily nudge (default 18:30).', fr: 'Programme votre rappel (18:30 par défaut).' },
      prompt: { en: 'Set my daily reminder at 18:30', fr: 'Mets un rappel quotidien à 18h30' },
      keywords: ['remind', 'reminder', 'rappel', 'alarme', 'notif', 'notification', 'heure', 'clock', 'alert', '18h', '19h', '7h', '8h', 'matin', 'soir']
    },
    {
      id: 'log-water',
      cat: 'coach',
      kind: 'action',
      icon: 'droplet',
      title: { en: 'Log +2 glasses of water', fr: 'Ajouter +2 verres d’eau' },
      desc: { en: 'Quick-update today’s hydration tracker.', fr: 'Met à jour votre suivi d’hydratation du jour.' },
      prompt: { en: 'Log 2 glasses of water', fr: 'Ajoute 2 verres d’eau' },
      keywords: ['water', 'eau', 'hydrat', 'boire', 'drink', 'verre', 'glass', 'soif', 'hydrate', 'litre']
    },
    {
      id: 'recovery-check',
      cat: 'coach',
      kind: 'advice',
      icon: 'heartPulse',
      title: { en: 'Recovery & ACWR check', fr: 'Bilan récupération & ACWR' },
      desc: { en: 'Readiness %, fatigued zones & load balance.', fr: 'Score récup %, zones fatiguées et charge.' },
      prompt: { en: 'Analyze my recovery and training load', fr: 'Analyse ma récupération et ma charge' },
      keywords: ['status', 'bilan', 'score', 'acwr', 'charge', 'load', 'readiness', 'pret', 'etat', 'check', 'analyze', 'analyse', 'sante', 'surentrainement']
    },
    {
      id: 'nutrition-targets',
      cat: 'coach',
      kind: 'advice',
      icon: 'gauge',
      title: { en: 'My kcal & water targets', fr: 'Mes cibles kcal & eau' },
      desc: { en: 'BMR, TDEE, Cut / Maintain / Bulk & hydration.', fr: 'BMR, TDEE, Sèche / Maintien / Prise & eau.' },
      prompt: { en: 'What are my daily calorie and water targets?', fr: 'Quelles sont mes cibles calories et eau ?' },
      keywords: ['kcal', 'calorie', 'calories', 'bmr', 'tdee', 'nutrition', 'diet', 'regime', 'manger', 'macro', 'objectif', 'target', 'cible', 'eau', 'hydro']
    },
    {
      id: 'launch-warmup',
      cat: 'workout',
      kind: 'action',
      icon: 'sparkles',
      title: { en: 'Start 3-min warm-up', fr: 'Lancer l’échauffement 3 min' },
      desc: { en: 'Prepare joints & heart rate before lifting.', fr: 'Prépare articulations et rythme cardiaque.' },
      prompt: { en: 'Start the 3-minute guided warm-up', fr: 'Lance l’échauffement guidé de 3 min' },
      keywords: ['warmup', 'warm', 'echauffement', 'echauffer', 'mobilite', 'mobility', '3 min', 'start', 'lancer', 'debut']
    },
    {
      id: 'launch-cardio',
      cat: 'workout',
      kind: 'action',
      icon: 'runner',
      title: { en: 'Launch cardio session', fr: 'Lancer un cardio rapide' },
      desc: { en: 'Open a calibrated machine (Gym) or HIIT (Home).', fr: 'Ouvre une machine (Salle) ou HIIT (Maison).' },
      prompt: { en: 'Launch a cardio session now', fr: 'Lance une séance cardio maintenant' },
      keywords: ['cardio', 'tapis', 'treadmill', 'rameur', 'rower', 'velo', 'bike', 'escalier', 'stair', 'elliptique', 'run', 'courir', 'machine', 'hiit']
    }
  ];

  function getPreset(id) {
    return PRESETS.find(function (p) { return p.id === id; }) || null;
  }

  function localizedPresets(cat, ctx) {
    var lang = ctx && ctx.lang === 'fr' ? 'fr' : 'en';
    var place = (ctx && ctx.place) || 'home';
    return PRESETS.filter(function (p) {
      if (cat && cat !== 'all' && p.cat !== cat) return false;
      if (p.place && p.place !== place) return false;
      return true;
    }).map(function (p) {
      var title = pick(lang, p.title.en, p.title.fr);
      var desc = pick(lang, p.desc.en, p.desc.fr);
      var prompt = pick(lang, p.prompt.en, p.prompt.fr);
      if (p.id === 'launch-cardio') {
        desc = place === 'gym'
          ? pick(lang, 'Open Treadmill / Rower calibrated cardio.', 'Ouvre le Tapis / Rameur calibré en salle.')
          : pick(lang, 'Start Fat Burner HIIT at home.', 'Lancez Brûle-graisse HIIT à la maison.');
      }
      return {
        id: p.id,
        cat: p.cat,
        kind: p.kind,
        icon: p.icon,
        title: title,
        desc: desc,
        prompt: prompt
      };
    });
  }

  function contextualChips(ctx) {
    ctx = ctx || {};
    var out = [];
    var push = function (id) { if (out.indexOf(id) < 0 && out.length < 4) out.push(id); };
    var fatCount = (ctx.fatiguedMuscles && ctx.fatiguedMuscles.length) || 0;
    var wg = ctx.waterGoal || 8;
    var wat = ctx.water || 0;
    var hour = typeof ctx.hour === 'number' ? ctx.hour : 12;

    if (fatCount > 0) push('adapt-today');
    if (!ctx.todayDone && hour >= 17) push('quick-15');
    if (wat < wg * 0.5) push('log-water');
    if (ctx.place === 'gym') push('launch-cardio');
    push('recovery-check');
    push('build-plan');
    push('nutrition-targets');
    push('quick-15');
    return out;
  }

  function matchPrompts(query, ctx) {
    var lang = ctx && ctx.lang === 'fr' ? 'fr' : 'en';
    var q = norm(query);
    if (!q) return [];
    var parsedT = parseTime(query);
    var parsedG = /eau|water|verre|glass|boire|drink/.test(q) ? parseGlasses(query) : null;
    var tokens = q.split(' ').filter(Boolean);

    var scored = PRESETS.map(function (p) {
      var title = pick(lang, p.title.en, p.title.fr);
      var desc = pick(lang, p.desc.en, p.desc.fr);
      var prompt = pick(lang, p.prompt.en, p.prompt.fr);
      var hay = norm(title + ' ' + desc + ' ' + prompt + ' ' + p.keywords.join(' '));
      var score = 0;

      if (norm(title).indexOf(q) >= 0) score += 8;
      if (hay.indexOf(q) >= 0) score += 4;
      tokens.forEach(function (tok) {
        if (tok.length < 2) return;
        p.keywords.forEach(function (kw) {
          var nkw = norm(kw);
          if (nkw === tok) score += 5;
          else if (nkw.indexOf(tok) === 0) score += 3;
        });
        if (norm(title).indexOf(tok) >= 0) score += 2;
      });
      if (p.id === 'set-reminder' && parsedT) score += 10;
      if (p.id === 'log-water' && parsedG) score += 6;

      if (p.id === 'set-reminder' && parsedT) {
        title = pick(lang, 'Set daily reminder at ' + parsedT, 'Rappel quotidien à ' + parsedT);
        prompt = pick(lang, 'Set my daily reminder at ' + parsedT, 'Mets un rappel quotidien à ' + parsedT);
      } else if (p.id === 'log-water' && parsedG) {
        title = pick(lang, 'Log +' + parsedG + (parsedG === 1 ? ' glass' : ' glasses') + ' of water', 'Ajouter +' + parsedG + (parsedG === 1 ? ' verre' : ' verres') + ' d’eau');
        prompt = pick(lang, 'Log ' + parsedG + (parsedG === 1 ? ' glass' : ' glasses') + ' of water', 'Ajoute ' + parsedG + (parsedG === 1 ? ' verre' : ' verres') + ' d’eau');
      }

      return { id: p.id, icon: p.icon, kind: p.kind, title: title, prompt: prompt, score: score };
    }).filter(function (x) { return x.score > 0; });

    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, 4);
  }

  function findWorkout(ctx, id) {
    var list = (ctx && Array.isArray(ctx.workouts)) ? ctx.workouts : [];
    return list.find(function (w) { return w.id === id; }) || null;
  }

  function firstWorkoutForPlace(ctx, preferIds) {
    var place = (ctx && ctx.place) || 'home';
    var list = (ctx && Array.isArray(ctx.workouts)) ? ctx.workouts : [];
    for (var i = 0; i < preferIds.length; i++) {
      var found = list.find(function (w) { return w.id === preferIds[i]; });
      if (found) return found;
    }
    return list.find(function (w) { return !w.kind && (w.place === place || w.place === 'both'); }) || list.find(function (w) { return !w.kind; }) || null;
  }

  function buildWeeklySchedule(ctx) {
    var place = ctx.place === 'gym' ? 'gym' : 'home';
    var goal = ctx.goalType || 'fit';
    var freq = Math.max(2, Math.min(6, Number(ctx.weeklyGoal) || 4));
    var wExist = function (id) { return !!findWorkout(ctx, id); };
    var pool;

    if (place === 'gym') {
      if (goal === 'muscle') {
        pool = ['gym-push', 'gym-pull', 'gym-legs', 'gym-full', 'machine:rower', 'gym-push'];
      } else if (goal === 'lose') {
        pool = ['gym-full', 'machine:treadmill', 'gym-legs', 'machine:rower', 'gym-push', 'machine:stair'];
      } else {
        pool = ['gym-full', 'machine:treadmill', 'gym-push', 'gym-pull', 'machine:bike', 'gym-legs'];
      }
    } else {
      if (goal === 'lose') {
        pool = ['home-hiit', 'home-lower', 'home-core', 'home-hiit', 'home-upper', 'home-lowimpact'];
      } else if (goal === 'muscle') {
        pool = ['home-upper', 'home-lower', 'home-core', 'home-upper', 'home-lower', 'home-hiit'];
      } else {
        pool = ['home-lowimpact', 'home-upper', 'home-core', 'home-lower', 'home-hiit', 'home-core'];
      }
    }

    pool = pool.filter(function (id) { return id.indexOf('machine:') === 0 || wExist(id); });
    if (!pool.length) pool = [place === 'gym' ? 'gym-full' : 'home-upper'];

    // Balanced day distribution (0=Mon .. 6=Sun)
    var dayMaps = {
      2: [0, 3],
      3: [0, 2, 4],
      4: [0, 1, 3, 5],
      5: [0, 1, 2, 4, 5],
      6: [0, 1, 2, 3, 4, 5]
    };
    var activeDays = dayMaps[freq] || dayMaps[4];
    var schedule = { 0: 'rest', 1: 'rest', 2: 'rest', 3: 'rest', 4: 'rest', 5: 'rest', 6: 'rest' };
    activeDays.forEach(function (d, i) {
      schedule[d] = pool[i % pool.length];
    });
    return { schedule: schedule, freq: freq, activeDays: activeDays };
  }

  function slotNiceName(slotId, ctx) {
    var lang = ctx.lang === 'fr' ? 'fr' : 'en';
    if (!slotId || slotId === 'rest') return pick(lang, 'Rest', 'Repos');
    if (slotId.indexOf('machine:') === 0) {
      var mid = slotId.slice(8);
      var mNames = {
        treadmill: { en: 'Treadmill', fr: 'Tapis' },
        bike: { en: 'Exercise Bike', fr: 'Vélo' },
        rower: { en: 'Rower', fr: 'Rameur' },
        elliptical: { en: 'Elliptical', fr: 'Elliptique' },
        stair: { en: 'Stair Climber', fr: 'Escalier' }
      };
      var mn = mNames[mid];
      return mn ? pick(lang, mn.en, mn.fr) : mid;
    }
    var w = findWorkout(ctx, slotId);
    return w ? w.name : slotId;
  }

  function detectIntent(rawText, ctx, presetId) {
    if (presetId && getPreset(presetId)) return presetId;
    var q = norm(rawText);
    if (!q) return 'greeting';

    if (/^(salut|bonjour|bonsoir|hello|hi|hey|yo|coucou|ca va|how are)/.test(q) && q.length < 24) return 'greeting';
    if (/(rappel|remind|alarme|notif)/.test(q) || (parseTime(rawText) && /(heure|met|set|program|fix)/.test(q))) return 'set-reminder';
    if (/(eau|water|verre|glass|hydrat|boire|drink)/.test(q) && !/(cible|target|combien|how much|kcal|calorie)/.test(q)) return 'log-water';
    if (/(repos|rest day|jour off|pause aujourd|take today off)/.test(q)) return 'rest-day';
    if (/(abdo|abs|gainage|core|planche|plank)/.test(q)) return 'build-abs';
    if (/(15\s*m|10\s*m|20\s*m|express|rapide|quick|short|vite)/.test(q)) return 'quick-15';
    if (/(echauff|warm\s*up|mobilite|mobility)/.test(q)) return 'launch-warmup';
    if (/(tapis|treadmill|rameur|rower|velo|bike|escalier|stair|ellipt|cardio|machine)/.test(q)) return 'launch-cardio';
    if (/(programme|program|hypertroph|ppl|split)/.test(q)) return 'activate-program';
    if (/(semaine|week|planning|schedule|organis)/.test(q)) return 'build-plan';
    if (/(adapt|fatigu|tired|sore|courbature|douleur|jambes)/.test(q)) return 'adapt-today';
    if (/(kcal|calorie|bmr|tdee|nutrition|diet|regime|manger|cible|target)/.test(q)) return 'nutrition-targets';
    if (/(recup|recovery|acwr|charge|load|bilan|readiness|score|etat|status)/.test(q)) return 'recovery-check';
    if (/(motiv|courage|flemme|lazy|abandon|dur)/.test(q)) return 'motivation';

    return 'unknown';
  }

  function buildResponse(intent, rawText, ctx) {
    var lang = ctx.lang === 'fr' ? 'fr' : 'en';
    var place = ctx.place === 'gym' ? 'gym' : 'home';
    var name = ctx.name || (lang === 'fr' ? 'Champion' : 'Champ');
    var level = ctx.level || 'intermediate';
    var fatList = ctx.fatiguedMuscles || [];
    var dayNames = lang === 'fr' ? ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var td = typeof ctx.todayDow === 'number' ? ctx.todayDow : 0;

    if (intent === 'greeting') {
      var st = ctx.streak || 0;
      var read = typeof ctx.readiness === 'number' ? ctx.readiness : 100;
      return {
        mood: st >= 3 ? 'fire' : 'happy',
        reply: pick(lang,
          'Hey ' + name + '! Readiness is ' + read + '%' + (st ? ' and your streak is ' + st + ' day' + (st > 1 ? 's' : '') : '') + '. Pick a quick action below or tell me what you need — I always ask before changing your app.',
          'Bonjour ' + name + ' ! Votre récupération est à ' + read + '%' + (st ? ' et votre série est à ' + st + ' jour' + (st > 1 ? 's' : '') : '') + '. Choisissez une action ci-dessous ou écrivez ce dont vous avez besoin — je demande toujours votre accord avant de modifier l’app.'),
        suggestions: contextualChips(ctx)
      };
    }

    if (intent === 'motivation') {
      return {
        mood: 'fire',
        reply: pick(lang,
          'Motivation comes and goes — systems win. Even a 10–15 min session protects your momentum and tells your brain you keep promises to yourself. Want me to build a quick Express session right now?',
          'La motivation va et vient — la régularité gagne toujours. Même une séance de 10–15 min entretient votre élan et renforce votre discipline. Souhaitez-vous que je vous prépare une séance Express tout de suite ?'),
        suggestions: ['quick-15', 'launch-warmup', 'rest-day']
      };
    }

    if (intent === 'adapt-today') {
      var hasLegsFatigue = fatList.some(function (z) { return /leg|jambe|quad|glute|fess|hamstring|ischio/i.test(z); });
      var chosen = null;
      if (fatList.length >= 3 || (typeof ctx.readiness === 'number' && ctx.readiness < 50)) {
        chosen = findWorkout(ctx, 'home-stretch') || (ctx.workouts || []).find(function (w) { return w.kind === 'stretch'; });
      } else if (hasLegsFatigue) {
        chosen = firstWorkoutForPlace(ctx, place === 'gym' ? ['gym-push', 'home-upper', 'home-core'] : ['home-upper', 'home-core']);
      } else {
        chosen = firstWorkoutForPlace(ctx, place === 'gym' ? ['gym-full', 'gym-push'] : ['home-lowimpact', 'home-core']);
      }
      if (!chosen) {
        return {
          mood: 'happy',
          reply: pick(lang,
            'Your recovery looks solid (' + (ctx.readiness || 100) + '%). You can stay on your current workout — or switch today to a Rest day if you feel tired.',
            'Votre récupération est bonne (' + (ctx.readiness || 100) + '%). Vous pouvez conserver votre séance actuelle — ou passer aujourd’hui en jour de repos si vous vous sentez fatigué.'),
          suggestions: ['rest-day', 'quick-15']
        };
      }
      var fatTxt = fatList.length ? fatList.join(', ') : pick(lang, 'none flagged', 'aucun muscle en rouge');
      return {
        mood: fatList.length ? 'comeback' : 'happy',
        reply: pick(lang,
          'I checked your recovery (' + (ctx.readiness || 100) + '% · fatigued: ' + fatTxt + '). Here’s the safest swap for today — authorize to apply it:',
          'J’ai vérifié votre récupération (' + (ctx.readiness || 100) + '% · fatigués : ' + fatTxt + '). Voici l’ajustement idéal pour aujourd’hui — confirmez pour l’appliquer :'),
        action: {
          type: 'adapt-today',
          title: pick(lang, 'Swap today’s planned session', 'Remplacer la séance du jour'),
          summaryLines: [
            pick(lang, 'Day: ' + dayNames[td] + ' (today)', 'Jour : ' + dayNames[td] + ' (aujourd’hui)'),
            pick(lang, 'New session: ' + chosen.name, 'Nouvelle séance : ' + chosen.name),
            pick(lang, 'Based on recovery: ' + (ctx.readiness || 100) + '%', 'Basé sur récupération : ' + (ctx.readiness || 100) + '%')
          ],
          params: { workoutId: chosen.id }
        }
      };
    }

    if (intent === 'quick-15') {
      var sets = level === 'beginner' ? 2 : 3;
      var items = place === 'gym'
        ? [
          { ex: 'goblet-squat', sets: 1, value: 12, type: 'reps', rest: 25, kg: 10 },
          { ex: 'db-row', sets: 1, value: 10, type: 'reps', rest: 25, kg: 12 },
          { ex: 'shoulder-press', sets: 1, value: 10, type: 'reps', rest: 25, kg: 8 },
          { ex: 'plank', sets: 1, value: 40, type: 'time', rest: 35, kg: 0 }
        ]
        : [
          { ex: 'jumping-jack', sets: 1, value: 40, type: 'time', rest: 15, kg: 0 },
          { ex: 'squat', sets: 1, value: 15, type: 'reps', rest: 20, kg: 0 },
          { ex: 'pushup', sets: 1, value: 10, type: 'reps', rest: 20, kg: 0 },
          { ex: 'mountain-climber', sets: 1, value: 30, type: 'time', rest: 20, kg: 0 },
          { ex: 'plank', sets: 1, value: 35, type: 'time', rest: 35, kg: 0 }
        ];
      var wName = pick(lang, 'Express 15 min (' + (place === 'gym' ? 'Gym' : 'Home') + ')', 'Express 15 min (' + (place === 'gym' ? 'Salle' : 'Maison') + ')');
      return {
        mood: 'fire',
        reply: pick(lang,
          'Short on time? I prepared a sharp 15-minute circuit calibrated for ' + level + ' (' + place + ') and I’ll pin it to today’s schedule.',
          'Pas beaucoup de temps ? Je t’ai préparé un circuit efficace de 15 min calibré ' + level + ' (' + (place === 'gym' ? 'salle' : 'maison') + ') et je le mets sur aujourd’hui.'),
        action: {
          type: 'quick-15',
          title: pick(lang, 'Create & schedule Express 15 min', 'Créer & planifier Express 15 min'),
          summaryLines: [
            pick(lang, 'Name: ' + wName, 'Nom : ' + wName),
            pick(lang, items.length + ' moves × ' + sets + ' circuit rounds', items.length + ' exercices × ' + sets + ' tours'),
            pick(lang, 'Assigned to ' + dayNames[td] + ' (today)', 'Assigné à ' + dayNames[td] + ' (aujourd’hui)')
          ],
          params: { name: wName, place: place, rounds: sets, items: items }
        }
      };
    }

    if (intent === 'build-abs') {
      var hold = level === 'beginner' ? 30 : (level === 'advanced' ? 50 : 40);
      var reps = level === 'beginner' ? 12 : (level === 'advanced' ? 20 : 15);
      var absItems = [
        { ex: 'plank', sets: 3, value: hold, type: 'time', rest: 30, kg: 0 },
        { ex: 'crunch', sets: 3, value: reps, type: 'reps', rest: 30, kg: 0 },
        { ex: 'leg-raise', sets: 3, value: Math.max(10, reps - 3), type: 'reps', rest: 30, kg: 0 },
        { ex: 'mountain-climber', sets: 2, value: 30, type: 'time', rest: 30, kg: 0 }
      ];
      var absName = pick(lang, 'Spark Core & Abs', 'Abdos & Gainage Spark');
      return {
        mood: 'fire',
        reply: pick(lang,
          'Here’s a clean, balanced core builder tuned to your level. It targets upper abs, lower abs, and deep stability.',
          'Voici une séance gainage & abdos calibrée à votre niveau. Elle cible le haut, le bas et la sangle profonde.'),
        action: {
          type: 'build-abs',
          title: pick(lang, 'Create & schedule Core & Abs', 'Créer & planifier Abdos & Gainage'),
          summaryLines: [
            pick(lang, 'Name: ' + absName, 'Nom : ' + absName),
            pick(lang, '4 core exercises (30s rest · ~14 min)', '4 exercices gainage (30 s repos · ~14 min)'),
            pick(lang, 'Assigned to ' + dayNames[td] + ' (today)', 'Assigné à ' + dayNames[td] + ' (aujourd’hui)')
          ],
          params: { name: absName, place: place, rounds: 1, items: absItems }
        }
      };
    }

    if (intent === 'build-plan') {
      var built = buildWeeklySchedule(ctx);
      var lines = [];
      for (var d = 0; d < 7; d++) {
        lines.push(dayNames[d] + ': ' + slotNiceName(built.schedule[d], ctx));
      }
      return {
        mood: 'streak',
        reply: pick(lang,
          'I designed a balanced ' + built.freq + '-day weekly plan for ' + place + ' mode with built-in recovery days. Ready to apply?',
          'J’ai construit un planning équilibré de ' + built.freq + ' jours/semaine (' + (place === 'gym' ? 'salle' : 'maison') + ') avec jours de repos intégrés. Prêt à l’appliquer ?'),
        action: {
          type: 'build-plan',
          title: pick(lang, 'Apply 7-day weekly schedule', 'Appliquer le planning 7 jours'),
          summaryLines: [
            lines.slice(0, 4).join(' · '),
            lines.slice(4).join(' · ')
          ],
          params: { schedule: built.schedule }
        }
      };
    }

    if (intent === 'activate-program') {
      var goal = ctx.goalType || 'fit';
      var pickId = place === 'gym'
        ? (goal === 'lose' ? 'hybrid-cut-4w' : (goal === 'muscle' ? 'upper-lower-6w' : 'muscle-6w'))
        : (goal === 'lose' ? 'burn-4w' : 'fit-4w');
      var list = ctx.programs || [];
      var pg = list.find(function (p) { return p.id === pickId; }) || list.find(function (p) { return p.place === place || p.place === 'both'; }) || list[0];
      if (!pg) {
        return { mood: 'happy', reply: pick(lang, 'No programs found right now.', 'Aucun programme disponible pour le moment.') };
      }
      var pgName = typeof pg.name === 'object' ? pick(lang, pg.name.en, pg.name.fr) : pg.name;
      return {
        mood: 'proud',
        reply: pick(lang,
          'Based on your ' + place + ' mode and goal, **' + pgName + '** is my top pick. Activating it will fill your weekly schedule and start progress tracking.',
          'Selon votre mode ' + (place === 'gym' ? 'salle' : 'maison') + ' et votre objectif, **' + pgName + '** est mon meilleur choix. L’activer remplira automatiquement votre planning de la semaine.'),
        action: {
          type: 'activate-program',
          title: pick(lang, 'Activate program: ' + pgName, 'Activer : ' + pgName),
          summaryLines: [
            pick(lang, pg.weeks + ' weeks · ' + pg.perWeek + '×/week', pg.weeks + ' semaines · ' + pg.perWeek + '×/semaine'),
            pick(lang, 'Auto-fills weekly schedule', 'Remplit automatiquement votre planning'),
            pick(lang, 'Tracks progress (+200 XP bonus at completion)', 'Suivi de progression (+200 XP en bonus)')
          ],
          params: { programId: pg.id }
        }
      };
    }

    if (intent === 'rest-day') {
      return {
        mood: 'done',
        reply: pick(lang,
          'Rest days are when your muscles actually grow stronger. Want me to mark today (' + dayNames[td] + ') as a Rest day?',
          'C’est pendant le repos que vos muscles se reconstruisent plus forts. Souhaitez-vous marquer aujourd’hui (' + dayNames[td] + ') comme jour de repos ?'),
        action: {
          type: 'rest-day',
          title: pick(lang, 'Mark today as Rest', 'Passer aujourd’hui en repos'),
          summaryLines: [
            pick(lang, 'Day: ' + dayNames[td] + ' (today)', 'Jour : ' + dayNames[td] + ' (aujourd’hui)'),
            pick(lang, 'Slot becomes: Rest', 'Créneau : Repos'),
            pick(lang, 'Tip: drink water & consider a 3-min stretch', 'Conseil : hydratez-vous et pensez aux étirements 3 min')
          ],
          params: { day: td }
        }
      };
    }

    if (intent === 'set-reminder') {
      var time = parseTime(rawText) || '18:30';
      return {
        mood: 'happy',
        reply: pick(lang,
          'Consistency loves a fixed time. I’ll set your daily training reminder to ' + time + '.',
          'La régularité adore une heure fixe. Je vais régler votre rappel quotidien à ' + time + '.'),
        action: {
          type: 'set-reminder',
          title: pick(lang, 'Set daily reminder to ' + time, 'Régler le rappel à ' + time),
          summaryLines: [
            pick(lang, 'Previous reminder: ' + (ctx.reminderTime || 'off'), 'Ancien rappel : ' + (ctx.reminderTime || 'désactivé')),
            pick(lang, 'New daily time: ' + time, 'Nouvelle heure : ' + time)
          ],
          params: { time: time }
        }
      };
    }

    if (intent === 'log-water') {
      var glasses = parseGlasses(rawText);
      var curW = ctx.water || 0;
      var goalW = ctx.waterGoal || 8;
      var nextW = Math.min(20, curW + glasses);
      return {
        mood: nextW >= goalW ? 'proud' : 'happy',
        reply: pick(lang,
          'Hydration fuels strength and recovery. Ready to add +' + glasses + ' glass' + (glasses > 1 ? 'es' : '') + ' to today’s log?',
          'L’hydratation booste la force et la récupération. Prêt à ajouter +' + glasses + ' verre' + (glasses > 1 ? 's' : '') + ' aujourd’hui ?'),
        action: {
          type: 'log-water',
          title: pick(lang, 'Log +' + glasses + ' glass' + (glasses > 1 ? 'es' : '') + ' of water', 'Ajouter +' + glasses + ' verre' + (glasses > 1 ? 's' : '') + ' d’eau'),
          summaryLines: [
            pick(lang, 'Today: ' + curW + ' → ' + nextW + ' / ' + goalW + ' glasses', 'Aujourd’hui : ' + curW + ' → ' + nextW + ' / ' + goalW + ' verres'),
            pick(lang, nextW >= goalW ? 'Completes hydration quest (+30 XP if not claimed)' : 'Keeps your hydration on track', nextW >= goalW ? 'Valide la quête eau (+30 XP si dispo)' : 'Garde votre hydratation sur les rails')
          ],
          params: { glasses: glasses }
        }
      };
    }

    if (intent === 'recovery-check') {
      var readScore = typeof ctx.readiness === 'number' ? ctx.readiness : 100;
      var ac = (ctx.science && ctx.science.acwr) || null;
      var acTxt = ac && ac.ratio != null
        ? (ac.ratio.toFixed(2) + ' (' + pick(lang, ac.label.en, ac.label.fr) + ')')
        : pick(lang, 'Calibrating (log 2+ weeks of sessions)', 'Calibration (enregistre 2+ sem. de séances)');
      var fTxt = fatList.length
        ? fatList.join(', ')
        : pick(lang, 'None — all zones are fresh', 'Aucune — tous les muscles sont prêts');
      var advice = readScore < 60
        ? pick(lang, 'Take it light today: 3-min stretch or swap to a non-fatigued zone.', 'Restez léger aujourd’hui : étirements 3 min ou autre groupe musculaire.')
        : pick(lang, 'Green light to train hard! Warm up for 3 minutes first.', 'Feu vert pour vous entraîner à fond. Faites 3 min d’échauffement avant.');
      return {
        mood: readScore < 60 ? 'comeback' : 'proud',
        reply: pick(lang,
          '📊 Recovery readiness: ' + readScore + '%\n' +
          '• Fatigued zones: ' + fTxt + '\n' +
          '• ACWR load ratio: ' + acTxt + '\n' +
          '• Spark tip: ' + advice,
          '📊 Score de récupération : ' + readScore + '%\n' +
          '• Zones fatiguées : ' + fTxt + '\n' +
          '• Ratio de charge ACWR : ' + acTxt + '\n' +
          '• Conseil Spark : ' + advice),
        suggestions: readScore < 60 ? ['adapt-today', 'rest-day'] : ['quick-15', 'launch-warmup']
      };
    }

    if (intent === 'nutrition-targets') {
      var sc = ctx.science || {};
      var t = sc.tdee;
      var wr = sc.waterRec;
      if (!t || !wr) {
        return {
          mood: 'happy',
          reply: pick(lang, 'Complete your height, weight & age in Me → Profile to unlock exact BMR/TDEE formulas.', 'Complétez votre taille, votre poids et votre âge dans Moi → Profil pour débloquer vos cibles exactes.')
        };
      }
      var wLbl = sc.waterFmt || (wr.totalL + ' L');
      return {
        mood: 'happy',
        reply: pick(lang,
          '🔬 Daily Science Targets (Mifflin-St Jeor):\n' +
          '• BMR (rest): ' + t.bmr + ' kcal\n' +
          '• TDEE (maintenance): ' + t.maintain + ' kcal\n' +
          '• Cut (−400): ' + t.cut + ' kcal · Lean bulk (+250): ' + t.bulk + ' kcal\n' +
          '• Hydration (33 ml/kg + sweat): ' + wLbl + ' (' + wr.glasses + ' glasses)',
          '🔬 Cibles scientifiques du jour (Mifflin-St Jeor) :\n' +
          '• BMR (repos) : ' + t.bmr + ' kcal\n' +
          '• TDEE (maintien) : ' + t.maintain + ' kcal\n' +
          '• Sèche (−400) : ' + t.cut + ' kcal · Prise (+250) : ' + t.bulk + ' kcal\n' +
          '• Hydratation (33 ml/kg + effort) : ' + wLbl + ' (' + wr.glasses + ' verres)'),
        suggestions: ['log-water', 'activate-program']
      };
    }

    if (intent === 'launch-warmup') {
      var wu = (ctx.workouts || []).find(function (w) { return w.kind === 'warmup'; });
      if (!wu) {
        return { mood: 'happy', reply: pick(lang, 'No warm-up routine found in your library.', 'Aucun échauffement trouvé dans votre bibliothèque.') };
      }
      return {
        mood: 'fire',
        reply: pick(lang,
          'Smart choice — a 3-minute warm-up reduces injury risk and boosts output. Authorize below to launch it.',
          'Excellent réflexe — 3 min d’échauffement réduisent le risque de blessure et boostent la perf. Autorise ci-dessous pour le lancer.'),
        action: {
          type: 'launch-warmup',
          isLaunch: true,
          title: pick(lang, 'Launch 3-min Warm-up', 'Lancer l’échauffement 3 min'),
          summaryLines: [
            pick(lang, 'Routine: ' + wu.name, 'Routine : ' + wu.name),
            pick(lang, 'Closes Spark IA and starts timer', 'Ferme Spark IA et démarre le chrono')
          ],
          params: { workoutId: wu.id }
        }
      };
    }

    if (intent === 'launch-cardio') {
      if (place === 'gym') {
        var mid = /rameur|rower/.test(norm(rawText)) ? 'rower' : /velo|bike/.test(norm(rawText)) ? 'bike' : /escalier|stair/.test(norm(rawText)) ? 'stair' : /ellipt/.test(norm(rawText)) ? 'elliptical' : 'treadmill';
        var mName = slotNiceName('machine:' + mid, ctx);
        return {
          mood: 'fire',
          reply: pick(lang,
            'Ready to fire up the ' + mName + '? I’ll open the calibrated machine cockpit with Gross/Net kcal math.',
            'Prêt pour le ' + mName + ' ? J’ouvre le cockpit machine calibré avec calcul kcal brut/net.'),
          action: {
            type: 'launch-cardio',
            isLaunch: true,
            title: pick(lang, 'Open ' + mName + ' session', 'Ouvrir : ' + mName),
            summaryLines: [
              pick(lang, 'Animated machine cockpit (ACSM/Concept2)', 'Cockpit machine animé (ACSM/Concept2)'),
              pick(lang, 'Closes Spark IA on final confirmation', 'Ferme Spark IA à la confirmation finale')
            ],
            params: { machineId: mid }
          }
        };
      }
      var hiit = firstWorkoutForPlace(ctx, ['home-hiit', 'home-lowimpact']);
      if (!hiit) {
        return { mood: 'happy', reply: pick(lang, 'No home cardio workout found.', 'Aucune séance cardio maison trouvée.') };
      }
      return {
        mood: 'fire',
        reply: pick(lang,
          'Let’s elevate that heart rate at home with **' + hiit.name + '**!',
          'Faisons monter le rythme à la maison avec **' + hiit.name + '** !'),
        action: {
          type: 'launch-cardio',
          isLaunch: true,
          title: pick(lang, 'Start ' + hiit.name, 'Lancer ' + hiit.name),
          summaryLines: [
            pick(lang, 'Mode: Home cardio', 'Mode : Cardio maison'),
            pick(lang, 'Closes Spark IA on final confirmation', 'Ferme Spark IA à la confirmation finale')
          ],
          params: { workoutId: hiit.id }
        }
      };
    }

    // Memory & recent history recall (works 100% offline)
    if (/(que sais[- ]tu|ma m[ée]moire|ce que tu retiens|ce que vous retenez|mon historique|mes derni[èe]res s[ée]ances|what do you remember|my memory|my recent workouts)/i.test(String(rawText || ''))) {
      var memList = Array.isArray(ctx.memory) ? ctx.memory.filter(Boolean).slice(-6) : [];
      var recList = Array.isArray(ctx.recentWorkouts) ? ctx.recentWorkouts.slice(0, 3) : [];
      var parts = [];
      if (memList.length) {
        parts.push(pick(lang, 'What I remember about you:\n• ', 'Ce que je retiens sur vous :\n• ') + memList.join('\n• '));
      } else {
        parts.push(pick(lang, 'I haven’t saved any personal memory notes yet. Tell me about injuries, equipment, or schedule limits!', 'Je n’ai pas encore de note en mémoire. Indiquez-moi vos douleurs, votre matériel ou vos contraintes de temps !'));
      }
      if (recList.length) {
        parts.push(pick(lang, 'Recent workouts:\n• ', 'Dernières séances :\n• ') + recList.map(function (w) {
          return w.name + ' (' + w.day + (w.min ? ' · ' + w.min + ' min' : '') + (w.feeling ? ' · ' + w.feeling : '') + ')';
        }).join('\n• '));
      }
      return { mood: 'happy', reply: parts.join('\n\n'), suggestions: contextualChips(ctx).slice(0, 2) };
    }

    // Open-ended unknown prompt (offline local engine)
    return {
      mood: 'happy',
      reply: pick(lang,
        'I’m currently offline. Reconnect to chat freely, or tap one of the smart actions below — they work anytime!',
        'Vous êtes actuellement hors-ligne. Reconnectez-vous pour discuter librement, ou sélectionnez une action rapide ci-dessous — elles fonctionnent à tout moment.'),
      suggestions: contextualChips(ctx).slice(0, 3)
    };
  }

  // V5.7 Lightweight local memory extractor (zero network cost, transparent & editable)
  function extractMemories(text, lang) {
    var t = String(text || '').trim();
    if (t.length < 6 || t.length > 260) return [];
    var found = [];
    var rules = [
      { kind: 'injury', re: /(mal au[x]?|douleur[s]? (au|à la|aux)|bless[ée]e? (au|à la|aux)|tendinite|my .+ hurts|injury|pain in)/i },
      { kind: 'pref', re: /(je n['’]aime pas|je d[ée]teste|sans sauts|pas de sauts|no jump|i hate|i dislike|avoid )/i },
      { kind: 'equip', re: /(j['’]ai des halt[èe]res|j['’]ai un élastique|j['’]ai une barre|sans mat[ée]riel|i have dumbbells|no equipment|only bodyweight)/i },
      { kind: 'time', re: /(j['’]ai seulement \d+ ?min|que \d+ ?min|le matin|le soir|only have \d+ ?min|in the morning|in the evening)/i },
      { kind: 'note', re: /^(retiens que|rappelle[- ]toi que|souviens[- ]toi que|remember that|note that)\s+(.+)/i }
    ];
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      var m = t.match(r.re);
      if (m) {
        var note = (r.kind === 'note' && m[2]) ? m[2].trim() : t;
        note = note.replace(/[.!?]+$/, '').trim().slice(0, 110);
        if (note.length >= 4) found.push({ kind: r.kind, text: note });
      }
    }
    return found.slice(0, 2);
  }

  var DEFAULT_TOKEN = 'sb_publishable_rZJcchAyeBCAeLGMErQF1g_0BQJAB5b';
  var apiToken = DEFAULT_TOKEN;
  var ALLOWED_CLOUD_ACTIONS = [
    'adapt-today', 'quick-15', 'build-abs', 'build-plan',
    'activate-program', 'rest-day', 'set-reminder', 'log-water',
    'launch-warmup', 'launch-cardio'
  ];

  function setToken(tok) { apiToken = String(tok || '').trim() || DEFAULT_TOKEN; }
  function isCloudReady() { return /^https:\/\//i.test(apiEndpoint) || /^http:\/\/localhost\b/i.test(apiEndpoint); }

  // V5.1 Silent Anonymous Auth (zero login screen; ties server-side quotas to a real unique user_id)
  var AUTH_KEY = 'mhs_anon_auth_v1';
  var anonSession = null;
  var anonPromise = null;
  var anonDisabledUntil = 0;

  function loadAnonSession() {
    if (anonSession) return anonSession;
    try {
      var raw = typeof localStorage !== 'undefined' ? localStorage.getItem(AUTH_KEY) : null;
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.access_token && parsed.refresh_token) anonSession = parsed;
      }
    } catch (e) { /* ignore */ }
    return anonSession;
  }

  function saveAnonSession(data) {
    if (!data || !data.access_token) return null;
    var exp = Number(data.expires_at) || (Math.floor(Date.now() / 1000) + (Number(data.expires_in) || 3600));
    var u = data.user || {};
    var email = u.email ? String(u.email) : (anonSession && anonSession.email ? anonSession.email : '');
    var isAnon = typeof u.is_anonymous === 'boolean' ? u.is_anonymous : !email;
    anonSession = {
      access_token: String(data.access_token),
      refresh_token: String(data.refresh_token || ''),
      expires_at: exp,
      user_id: u.id ? String(u.id) : (anonSession ? anonSession.user_id : ''),
      email: email,
      is_anonymous: isAnon
    };
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(AUTH_KEY, JSON.stringify(anonSession));
    } catch (e) { /* ignore */ }
    return anonSession;
  }

  function supabaseBaseUrl() {
    if (!/^https:\/\/[^/]+\.supabase\.co\b/i.test(apiEndpoint)) return '';
    return apiEndpoint.replace(/\/functions\/v1\/.*$/i, '');
  }

  function getAnonUserId() {
    var s = loadAnonSession();
    return (s && s.user_id) ? s.user_id : '';
  }

  function getAccount() {
    var s = loadAnonSession();
    if (!s || !s.access_token) return { signedIn: false, email: '', userId: '', isAnonymous: true };
    var hasEmail = !!s.email && !s.is_anonymous;
    return {
      signedIn: hasEmail,
      email: hasEmail ? s.email : '',
      userId: s.user_id || '',
      isAnonymous: !hasEmail
    };
  }

  function parseAuthError(errObj, lang) {
    var msg = (errObj && (errObj.msg || errObj.error_description || errObj.message || errObj.error)) ? String(errObj.msg || errObj.error_description || errObj.message || errObj.error) : '';
    if (/invalid login credentials/i.test(msg)) return lang === 'fr' ? 'Email ou mot de passe incorrect.' : 'Invalid email or password.';
    if (/already registered|already exists/i.test(msg)) return lang === 'fr' ? 'Cet email possède déjà un compte.' : 'This email is already registered.';
    if (/password.*(least|short|6)/i.test(msg)) return lang === 'fr' ? 'Mot de passe trop court (6 caractères min.).' : 'Password too short (min 6 characters).';
    if (/email.*(invalid|valid)/i.test(msg)) return lang === 'fr' ? 'Adresse email invalide.' : 'Invalid email address.';
    if (/rate limit/i.test(msg)) return lang === 'fr' ? 'Trop de tentatives, réessayez dans un instant.' : 'Too many attempts, please wait a moment.';
    return msg ? msg.slice(0, 120) : (lang === 'fr' ? 'Connexion impossible pour le moment.' : 'Unable to connect right now.');
  }

  async function signUpEmail(email, password, lang) {
    var lg = lang === 'fr' ? 'fr' : 'en';
    var base = supabaseBaseUrl();
    if (!base || !apiToken) {
      return { ok: false, error: lg === 'fr' ? 'Service compte non configuré pour le moment.' : 'Account service is not configured yet.' };
    }
    try {
      var res = await fetch(base + '/auth/v1/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: apiToken },
        body: JSON.stringify({
          email: String(email || '').trim().toLowerCase(),
          password: String(password || ''),
          data: { app: 'my-health-sport' }
        })
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) return { ok: false, error: parseAuthError(data, lg) };
      if (data && data.access_token) {
        saveAnonSession(data);
        return { ok: true, needsConfirm: false, account: getAccount() };
      }
      return { ok: true, needsConfirm: true, account: getAccount() };
    } catch (e) {
      return { ok: false, error: lg === 'fr' ? 'Hors-ligne — vérifiez votre connexion.' : 'Offline — check your connection.' };
    }
  }

  async function signInEmail(email, password, lang) {
    var lg = lang === 'fr' ? 'fr' : 'en';
    var base = supabaseBaseUrl();
    if (!base || !apiToken) {
      return { ok: false, error: lg === 'fr' ? 'Service compte non configuré pour le moment.' : 'Account service is not configured yet.' };
    }
    try {
      var res = await fetch(base + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: apiToken },
        body: JSON.stringify({
          email: String(email || '').trim().toLowerCase(),
          password: String(password || '')
        })
      });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok) return { ok: false, error: parseAuthError(data, lg) };
      saveAnonSession(data);
      return { ok: true, account: getAccount() };
    } catch (e) {
      return { ok: false, error: lg === 'fr' ? 'Hors-ligne — vérifiez votre connexion.' : 'Offline — check your connection.' };
    }
  }

  async function signOutAccount() {
    var base = supabaseBaseUrl();
    var cur = loadAnonSession();
    if (base && apiToken && cur && cur.access_token) {
      try {
        await fetch(base + '/auth/v1/logout', {
          method: 'POST',
          headers: { apikey: apiToken, Authorization: 'Bearer ' + cur.access_token }
        });
      } catch (e) { /* ignore */ }
    }
    anonSession = null;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(AUTH_KEY);
        localStorage.removeItem(BACKUP_META_KEY);
      }
    } catch (e) { /* ignore */ }
    return { ok: true };
  }

  var BACKUP_META_KEY = 'mhs_cloud_backup_meta_v1';

  function getLastBackupMeta() {
    try {
      if (typeof localStorage === 'undefined') return null;
      var raw = localStorage.getItem(BACKUP_META_KEY);
      if (!raw) return null;
      var m = JSON.parse(raw);
      return (m && m.updatedAt) ? { updatedAt: String(m.updatedAt), email: String(m.email || '') } : null;
    } catch (e) { return null; }
  }

  function saveBackupMeta(updatedAt, email) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(BACKUP_META_KEY, JSON.stringify({
          updatedAt: String(updatedAt || new Date().toISOString()),
          email: String(email || '')
        }));
      }
    } catch (e) { /* ignore */ }
  }

  async function requireEmailToken(lang) {
    var lg = lang === 'fr' ? 'fr' : 'en';
    var acc = getAccount();
    if (!acc.signedIn) {
      return { ok: false, reason: 'auth', error: lg === 'fr' ? 'Connectez-vous avec votre e-mail pour utiliser la sauvegarde Cloud.' : 'Sign in with your email to use Cloud backup.' };
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { ok: false, reason: 'offline', error: lg === 'fr' ? 'Hors-ligne — vérifiez votre connexion.' : 'Offline — check your connection.' };
    }
    var base = supabaseBaseUrl();
    if (!base || !apiToken) {
      return { ok: false, reason: 'config', error: lg === 'fr' ? 'Service Cloud non configuré pour le moment.' : 'Cloud service is not configured yet.' };
    }
    var tok = await ensureAnonAuth();
    var accAfter = getAccount();
    if (!tok || !accAfter.signedIn) {
      return { ok: false, reason: 'auth', error: lg === 'fr' ? 'Session expirée. Veuillez vous reconnecter.' : 'Session expired. Please sign in again.' };
    }
    return { ok: true, base: base, token: tok, userId: accAfter.userId, email: accAfter.email };
  }

  async function uploadBackupAsync(payloadObj, lang) {
    var lg = lang === 'fr' ? 'fr' : 'en';
    var ctx = await requireEmailToken(lg);
    if (!ctx.ok) return ctx;
    if (!payloadObj || typeof payloadObj !== 'object') {
      return { ok: false, reason: 'invalid', error: lg === 'fr' ? 'Données de sauvegarde invalides.' : 'Invalid backup payload.' };
    }
    var nowIso = new Date().toISOString();
    try {
      var res = await fetch(ctx.base + '/rest/v1/user_backups?on_conflict=user_id', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: apiToken,
          Authorization: 'Bearer ' + ctx.token,
          Prefer: 'resolution=merge-duplicates,return=representation'
        },
        body: JSON.stringify({
          user_id: ctx.userId,
          payload: payloadObj,
          updated_at: nowIso
        })
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          return { ok: false, reason: 'auth', error: lg === 'fr' ? 'Autorisation refusée. Reconnectez-vous.' : 'Authorization failed. Please sign in again.' };
        }
        return { ok: false, reason: 'error', error: lg === 'fr' ? 'Sauvegarde Cloud impossible (' + res.status + ').' : 'Cloud backup failed (' + res.status + ').' };
      }
      var rows = await res.json().catch(function () { return []; });
      var savedAt = (Array.isArray(rows) && rows[0] && rows[0].updated_at) ? String(rows[0].updated_at) : nowIso;
      saveBackupMeta(savedAt, ctx.email);
      return { ok: true, updatedAt: savedAt, email: ctx.email };
    } catch (e) {
      return { ok: false, reason: 'offline', error: lg === 'fr' ? 'Hors-ligne — vérifiez votre connexion.' : 'Offline — check your connection.' };
    }
  }

  async function fetchBackupAsync(lang) {
    var lg = lang === 'fr' ? 'fr' : 'en';
    var ctx = await requireEmailToken(lg);
    if (!ctx.ok) return ctx;
    try {
      var url = ctx.base + '/rest/v1/user_backups?select=payload,updated_at&user_id=eq.' + encodeURIComponent(ctx.userId) + '&limit=1';
      var res = await fetch(url, {
        method: 'GET',
        headers: {
          apikey: apiToken,
          Authorization: 'Bearer ' + ctx.token
        }
      });
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          return { ok: false, reason: 'auth', error: lg === 'fr' ? 'Autorisation refusée. Reconnectez-vous.' : 'Authorization failed. Please sign in again.' };
        }
        return { ok: false, reason: 'error', error: lg === 'fr' ? 'Restauration Cloud impossible (' + res.status + ').' : 'Cloud restore failed (' + res.status + ').' };
      }
      var rows = await res.json().catch(function () { return []; });
      if (!Array.isArray(rows) || !rows.length || !rows[0] || !rows[0].payload) {
        return { ok: false, reason: 'empty', error: lg === 'fr' ? 'Aucune sauvegarde Cloud trouvée pour ce compte.' : 'No Cloud backup found for this account.' };
      }
      var updatedAt = String(rows[0].updated_at || '');
      if (updatedAt) saveBackupMeta(updatedAt, ctx.email);
      return { ok: true, payload: rows[0].payload, updatedAt: updatedAt, email: ctx.email };
    } catch (e) {
      return { ok: false, reason: 'offline', error: lg === 'fr' ? 'Hors-ligne — vérifiez votre connexion.' : 'Offline — check your connection.' };
    }
  }

  async function fetchUserPlanAsync() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, reason: 'offline' };
    var base = supabaseBaseUrl();
    if (!base || !apiToken) return { ok: false, reason: 'config' };
    try {
      var tok = await ensureAnonAuth();
      var uid = getAnonUserId();
      if (!tok || !uid) return { ok: false, reason: 'auth' };
      var url = base + '/rest/v1/user_plans?select=plan,trial_used&user_id=eq.' + encodeURIComponent(uid) + '&limit=1';
      var res = await fetch(url, {
        method: 'GET',
        headers: {
          apikey: apiToken,
          Authorization: 'Bearer ' + tok
        }
      });
      if (!res.ok) return { ok: false, reason: 'http', status: res.status };
      var rows = await res.json().catch(function () { return []; });
      if (!Array.isArray(rows) || !rows.length || !rows[0]) {
        return { ok: true, plan: 'free', trialUsed: 0, empty: true };
      }
      var rawPlan = rows[0].plan === 'dev' ? 'dev' : (rows[0].plan === 'pro' ? 'pro' : 'free');
      return {
        ok: true,
        plan: (rawPlan === 'pro' || rawPlan === 'dev') ? 'pro' : 'free',
        rawPlan: rawPlan,
        unlimited: rawPlan === 'dev',
        trialUsed: Math.max(0, parseInt(rows[0].trial_used, 10) || 0)
      };
    } catch (e) {
      return { ok: false, reason: 'offline' };
    }
  }

  async function submitFeedbackAsync(entry, lang) {
    var lg = lang === 'fr' ? 'fr' : 'en';
    var msg = String((entry && entry.message) || '').trim().slice(0, 1200);
    if (!msg) {
      return { ok: false, reason: 'empty', error: lg === 'fr' ? 'Écrivez un message avant d’envoyer.' : 'Please write a message before sending.' };
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { ok: false, reason: 'offline', error: lg === 'fr' ? 'Hors-ligne — rapport copié à la place.' : 'Offline — report copied instead.' };
    }
    var base = supabaseBaseUrl();
    if (!base || !apiToken) {
      return { ok: false, reason: 'config', error: lg === 'fr' ? 'Envoi indisponible pour le moment.' : 'Sending unavailable right now.' };
    }
    try {
      var tok = await ensureAnonAuth();
      var acc = getAccount();
      var uid = getAnonUserId() || null;
      var kind = (entry && (entry.kind === 'idea' || entry.kind === 'review')) ? entry.kind : 'bug';
      var headers = {
        'Content-Type': 'application/json',
        apikey: apiToken,
        Prefer: 'return=minimal'
      };
      if (tok) headers.Authorization = 'Bearer ' + tok;
      var res = await fetch(base + '/rest/v1/user_feedback', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({
          user_id: uid,
          email: acc.signedIn ? acc.email : null,
          kind: kind,
          message: msg,
          diag: String((entry && entry.diag) || '').slice(0, 300)
        })
      });
      if (!res.ok) {
        return { ok: false, reason: 'http', status: res.status, error: lg === 'fr' ? 'Envoi impossible (' + res.status + ').' : 'Send failed (' + res.status + ').' };
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: 'offline', error: lg === 'fr' ? 'Erreur réseau — réessayez.' : 'Network error — please try again.' };
    }
  }

  async function ensureAnonAuth() {
    if (!apiToken || !isCloudReady()) return '';
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return '';
    var base = supabaseBaseUrl();
    if (!base) return '';
    var nowSec = Math.floor(Date.now() / 1000);
    var cur = loadAnonSession();
    if (cur && cur.access_token && cur.expires_at && cur.expires_at - 90 > nowSec) {
      return cur.access_token;
    }
    if (Date.now() < anonDisabledUntil) return '';
    if (anonPromise) return anonPromise;

    anonPromise = (async function () {
      try {
        var url = (cur && cur.refresh_token)
          ? base + '/auth/v1/token?grant_type=refresh_token'
          : base + '/auth/v1/signup';
        var body = (cur && cur.refresh_token)
          ? { refresh_token: cur.refresh_token }
          : { data: { app: 'my-health-sport' } };
        var res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', apikey: apiToken },
          body: JSON.stringify(body)
        });
        if (!res.ok) {
          // If refresh failed, clear stale session once
          if (cur && cur.refresh_token && (res.status === 400 || res.status === 401)) {
            anonSession = null;
            try { localStorage.removeItem(AUTH_KEY); } catch (e) { /* ignore */ }
          } else {
            anonDisabledUntil = Date.now() + 300000;
          }
          return '';
        }
        var data = await res.json();
        var saved = saveAnonSession(data);
        return saved ? saved.access_token : '';
      } catch (e) {
        return '';
      } finally {
        anonPromise = null;
      }
    })();
    return anonPromise;
  }

  async function authHeadersAsync() {
    var headers = { 'Content-Type': 'application/json' };
    if (apiToken) {
      headers.apikey = apiToken;
      var jwt = await ensureAnonAuth();
      headers.Authorization = 'Bearer ' + (jwt || apiToken);
    }
    return headers;
  }

  function ask(input, ctx, presetId) {
    var intent = detectIntent(input, ctx || {}, presetId);
    return buildResponse(intent, input, ctx || {});
  }

  function sanitizeCloudAction(cloudAct, rawText, ctx) {
    if (!cloudAct || typeof cloudAct !== 'object') return null;
    if (ALLOWED_CLOUD_ACTIONS.indexOf(cloudAct.type) < 0) return null;
    var hint = rawText || '';
    if (cloudAct.type === 'set-reminder' && cloudAct.params && cloudAct.params.time) hint = 'rappel ' + cloudAct.params.time;
    if (cloudAct.type === 'log-water' && cloudAct.params && cloudAct.params.glasses) hint = 'eau ' + cloudAct.params.glasses;
    if (cloudAct.type === 'launch-cardio' && cloudAct.params && cloudAct.params.machineId) hint = String(cloudAct.params.machineId);
    var local = buildResponse(cloudAct.type, hint, ctx || {});
    if (!local || !local.action) return null;
    return {
      type: local.action.type,
      isLaunch: !!local.action.isLaunch,
      title: String(cloudAct.title || local.action.title).slice(0, 80),
      summaryLines: (Array.isArray(cloudAct.summaryLines) && cloudAct.summaryLines.length)
        ? cloudAct.summaryLines.slice(0, 4).map(function (s) { return String(s).slice(0, 120); })
        : local.action.summaryLines,
      params: local.action.params
    };
  }

  async function askAsync(input, ctx, presetId, history) {
    ctx = ctx || {};
    // Presets execute instantly & deterministically with zero latency/cost
    if (presetId && getPreset(presetId)) {
      return Object.assign({ source: 'local' }, ask(input, ctx, presetId));
    }
    if (!isCloudReady() || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      return Object.assign({ source: 'local' }, ask(input, ctx, presetId));
    }
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    try {
      var headers = await authHeadersAsync();
      var res = await fetch(apiEndpoint, {
        method: 'POST',
        headers: headers,
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify({
          message: String(input || '').slice(0, 1200),
          lang: ctx.lang === 'fr' ? 'fr' : 'en',
          history: Array.isArray(history) ? history.slice(-12) : [],
          context: {
            name: ctx.name || '',
            place: ctx.place || 'home',
            level: ctx.level || 'intermediate',
            goalType: ctx.goalType || 'fit',
            weeklyGoal: ctx.weeklyGoal || 4,
            weight: ctx.weight != null ? ctx.weight : null,
            goalWeight: ctx.goalWeight != null ? ctx.goalWeight : null,
            totalWorkouts: ctx.totalWorkouts || 0,
            streak: ctx.streak || 0,
            readiness: ctx.readiness != null ? ctx.readiness : 100,
            fatiguedMuscles: ctx.fatiguedMuscles || [],
            water: ctx.water || 0,
            waterGoal: ctx.waterGoal || 8,
            reminderTime: ctx.reminderTime || '',
            memory: Array.isArray(ctx.memory) ? ctx.memory.slice(-16) : [],
            recentWorkouts: Array.isArray(ctx.recentWorkouts) ? ctx.recentWorkouts.slice(0, 5) : [],
            science: ctx.science || null
          }
        })
      });
      if (timer) clearTimeout(timer);
      if (!res.ok) {
        var errMsg = 'HTTP ' + res.status;
        var ej = null;
        try {
          ej = await res.json();
          var d = (ej && (ej.detail || ej.error)) ? String(ej.detail || ej.error) : '';
          if (d) {
            var jm = d.match(/"message"\s*:\s*"([^"]+)"/);
            errMsg += ' · ' + (jm ? jm[1] : d).slice(0, 140);
          }
        } catch (parseErr) { /* ignore */ }
        if ((res.status === 402 || res.status === 429) && ej && ej.reply) {
          return {
            source: 'cloud',
            quotaBlocked: true,
            code: ej.code || (res.status === 402 ? 'trial_exhausted' : 'daily_limit'),
            trialRemaining: typeof ej.trialRemaining === 'number' ? ej.trialRemaining : 0,
            mood: ej.mood || 'comeback',
            reply: String(ej.reply),
            action: null,
            suggestions: Array.isArray(ej.suggestions) ? ej.suggestions.slice(0, 3) : null
          };
        }
        var httpErr = new Error(errMsg);
        httpErr.isCloudMsg = true;
        throw httpErr;
      }
      var data = await res.json();
      if (!data || !data.reply) throw new Error('Invalid cloud response');
      return {
        source: 'cloud',
        mood: data.mood || 'happy',
        reply: String(data.reply),
        action: sanitizeCloudAction(data.action, input, ctx),
        suggestions: Array.isArray(data.suggestions) ? data.suggestions.slice(0, 3) : null,
        trialRemaining: typeof data.trialRemaining === 'number' ? data.trialRemaining : undefined
      };
    } catch (e) {
      if (timer) clearTimeout(timer);
      var reason = e && e.name === 'AbortError'
        ? 'Timeout (12s)'
        : (e && e.isCloudMsg ? e.message : (e && e.message ? String(e.message).slice(0, 120) : 'Network error'));
      return Object.assign({ source: 'local', cloudFallback: true, cloudError: reason }, ask(input, ctx, presetId));
    }
  }

  // V4.5 Neural TTS client + in-memory cache (saves repeated cues like countdowns & "Rest")
  var ttsCache = typeof Map !== 'undefined' ? new Map() : null;
  var activeAudio = null;
  var lastTtsError = '';
  var ttsCooldownUntil = 0;
  var TTS_CACHE_MAX = 120;
  var ttsInflight = typeof Map !== 'undefined' ? new Map() : null;

  function ttsKey(text, lang, style) {
    var clean = String(text || '').trim().slice(0, 500);
    if (!clean) return '';
    return (lang === 'fr' ? 'fr' : 'en') + '|' + (style || 'friendly') + '|' + clean;
  }

  function getCached(text, lang, style) {
    if (!ttsCache) return null;
    var k = ttsKey(text, lang, style);
    return (k && ttsCache.has(k)) ? ttsCache.get(k) : null;
  }

  function stopAudio() {
    if (!activeAudio) return false;
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.src = '';
    } catch (e) { /* ignore */ }
    activeAudio = null;
    return true;
  }

  function playAudioBase64(b64, mimeType, rate, onStart, onEnd) {
    stopAudio();
    if (!b64 || typeof Audio === 'undefined') {
      if (onEnd) onEnd();
      return false;
    }
    try {
      var audio = new Audio('data:' + (mimeType || 'audio/wav') + ';base64,' + b64);
      audio.playbackRate = Math.max(0.75, Math.min(1.5, Number(rate) || 1));
      activeAudio = audio;
      var done = false;
      var finish = function () {
        if (done) return;
        done = true;
        if (activeAudio === audio) activeAudio = null;
        if (onEnd) onEnd();
      };
      audio.onplay = function () { if (onStart) onStart(); };
      audio.onended = finish;
      audio.onerror = finish;
      var p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(finish);
      }
      return true;
    } catch (e) {
      activeAudio = null;
      if (onEnd) onEnd();
      return false;
    }
  }

  async function synthesizeAsync(text, lang, style) {
    var clean = String(text || '').trim().slice(0, 500);
    if (!clean || !isCloudReady() || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      return null;
    }
    var lg = lang === 'fr' ? 'fr' : 'en';
    var st = style || 'friendly';
    var key = lg + '|' + st + '|' + clean;
    if (ttsCache && ttsCache.has(key)) {
      return ttsCache.get(key);
    }
    if (typeof Date !== 'undefined' && Date.now() < ttsCooldownUntil) {
      lastTtsError = lg === 'fr' ? 'Voix Studio IA momentanément occupée (pause courte)' : 'Studio IA voice briefly busy (short pause)';
      return null;
    }
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 10000) : null;
    try {
      var headers = await authHeadersAsync();
      var res = await fetch(apiEndpoint, {
        method: 'POST',
        headers: headers,
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify({
          mode: 'tts',
          text: clean,
          lang: lg,
          style: st
        })
      });
      if (timer) clearTimeout(timer);
      if (!res.ok) {
        var detail = 'HTTP ' + res.status;
        var rawTxt = '';
        try {
          var ej = await res.json();
          rawTxt = (ej && (ej.detail || ej.error)) ? String(ej.detail || ej.error) : '';
        } catch (pe) { /* ignore */ }
        if (res.status === 429 || /"code"\s*:\s*429|quota|rate.?limit|RESOURCE_EXHAUSTED/i.test(rawTxt)) {
          ttsCooldownUntil = Date.now() + 30000;
          lastTtsError = lg === 'fr' ? 'Voix Studio IA occupée (réessayez dans 30 s)' : 'Studio IA voice busy (retry in 30s)';
          return null;
        }
        if (rawTxt) {
          var jm = rawTxt.match(/"message"\s*:\s*"([^"]+)"/);
          detail += ' · ' + (jm ? jm[1] : rawTxt).slice(0, 90);
        }
        lastTtsError = detail;
        return null;
      }
      var data = await res.json();
      if (!data || !data.audio) {
        lastTtsError = 'No audio returned';
        return null;
      }
      lastTtsError = '';
      var item = { audio: String(data.audio), mimeType: String(data.mimeType || 'audio/wav'), voiceName: data.voiceName || '' };
      if (ttsCache) {
        if (ttsCache.size >= TTS_CACHE_MAX) {
          var firstKey = ttsCache.keys().next().value;
          if (firstKey !== undefined) ttsCache.delete(firstKey);
        }
        ttsCache.set(key, item);
      }
      return item;
    } catch (e) {
      if (timer) clearTimeout(timer);
      lastTtsError = e && e.name === 'AbortError' ? 'Timeout (10s)' : (e && e.message ? String(e.message).slice(0, 90) : 'Network error');
      return null;
    }
  }

  // V4.6 Smart Pick client — asks Gemini to pick today's best workout from real local candidates
  async function pickTodayAsync(payload) {
    if (!payload || !Array.isArray(payload.candidates) || !payload.candidates.length) return null;
    if (!isCloudReady() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return null;
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 8000) : null;
    try {
      var headers = await authHeadersAsync();
      var res = await fetch(apiEndpoint, {
        method: 'POST',
        headers: headers,
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify(Object.assign({ mode: 'pick' }, payload))
      });
      if (timer) clearTimeout(timer);
      if (!res.ok) return null;
      var data = await res.json();
      if (!data || !data.workoutId) return null;
      var exists = payload.candidates.some(function (c) { return c && c.id === data.workoutId; });
      if (!exists) return null;
      return {
        workoutId: String(data.workoutId),
        reason: String(data.reason || '').slice(0, 140),
        mood: data.mood || 'happy'
      };
    } catch (e) {
      if (timer) clearTimeout(timer);
      return null;
    }
  }

  // Silently pre-warms workout cues in background (max 2 concurrent) so Gemini plays at 0 ms
  function prefetchList(texts, lang, style) {
    if (!Array.isArray(texts) || !texts.length) return;
    if (!isCloudReady() || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
    var queue = [];
    var seen = {};
    texts.forEach(function (raw) {
      var clean = String(raw || '').trim().slice(0, 500);
      if (!clean || seen[clean] || getCached(clean, lang, style)) return;
      seen[clean] = true;
      queue.push(clean);
    });
    if (!queue.length) return;
    var idx = 0;
    var workers = Math.min(2, queue.length);
    function next() {
      if (idx >= queue.length) return;
      var line = queue[idx++];
      var k = ttsKey(line, lang, style);
      if (ttsInflight && ttsInflight.has(k)) {
        ttsInflight.get(k).then(next, next);
        return;
      }
      var p = synthesizeAsync(line, lang, style);
      if (ttsInflight && p && typeof p.then === 'function') {
        ttsInflight.set(k, p);
        p.then(function () { ttsInflight.delete(k); next(); }, function () { ttsInflight.delete(k); next(); });
      } else {
        next();
      }
    }
    for (var w = 0; w < workers; w++) next();
  }

  window.SPARK_AI = {
    CATEGORIES: CATEGORIES,
    PRESETS: PRESETS,
    setEndpoint: setEndpoint,
    getEndpoint: getEndpoint,
    setToken: setToken,
    isCloudReady: isCloudReady,
    ensureAnonAuth: ensureAnonAuth,
    getAnonUserId: getAnonUserId,
    getAccount: getAccount,
    signUpEmail: signUpEmail,
    signInEmail: signInEmail,
    signOutAccount: signOutAccount,
    getLastBackupMeta: getLastBackupMeta,
    uploadBackupAsync: uploadBackupAsync,
    fetchBackupAsync: fetchBackupAsync,
    fetchUserPlanAsync: fetchUserPlanAsync,
    submitFeedbackAsync: submitFeedbackAsync,
    localizedPresets: localizedPresets,
    contextualChips: contextualChips,
    matchPrompts: matchPrompts,
    ask: ask,
    askAsync: askAsync,
    extractMemories: extractMemories,
    synthesizeAsync: synthesizeAsync,
    getCached: getCached,
    prefetchList: prefetchList,
    playAudioBase64: playAudioBase64,
    stopAudio: stopAudio,
    getLastTtsError: function () { return lastTtsError; },
    pickTodayAsync: pickTodayAsync
  };
})();

/* My Health Sport — Spark 2.0: expressive SVG mascot, contextual brain, tap reactions & post-workout replies */
(function () {
  'use strict';

  var gid = 0;
  var lastPokeIdx = -1;

  function pick(lang, en, fr) {
    return lang === 'fr' ? fr : en;
  }

  function fill(str, vars) {
    return String(str || '').replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] != null ? vars[k] : '';
    });
  }

  function starPath(cx, cy, rOut, rIn) {
    var d = '';
    for (var i = 0; i < 8; i++) {
      var a = (Math.PI / 4) * i - Math.PI / 2;
      var r = i % 2 === 0 ? rOut : rIn;
      var x = (cx + Math.cos(a) * r).toFixed(1);
      var y = (cy + Math.sin(a) * r).toFixed(1);
      d += (i === 0 ? 'M' : 'L') + x + ' ' + y;
    }
    return d + 'Z';
  }

  /* ---------- Expressive Animated SVG Mascot (Spark 3.0 — Glass Flame Edition) ---------- */
  function svg(mood, opts) {
    opts = opts || {};
    var outfit = opts.outfit || 'none';
    var rankIdx = typeof opts.rankIdx === 'number' ? opts.rankIdx : 0;
    var id = ++gid;
    var gMain = 'spk-g-' + id;
    var gRim = 'spk-r-' + id;
    var gAura = 'spk-a-' + id;
    var gCore = 'spk-c-' + id;
    var gGloss = 'spk-l-' + id;

    var c0 = '#ff4d2d';
    var cMid = '#ff9633';
    var c1 = '#d8ff42';
    if (rankIdx >= 5) { c0 = '#ff481a'; cMid = '#ffb326'; c1 = '#fff066'; }
    else if (rankIdx >= 4) { c0 = '#ff3d26'; cMid = '#ff8c2e'; c1 = '#e0ff47'; }
    else if (mood === 'danger') { c0 = '#ff3624'; cMid = '#ff6b2b'; c1 = '#ffb84d'; }
    else if (mood === 'fire') { c0 = '#ff331a'; cMid = '#ff8426'; c1 = '#ffea4f'; }

    var defs = '<defs>' +
      '<linearGradient id="' + gMain + '" x1="0.15" y1="1" x2="0.82" y2="0">' +
      '<stop offset="0%" stop-color="' + c0 + '"/>' +
      '<stop offset="52%" stop-color="' + cMid + '"/>' +
      '<stop offset="100%" stop-color="' + c1 + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="' + gRim + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity=".72"/>' +
      '<stop offset="42%" stop-color="' + c1 + '" stop-opacity=".28"/>' +
      '<stop offset="100%" stop-color="' + c0 + '" stop-opacity=".18"/>' +
      '</linearGradient>' +
      '<radialGradient id="' + gAura + '" cx="50%" cy="56%" r="50%">' +
      '<stop offset="0%" stop-color="' + (rankIdx >= 5 ? '#ffd23f' : cMid) + '" stop-opacity=".5"/>' +
      '<stop offset="55%" stop-color="' + c0 + '" stop-opacity=".16"/>' +
      '<stop offset="100%" stop-color="' + c0 + '" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="' + gCore + '" cx="50%" cy="72%" r="48%">' +
      '<stop offset="0%" stop-color="#fff9cc" stop-opacity=".86"/>' +
      '<stop offset="65%" stop-color="#ffcf54" stop-opacity=".28"/>' +
      '<stop offset="100%" stop-color="#ff8c2e" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="' + gGloss + '" x1="0" y1="0" x2="0.8" y2="1">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity=".58"/>' +
      '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>' +
      '</linearGradient>' +
      '</defs>';

    // Soft ambient radial aura behind Spark
    var aura = '<circle class="spk-aura" cx="26" cy="29" r="' + (rankIdx >= 5 ? 24 : 21) + '" fill="url(#' + gAura + ')"/>';
    if (rankIdx >= 5) {
      aura += '<circle class="spk-aura" cx="26" cy="28" r="22" fill="none" stroke="#ffd23f" stroke-width="1" stroke-dasharray="2.5 4.5" opacity=".7"/>';
    }

    // Back cape outfit
    var cape = outfit === 'cape'
      ? '<path d="M13 28c-6.2 6.4-7.2 14.2-4.8 19.2L26 42.8l17.8 4.4c2.4-5 1.4-12.8-4.8-19.2z" fill="#e11d48" opacity=".9"/>'
      : '';

    // Sculptural 3-lobe flame silhouette (inspired by flagship Spark app icon)
    var bodyPath = '<path d="M26.2 3.8c1.1 5.6 5.1 9.5 6.8 13.7.7-2.2 1.9-3.9 3.6-5.2-.1 4.1 2.2 6.8 3.6 10.6 1.5 4.1 1.3 8.9-.6 13-2.5 5.4-7.7 8.9-13.6 8.9-5.9 0-11.2-3.4-13.7-8.7-2-4.2-2.2-9.4-.4-13.8 1.2-3 3.2-5.5 5.4-7.6-.2 2.4.7 4.2 2.3 5.2-.7-5.8 1.9-12.3 6.6-16.1z" fill="url(#' + gMain + ')" stroke="url(#' + gRim + ')" stroke-width="1.2" stroke-linejoin="round"/>';

    // Luminous inner teardrop core
    var core = '<path d="M26 20.5c2.2 3.4 8.2 6.6 8.2 13.2a8.2 8.2 0 0 1-16.4 0c0-3.8 2-6.6 4.4-8.8.4 1.8 1.3 2.7 2.4 3.1-.5-2.7.1-5.4 1.4-7.5z" fill="url(#' + gCore + ')" opacity="' + (rankIdx >= 1 ? '.72' : '.52') + '"/>';

    // Specular glass highlight arc on left shoulder
    var gloss = '<path d="M18.2 21.8c-2.6 3.1-3.8 7-3 10.8.2.9 1.3 1.1 1.7.3-.4-3.2.8-6.8 2.8-9.5.6-.8-.6-2.4-1.5-1.6z" fill="url(#' + gGloss + ')"/>';

    // Outfits on top of face
    var acc = '';
    if (outfit === 'headband') {
      acc = '<path d="M14.2 22.8q11.8-3.4 23.6 0" stroke="#f8fafc" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
            '<path d="M36.8 22.8l6.2-2.2M37 23.8l5.2 3" stroke="#f8fafc" stroke-width="2" stroke-linecap="round"/>';
    } else if (outfit === 'shades') {
      acc = '<rect x="14.5" y="24.2" width="10.5" height="6.2" rx="2.4" fill="#0f1116" stroke="rgba(255,255,255,.35)" stroke-width=".7"/>' +
            '<rect x="27" y="24.2" width="10.5" height="6.2" rx="2.4" fill="#0f1116" stroke="rgba(255,255,255,.35)" stroke-width=".7"/>' +
            '<line x1="25" y1="26.8" x2="27" y2="26.8" stroke="#0f1116" stroke-width="2.1"/>' +
            '<line x1="16.5" y1="26.1" x2="20" y2="26.1" stroke="#fff" stroke-width="1.1" opacity=".6" stroke-linecap="round"/>' +
            '<line x1="29" y1="26.1" x2="32.5" y2="26.1" stroke="#fff" stroke-width="1.1" opacity=".6" stroke-linecap="round"/>';
    } else if (outfit === 'crown') {
      acc = '<path d="M17.2 14.5l1.9-6.6 6.9 3.9 6.9-3.9 1.9 6.6z" fill="#ffd23f" stroke="#241605" stroke-width="1.1" stroke-linejoin="round"/>' +
            '<circle cx="26" cy="11.6" r="1.2" fill="#ff5e3a"/>';
    }

    // Soft blush cheeks for warmth & charm
    var cheeks = (mood === 'proud' || mood === 'done' || mood === 'happy' || mood === 'streak')
      ? '<ellipse cx="17" cy="32.6" rx="2.4" ry="1.3" fill="#ff3b30" opacity=".28"/><ellipse cx="35" cy="32.6" rx="2.4" ry="1.3" fill="#ff3b30" opacity=".28"/>'
      : '';

    // Eyes by mood (blink wrapper only on open eyes)
    var eyes = '';
    var wrapBlink = false;
    if (outfit !== 'shades') {
      if (mood === 'done') {
        eyes = '<path d="M18 28.4q3-3.5 6 0M28 28.4q3-3.5 6 0" stroke="#141210" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      } else if (mood === 'proud') {
        eyes = '<path d="' + starPath(21, 28, 4.1, 1.8) + '" fill="#141210"/>' +
               '<path d="' + starPath(31, 28, 4.1, 1.8) + '" fill="#141210"/>' +
               '<circle cx="21" cy="28" r="0.95" fill="#fff7b8"/>' +
               '<circle cx="31" cy="28" r="0.95" fill="#fff7b8"/>';
      } else if (mood === 'fire') {
        wrapBlink = true;
        eyes = '<circle cx="21" cy="28.3" r="2.7" fill="#141210"/><circle cx="31" cy="28.3" r="2.7" fill="#141210"/>' +
               '<circle cx="22" cy="27.2" r="1.05" fill="#fff"/><circle cx="32" cy="27.2" r="1.05" fill="#fff"/>' +
               '<path d="M17 23.4l6.2 2.1M35 23.4l-6.2 2.1" stroke="#141210" stroke-width="2.1" stroke-linecap="round"/>';
      } else if (mood === 'danger') {
        wrapBlink = true;
        eyes = '<circle cx="21" cy="28.8" r="2.8" fill="#141210"/><circle cx="31" cy="28.8" r="2.8" fill="#141210"/>' +
               '<circle cx="22" cy="27.5" r="1.1" fill="#fff"/><circle cx="32" cy="27.5" r="1.1" fill="#fff"/>' +
               '<path d="M17.5 24.6l5-2M34.5 24.6l-5-2" stroke="#141210" stroke-width="1.9" stroke-linecap="round"/>';
      } else if (mood === 'comeback') {
        wrapBlink = true;
        eyes = '<circle cx="21" cy="28.3" r="2.4" fill="#141210"/><circle cx="31" cy="28.3" r="2.4" fill="#141210"/>' +
               '<circle cx="21.9" cy="27.3" r="0.9" fill="#fff"/><circle cx="31.9" cy="27.3" r="0.9" fill="#fff"/>' +
               '<path d="M18 24.2l5 1.5M34 24.2l-5 1.5" stroke="#141210" stroke-width="1.8" stroke-linecap="round"/>';
      } else {
        wrapBlink = true;
        eyes = '<circle cx="21" cy="28.2" r="2.65" fill="#141210"/><circle cx="31" cy="28.2" r="2.65" fill="#141210"/>' +
               '<circle cx="22" cy="27.1" r="1.05" fill="#fff"/><circle cx="32" cy="27.1" r="1.05" fill="#fff"/>' +
               '<circle cx="20" cy="29.3" r="0.45" fill="#fff" opacity=".6"/><circle cx="30" cy="29.3" r="0.45" fill="#fff" opacity=".6"/>';
      }
      if (wrapBlink) eyes = '<g class="spk-eyes">' + eyes + '</g>';
    }

    // Mouth by mood
    var mouth = '';
    if (mood === 'proud' || mood === 'fire') {
      mouth = '<path d="M20.2 33.8q5.8 6.4 11.6 0z" fill="#141210" stroke="#141210" stroke-width="1.1" stroke-linejoin="round"/>' +
              '<path d="M22.8 35.8q3.2 2.4 6.4 0" stroke="#ff7a6b" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
    } else if (mood === 'done' || mood === 'streak') {
      mouth = '<path d="M21.2 34.4q4.8 4.8 9.6 0" stroke="#141210" stroke-width="2.3" fill="none" stroke-linecap="round"/>';
    } else if (mood === 'danger') {
      mouth = '<path d="M22.5 37q3.5-3 7 0" stroke="#141210" stroke-width="2.1" fill="none" stroke-linecap="round"/>';
    } else if (mood === 'comeback') {
      mouth = '<path d="M22 35.8q4-1.3 8 0" stroke="#141210" stroke-width="2.1" fill="none" stroke-linecap="round"/>';
    } else {
      mouth = '<path d="M22 34.3q4 3.4 8 0" stroke="#141210" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    }

    // Subtle mini lightning emblem badge on lower flame torso (links mascot to flagship app icon)
    var bolt = (mood !== 'danger' && outfit !== 'cape')
      ? '<path d="M26.8 38.6l-2.3 3.1h1.7l-.5 2.4 2.5-3.2h-1.8z" fill="#fff8c4" opacity=".68"/>'
      : '';

    // Mood & rank overlays (sweat drop, sparkles, floating embers)
    var fx = '';
    if (mood === 'danger') {
      fx += '<path class="spk-sweat" d="M40.5 16.5c2 3.2 3 4.8 3 6.2a3 3 0 0 1-6 0c0-1.4 1-3 3-6.2z" fill="#7cc8f0"/>';
    }
    if (mood === 'proud' || rankIdx >= 3) {
      fx += '<path class="spk-spark" d="' + starPath(9.5, 14, 3.3, 1.1) + '" fill="#ffe066"/>' +
            '<path class="spk-spark" style="animation-delay:.6s" d="' + starPath(42.5, 12.5, 2.8, 0.9) + '" fill="#d8ff42"/>';
    }
    if (mood === 'fire' || rankIdx >= 4) {
      fx += '<circle class="spk-spark" style="animation-delay:.3s" cx="8.5" cy="30" r="1.9" fill="#ff7a3d"/>' +
            '<circle class="spk-spark" style="animation-delay:.9s" cx="43.5" cy="28.5" r="2.1" fill="#ffe066"/>';
    }

    var sz = opts.size ? ' width="' + opts.size + '" height="' + opts.size + '"' : '';
    return '<svg class="mascot-svg" viewBox="0 0 52 52"' + sz + ' aria-hidden="true">' +
      defs + aura + '<g class="spk-body">' + cape + bodyPath + core + gloss + cheeks + eyes + acc + mouth + bolt + '</g>' + fx + '</svg>';
  }

  /* ---------- Mood badges ---------- */
  var BADGES = {
    danger: { en: 'Streak at risk', fr: 'Série en danger' },
    proud: { en: 'Perfect ✨', fr: 'Parfait ✨' },
    fire: { en: 'On fire 🔥', fr: 'En feu 🔥' },
    done: { en: 'Done ✓', fr: 'Validé ✓' },
    streak: { en: 'Streak 🔥', fr: 'Série 🔥' },
    comeback: { en: 'Comeback 💪', fr: 'Reprise 💪' },
    ready: { en: 'Ready', fr: 'Prêt' }
  };

  function badgeOf(mood, lang) {
    var b = BADGES[mood] || BADGES.ready;
    return pick(lang, b.en, b.fr);
  }

  /* ---------- Fallback Coach Lines ---------- */
  var FALLBACK_LINES = {
    friendly: {
      ready: [{ en: 'Ready to crush today, {name}? Even 15 minutes counts!', fr: 'Prêt à tout donner aujourd\'hui, {name} ? Même 15 minutes comptent !' }],
      done: [{ en: 'You showed up today! I\'m proud of you, {name}.', fr: 'Vous avez répondu présent aujourd\'hui ! Bravo pour votre régularité, {name}.' }],
      streak: [{ en: '{streak} days in a row! Keep that fire alive!', fr: '{streak} jours d\'affilée ! Gardez cette flamme allumée !' }],
      comeback: [{ en: 'Missed a day? No stress — today is a fresh start.', fr: 'Un jour manqué ? Pas de stress — aujourd\'hui est un nouveau départ.' }]
    },
    strict: {
      ready: [{ en: 'No excuses, {name}. Hit Start now.', fr: 'Aucune excuse, {name}. Lancez le chrono.' }],
      done: [{ en: 'Solid work, soldier. Hydrate and recover.', fr: 'Excellent travail, {name}. Hydratez-vous et récupérez.' }],
      streak: [{ en: '{streak}-day streak. Do NOT break the chain.', fr: 'Série de {streak} jours. Ne brise PAS la chaîne.' }],
      comeback: [{ en: 'You rested enough. Time to get back to work.', fr: 'Le repos est terminé. Place à l\'action.' }]
    },
    funny: {
      ready: [{ en: 'Your future six-pack is waiting for you to tap Start.', fr: 'Votre prochaine progression n\'attend que votre clic sur Start.' }],
      done: [{ en: 'Boom! You officially earned your couch time today.', fr: 'Bravo ! Vous avez officiellement mérité votre repos aujourd\'hui.' }],
      streak: [{ en: '{streak} days straight! Are you even human?! 🔥', fr: '{streak} jours d\'affilée ! Une discipline exemplaire 🔥' }],
      comeback: [{ en: 'I missed you! Let\'s pretend yesterday was a strategic rest.', fr: 'Ravi de vous retrouver ! Disons qu\'hier était un repos stratégique.' }]
    }
  };

  /* ---------- Contextual Daily Brain ---------- */
  function state(ctx) {
    ctx = ctx || {};
    var lang = ctx.lang === 'fr' ? 'fr' : 'en';
    var style = ctx.style === 'strict' || ctx.style === 'funny' ? ctx.style : 'friendly';
    var name = ctx.name || (lang === 'fr' ? 'Champion' : 'Champ');
    var st = ctx.streak || 0;
    var q = ctx.quests || {};
    var wat = ctx.water || 0;
    var wg = ctx.waterGoal || 8;
    var hour = typeof ctx.hour === 'number' ? ctx.hour : new Date().getHours();
    var vars = { name: name, streak: st, hour: hour, left: Math.max(0, wg - wat), plan: ctx.plannedName || '', goal: ctx.goalWeight || '' };

    function out(mood, en, fr, cta) {
      return { mood: mood, badge: badgeOf(mood, lang), text: fill(pick(lang, en, fr), vars), cta: cta || null };
    }

    // 1. Evening streak danger rescue
    if (st >= 1 && !ctx.todayDone && hour >= 18) {
      var cta = ctx.hasWarmup
        ? { action: 'quickWarmup', label: pick(lang, '🔥 3-min rescue', '🔥 Sauver en 3 min') }
        : null;
      if (style === 'strict') {
        return out('danger',
          'It\'s {hour}:00. Your {streak}-day streak dies at midnight. Move NOW!',
          'Il est {hour}h. Votre série de {streak} jours expire à minuit. C\'est le moment d\'agir.',
          cta);
      }
      if (style === 'funny') {
        return out('danger',
          'It\'s {hour}:00 and I\'m sweating for your {streak}-day streak 😅 Save us in 3 min!',
          'Il est {hour}h et votre série de {streak} jours est en jeu 😅 Sauvez-la en 3 min !',
          cta);
      }
      return out('danger',
        'It\'s {hour}:00… your {streak}-day streak is at risk! A quick 3-min warm-up saves it.',
        'Il est {hour}h… votre série de {streak} jours est en danger. Un échauffement de 3 min la préserve.',
        cta);
    }

    // 2. All 3 daily quests complete -> proud
    if (q.workout && q.water && q.track) {
      if (style === 'strict') return out('proud', '3/3 quests cleared. Elite discipline, {name}.', '3/3 quêtes validées. Discipline d\'élite, {name}.');
      if (style === 'funny') return out('proud', '3/3 quests?! Wait, did I just train a superhero? ✨', '3/3 quêtes ?! J\'entraîne un super-héros ou quoi ? ✨');
      return out('proud', 'Perfect day, {name}! All 3 quests done — I\'m shining right now ✨', 'Journée parfaite, {name} ! Les 3 quêtes sont bouclées — je brille là ✨');
    }

    // 3. Hydration almost complete
    if (wat >= Math.max(1, wg - 3) && wat < wg && !q.water) {
      var moodW = ctx.todayDone ? 'done' : (st >= 2 ? 'streak' : 'ready');
      var bonus = (q.workout && q.track) ? ' (+80 XP)' : ' (+30 XP)';
      if (style === 'strict') return out(moodW, '{left} more glass(es) of water to lock your quest' + bonus + '.', 'Encore {left} verre(s) d\'eau pour valider votre quête' + bonus + '.');
      if (style === 'funny') return out(moodW, 'Only {left} glass(es) left — don\'t leave me thirsty' + bonus + ' 💧', 'Plus que {left} verre(s) — me laisse pas sécher' + bonus + ' 💧');
      return out(moodW, 'Only {left} glass(es) of water left to finish your hydration quest' + bonus + '!', 'Plus que {left} verre(s) d\'eau pour compléter votre quête hydratation' + bonus + ' !');
    }

    // 4. Only tracking quest left
    if (q.workout && q.water && !q.track) {
      if (style === 'strict') return out('done', 'Log your weight or measurements. Claim your +80 XP bonus.', 'Notez votre poids ou vos mensurations pour obtenir votre bonus +80 XP.');
      if (style === 'funny') return out('done', 'Just step on the scale (or grab a tape) and boom: +80 XP bonus!', 'Juste une pesée ou une mensuration et boum : bonus +80 XP !');
      return out('done', 'One quest left for the 3/3 bonus: log your weight or measurements (+80 XP)!', 'Plus qu\'une quête pour le bonus 3/3 : notez votre poids ou vos mensurations (+80 XP) !');
    }

    // 4.5 Recovery-aware coaching when muscles are fatigued
    if (!ctx.todayDone && ctx.fatiguedMuscles && ctx.fatiguedMuscles.length) {
      vars.muscles = ctx.fatiguedMuscles.slice(0, 2).join(lang === 'fr' ? ' et ' : ' & ');
      vars.trigger = ctx.recentTrigger ? (lang === 'fr' ? ' après ' + ctx.recentTrigger : ' after ' + ctx.recentTrigger) : '';
      var recCta = ctx.hasStretch
        ? { action: 'quickStretch', label: pick(lang, '3-min recovery stretch', 'Étirements récup 3 min') }
        : null;
      if (style === 'strict') {
        return out('done',
          '{muscles} recovering{trigger}. Train fresh muscles or run active recovery.',
          '{muscles} en récup{trigger}. Travaille un groupe frais ou récup active.',
          recCta);
      }
      if (style === 'funny') {
        return out('done',
          'Your {muscles} are still recovering{trigger}! I adapted your pick to spare them.',
          'Vos {muscles} récupèrent encore{trigger}. J\'ai adapté votre séance pour les préserver.',
          recCta);
      }
      return out('done',
        'Your {muscles} are fatigued{trigger}. Focus on fresh muscles or stretch 3 min to recover faster.',
        '{muscles} en récupération{trigger}. Mieux vaut cibler d\'autres muscles ou t\'étirer 3 min.',
        recCta);
    }

    // 5. Planned workout today
    if (!ctx.todayDone && ctx.plannedName) {
      if (style === 'strict') return out('ready', '{plan} is on the schedule today. Execute.', '{plan} est au planning aujourd\'hui. Exécute.');
      if (style === 'funny') return out('ready', 'Plot twist: {plan} is on today\'s menu! Ready to sweat?', 'Aujourd\'hui au menu : {plan} ! Prêt à transpirer ?');
      return out('ready', '{plan} is planned today, {name} — ready to beat your record?', '{plan} est au planning aujourd\'hui, {name} — prêt à battre votre record ?');
    }

    // 6. Planned rest day
    if (!ctx.todayDone && ctx.isRestDay) {
      if (style === 'strict') return out('done', 'Rest day ordered. Hydrate and stretch 3 min to recover right.', 'Repos planifié. Hydratez-vous et faites 3 min d\'étirements.');
      if (style === 'funny') return out('done', 'Official rest day! Hydrate, stretch 3 min, enjoy the guilt-free chill.', 'Jour de repos officiel ! Eau, 3 min d\'étirements, et zéro culpabilité.');
      return out('done', 'Rest day today — drink your water and enjoy a light 3-min stretch 🧘', 'Jour de repos aujourd\'hui — hydratez-vous bien et faites 3 min d\'étirements 🧘');
    }

    // 7. Close to weight goal (<= 3 kg remaining)
    if (!ctx.todayDone && ctx.goalWeight && ctx.weight > ctx.goalWeight && (ctx.weight - ctx.goalWeight) <= 3) {
      vars.diff = (ctx.weight - ctx.goalWeight).toFixed(1);
      if (style === 'strict') return out('fire', '{diff} kg from {goal} kg. Finish the job.', '{diff} kg avant {goal} kg. Finis le travail.');
      if (style === 'funny') return out('fire', 'Only {diff} kg until {goal} kg! I can almost smell victory 🔥', 'Plus que {diff} kg avant {goal} kg ! La victoire est juste là 🔥');
      return out('fire', 'Only {diff} kg to your {goal} kg goal — you\'re so close, {name}!', 'Encore {diff} kg avant votre objectif de {goal} kg — vous y êtes presque, {name} !');
    }

    // 8. On fire: today done with 3+ day streak
    if (ctx.todayDone && st >= 3) {
      if (style === 'strict') return out('fire', '{streak}-day streak locked in. Unstoppable discipline.', 'Série de {streak} jours verrouillée. Discipline inarrêtable.');
      if (style === 'funny') return out('fire', '{streak} days in a row! I\'m literally overheating over here 🔥', '{streak} jours d\'affilée ! Je suis littéralement en surchauffe 🔥');
      return out('fire', 'Workout done & {streak}-day streak! You\'re on fire, {name} 🔥', 'Séance terminée et série de {streak} jours ! Excellente dynamique, {name} 🔥');
    }

    // 9. Fallback rotating pool
    var mood = ctx.todayDone ? 'done' : st >= 2 ? 'streak' : ((ctx.totalWorkouts || 0) > 0 && st === 0 ? 'comeback' : 'ready');
    var src = (typeof window !== 'undefined' && window.COACH_LINES && window.COACH_LINES[style]) ? window.COACH_LINES : FALLBACK_LINES;
    var pool = (src[style] && src[style][mood]) || (FALLBACK_LINES[style] && FALLBACK_LINES[style][mood]) || FALLBACK_LINES.friendly.ready;
    var seed = Math.floor(Date.now() / 86400000) + (ctx.totalWorkouts || 0);
    var raw = pool[seed % pool.length];
    return out(mood, raw.en, raw.fr);
  }

  /* ---------- Interactive Tap-to-React (Poke) ---------- */
  var POKES = {
    friendly: [
      { en: 'Hey! Ready to crush one set together? 😊', fr: 'Hé ! Prêt à écraser une série ensemble ? 😊' },
      { en: 'Every tap fuels my flame! Let\'s go, {name}.', fr: 'Chaque appui rallume ma flamme ! On y va, {name}.' },
      { en: 'Drink a sip of water right now, deal? 💧', fr: 'Buvez une gorgée d\'eau dès maintenant, marché conclu ? 💧' },
      { en: 'You\'re stronger than yesterday. I see the progress!', fr: 'Vous êtes plus fort qu\'hier. Vos progrès parlent d\'eux-mêmes !' },
      { en: 'Small habits, massive results. I\'ve got your back!', fr: 'De petites habitudes créent de grands résultats. Je suis à vos côtés !' },
      { en: 'Need a boost? Just 3 minutes of warm-up gets you rolling.', fr: 'Besoin d\'un boost ? 3 min d\'échauffement et c\'est lancé.' },
      { en: 'High five! ✋ Let\'s make today count.', fr: 'Tape là ! ✋ Faisons compter cette journée.' },
      { en: 'Consistency is your superpower, {name}.', fr: 'La régularité est votre meilleur atout, {name}.' }
    ],
    strict: [
      { en: 'Stop poking me. Start a set! 🫡', fr: 'Assez cliqué — passons à une série ! 🫡' },
      { en: 'That finger moves fast — now make your legs move faster.', fr: 'Votre doigt est rapide — passons maintenant à l\'action.' },
      { en: 'Zero shortcuts. One rep at a time.', fr: 'Zéro raccourci. Une rep après l\'autre.' },
      { en: 'Hydrate. Train. Recover. Repeat.', fr: 'Hydratez. Entraînez. Récupérez. Répétez.' },
      { en: 'Comfort zone? Never heard of it.', fr: 'Zone de confort ? Connais pas.' },
      { en: 'Eyes on the goal, {name}. Less tapping, more lifting.', fr: 'Les yeux sur l\'objectif, {name}. Moins d\'appuis, plus de reps.' },
      { en: 'No whining, just results.', fr: 'Zéro plainte, que des résultats.' },
      { en: 'If it burns, it\'s working. Push!', fr: 'Si ça brûle, c\'est que ça marche. Poussez !' }
    ],
    funny: [
      { en: 'Hey, that tickles! Watch the flame 😂', fr: 'Hé, ça chatouille ! Attention à la flamme 😂' },
      { en: 'Boop! +0 kcal burned… nice try though!', fr: 'Bip ! 0 kcal brûlée… bien essayé quand même !' },
      { en: 'Careful, poke too much and I\'ll add 20 burpees 👀', fr: 'Attention, encore un clic et j\'ajoute 20 burpees 👀' },
      { en: 'Yes yes, I\'m adorable AND deadly serious about leg day.', fr: 'Oui oui, je suis mignon ET très sérieux sur le leg day.' },
      { en: 'My doctor said I need more squats, not pokes.', fr: 'Mon docteur m\'a prescrit plus de squats, pas des clics.' },
      { en: 'Loading motivation… 99%… tap Start to finish!', fr: 'Chargement motivation… 99 %… appuie sur Démarrer !' },
      { en: 'Warning: sparkling abs under construction ✨', fr: 'Attention : abdos étincelants en construction ✨' },
      { en: 'Do I look like a button? Okay fine, do 5 push-ups.', fr: 'J\'ai une tête de bouton ? Bon ok, fais 5 pompes.' }
    ]
  };

  var OUTFIT_QUIPS = {
    headband: { en: 'Love the headband! Full dojo mode today 🥋', fr: 'Ce bandeau est incroyable ! Mode guerrier activé 🥋' },
    shades: { en: 'Too bright for excuses with these shades 😎', fr: 'Trop classe pour les excuses avec ces lunettes 😎' },
    cape: { en: 'Cape on. Zero gravity today, hero! 🦸', fr: 'Cape mise. Prêt à décoller, héros ! 🦸' },
    crown: { en: 'A crown? Well, champions do train daily 👑', fr: 'Une couronne ? Normal, les rois s\'entraînent chaque jour 👑' }
  };

  function poke(ctx) {
    ctx = ctx || {};
    var lang = ctx.lang === 'fr' ? 'fr' : 'en';
    var style = ctx.style === 'strict' || ctx.style === 'funny' ? ctx.style : 'friendly';
    var name = ctx.name || (lang === 'fr' ? 'Champion' : 'Champ');
    var pool = POKES[style].slice();
    if (ctx.outfit && OUTFIT_QUIPS[ctx.outfit]) pool.push(OUTFIT_QUIPS[ctx.outfit]);
    if ((ctx.rankIdx || 0) >= 3) {
      pool.push({ en: 'Look at that aura… you\'re evolving with me! ⚡', fr: 'Quelle aura… vous progressez à chaque séance ! ⚡' });
    }
    var idx = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && idx === lastPokeIdx) idx = (idx + 1) % pool.length;
    lastPokeIdx = idx;
    var item = pool[idx];
    var hour = typeof ctx.hour === 'number' ? ctx.hour : new Date().getHours();
    var inDanger = (ctx.streak || 0) >= 1 && !ctx.todayDone && hour >= 18;
    var mood = inDanger ? 'danger' : (idx % 2 === 0 ? 'fire' : 'proud');
    return { mood: mood, text: fill(pick(lang, item.en, item.fr), { name: name }) };
  }

  /* ---------- Post-workout intro & feeling reactions ---------- */
  function finishIntro(ctx) {
    ctx = ctx || {};
    var lang = ctx.lang === 'fr' ? 'fr' : 'en';
    var name = ctx.name || (lang === 'fr' ? 'Champion' : 'Champ');
    if (ctx.newPR) {
      return {
        mood: 'proud',
        text: pick(lang, 'NEW PERSONAL RECORD! You crushed it, ' + name + '! How did it feel?', 'NOUVEAU RECORD PERSONNEL ! Félicitations ' + name + ' ! Comment vous êtes-vous senti ?')
      };
    }
    if ((ctx.streak || 0) >= 2) {
      return {
        mood: 'fire',
        text: pick(lang, ctx.streak + ' days strong! Tell me how that felt below.', ctx.streak + ' jours de suite ! Dis-moi comment c\'était juste en dessous.')
      };
    }
    return {
      mood: 'done',
      text: pick(lang, 'Mission complete, ' + name + '! How did that session feel?', 'Mission accomplie, ' + name + ' ! Comment c\'était cette séance ?')
    };
  }

  var FEEL_REPLIES = {
    friendly: [
      { mood: 'comeback', en: 'Brutal session survived! Stretch, drink water, and be proud.', fr: 'Séance intense maîtrisée ! Étirez-vous, hydratez-vous et soyez fier de votre effort.' },
      { mood: 'done', en: 'Hard work builds real change. Great grit today!', fr: 'C\'est dans le dur qu\'on progresse vraiment. Bravo pour le mental !' },
      { mood: 'done', en: 'Right in the sweet spot! Keep this rhythm going.', fr: 'Parfaitement dosé ! Continuez sur ce rythme.' },
      { mood: 'streak', en: 'Too easy? You\'re leveling up — bump the reps or weight next time!', fr: 'Trop facile ? Vous montez en niveau — augmentez les répétitions ou la charge la prochaine fois !' },
      { mood: 'fire', en: 'On fire! Pure energy — let\'s ride that wave tomorrow too 🔥', fr: 'En feu ! Énergie pure — garde cet élan pour demain 🔥' }
    ],
    strict: [
      { mood: 'done', en: 'Tough? Good. Weakness leaving the body. Recover now.', fr: 'Dur ? Tant mieux. C\'est comme ça qu\'on devient solide. Récupère.' },
      { mood: 'done', en: 'Solid grit. Now hit your water and sleep.', fr: 'Bon mental. Maintenant : eau et sommeil.' },
      { mood: 'streak', en: 'Clean execution. Next session, go 5% sharper.', fr: 'Exécution propre. La prochaine, monte encore d\'un cran.' },
      { mood: 'fire', en: 'Easy means too light. Add weight or shorten rest next time!', fr: 'Facile veut dire trop léger. Augmentez la charge ou réduisez le repos !' },
      { mood: 'proud', en: 'Now THAT is champion energy. Respect.', fr: 'ÇA, c\'est de l\'énergie de champion. Respect.' }
    ],
    funny: [
      { mood: 'comeback', en: 'Oof, call an ambulance… for the calories you just torched! 😅', fr: 'Chapeau bas pour les calories que vous venez de brûler ! 😅' },
      { mood: 'done', en: 'Sweat level: tropical storm. Totally worth it!', fr: 'Niveau de sueur : tempête tropicale. Ça valait le coup !' },
      { mood: 'done', en: 'Chef\'s kiss workout! Your muscles approve.', fr: 'Séance parfaitement exécutée ! Vos muscles vous remercient.' },
      { mood: 'streak', en: 'Whoa, Hercules! Ready to level up the weights next time?', fr: 'Oh là Hercule ! On monte les poids la prochaine fois ?' },
      { mood: 'fire', en: 'My circuits are melting! You were unstoppable 🔥', fr: 'Performance remarquable ! Vous étiez inarrêtable 🔥' }
    ]
  };

  function feelReply(feelIdx, ctx) {
    ctx = ctx || {};
    var lang = ctx.lang === 'fr' ? 'fr' : 'en';
    var style = ctx.style === 'strict' || ctx.style === 'funny' ? ctx.style : 'friendly';
    var arr = FEEL_REPLIES[style] || FEEL_REPLIES.friendly;
    var r = arr[Math.max(0, Math.min(arr.length - 1, feelIdx || 0))];
    return { mood: r.mood, text: pick(lang, r.en, r.fr) };
  }

  /* ---------- Smart Notification Copy ---------- */
  function reminderText(ctx) {
    ctx = ctx || {};
    var lang = ctx.lang === 'fr' ? 'fr' : 'en';
    var style = ctx.style === 'strict' || ctx.style === 'funny' ? ctx.style : 'friendly';
    var st = ctx.streak || 0;
    var plan = ctx.plannedName || '';
    if (st >= 1) {
      if (style === 'strict') return pick(lang, 'Protect your ' + st + '-day streak. Start now.', 'Protégez votre série de ' + st + ' jours. Démarrez maintenant.');
      if (style === 'funny') return pick(lang, 'Don\'t let your ' + st + '-day streak cry! 3 min saves it 😅', 'Ne laissez pas votre série de ' + st + ' jours s\'interrompre — 3 min suffisent 😅');
      return pick(lang, 'Your ' + st + '-day streak is waiting — even 3 min keeps it alive 🔥', 'Votre série de ' + st + ' jours vous attend — même 3 min la maintiennent en vie 🔥');
    }
    if (plan) {
      return pick(lang, plan + ' is waiting for you today 🔥', plan + ' t\'attend aujourd\'hui 🔥');
    }
    return pick(lang, 'Time to train! Spark is waiting 🔥', 'C\'est l\'heure de votre séance. Spark vous attend 🔥');
  }

  window.SPARK = {
    svg: svg,
    state: state,
    poke: poke,
    finishIntro: finishIntro,
    feelReply: feelReply,
    reminderText: reminderText,
    badgeOf: badgeOf
  };
})();

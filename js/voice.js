/* My Health Sport — voice coach & Studio IA / offline TTS router */
(function () {
  'use strict';

  var VOICE = {
    en: {
      ready: 'Get ready. First up: {name}.',
      reps: '{name}. {set}{v} reps.',
      time: '{name}. {set}{v} seconds. Go!',
      setOf: 'Set {s} of {n}. ',
      half: 'Halfway there. Keep pushing!',
      ten: 'Ten seconds left.',
      rest: 'Rest, {secs} seconds. Next up: {name}.',
      done: 'Workout complete. Amazing job, {user}!',
      test: 'Hi {user}! I am your coach. Let\'s get fit this year.'
    },
    fr: {
      ready: 'Préparez-vous. On commence par : {name}.',
      reps: '{name}. {set}{v} répétitions.',
      time: '{name}. {set}{v} secondes. C\'est parti !',
      setOf: 'Série {s} sur {n}. ',
      half: 'À mi-chemin. Continuez !',
      ten: 'Plus que dix secondes.',
      rest: 'Repos, {secs} secondes. Ensuite : {name}.',
      done: 'Séance terminée. Bravo {user}, excellent travail !',
      test: 'Bonjour {user} ! Je suis votre coach. Ensemble, passons au niveau supérieur.'
    }
  };

  var cfg = {
    getState: function () { return { profile: {}, settings: {} }; },
    getLang: function () { return 'en'; },
    isPro: function () { return false; },
    getExercises: function () { return {}; },
    nextWorkIndex: function () { return -1; },
    syncCloud: function () {},
    toast: function () {},
    L: function (en) { return en; },
    onVoicesChanged: null
  };

  var voicesCache = [];
  var speechSeq = 0;
  var boundVoices = false;

  function hasSpeechSynth() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis;
  }

  function loadVoices() {
    try {
      voicesCache = hasSpeechSynth() ? (window.speechSynthesis.getVoices() || []) : [];
    } catch (e) {
      voicesCache = [];
    }
    return voicesCache;
  }

  function init(options) {
    if (options && typeof options === 'object') {
      Object.assign(cfg, options);
    }
    if (hasSpeechSynth()) {
      loadVoices();
      if (!boundVoices) {
        boundVoices = true;
        window.speechSynthesis.onvoiceschanged = function () {
          loadVoices();
          if (typeof cfg.onVoicesChanged === 'function') cfg.onVoicesChanged();
        };
      }
    }
    return api;
  }

  function voicesFor(lang) {
    var pre = lang === 'fr' ? 'fr' : 'en';
    return voicesCache.filter(function (v) {
      return v && v.lang && v.lang.replace('_', '-').toLowerCase().indexOf(pre) === 0;
    });
  }

  function voiceScore(v, lang) {
    var n = (v && v.name) || '';
    var sc = 0;
    if (/natural|neural|online/i.test(n)) sc += 10;
    if (/premium|enhanced|améliorée|siri/i.test(n)) sc += 8;
    if (/google/i.test(n)) sc += 6;
    if (/amélie|amelie|thomas|audrey|denise|henri|samantha|daniel|karen|serena|aaron|nicky|jenny|guy|aria/i.test(n)) sc += 3;
    if (v && !v.localService) sc += 2;
    if (/espeak|compact|robot|novelty|bad news|bahh|bells|boing|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|fred|junior|kathy|ralph/i.test(n)) sc -= 20;
    var vl = ((v && v.lang) || '').replace('_', '-').toLowerCase();
    if (lang === 'fr' && vl === 'fr-fr') sc += 2;
    if (lang === 'en' && (vl === 'en-us' || vl === 'en-gb')) sc += 2;
    return sc;
  }

  function pickVoice(lang) {
    var list = voicesFor(lang);
    if (!list.length) return null;
    var st = cfg.getState() || {};
    var chosenName = st.settings && st.settings.voiceName;
    if (chosenName) {
      var chosen = list.find(function (v) { return v.name === chosenName; });
      if (chosen) return chosen;
    }
    return list.slice().sort(function (a, b) { return voiceScore(b, lang) - voiceScore(a, lang); })[0];
  }

  function cancelSpeech() {
    speechSeq++;
    try {
      if (window.SPARK_AI && typeof window.SPARK_AI.stopAudio === 'function') window.SPARK_AI.stopAudio();
      if (window.NATIVE && typeof window.NATIVE.stopSpeak === 'function' && window.NATIVE.stopSpeak()) return;
      if (hasSpeechSynth()) window.speechSynthesis.cancel();
    } catch (e) { /* ignore */ }
  }

  function speakDevice(text, lang) {
    var st = cfg.getState() || {};
    var rate = (st.settings && st.settings.rate) || 1;
    if (window.NATIVE && typeof window.NATIVE.hasTTS === 'function' && window.NATIVE.hasTTS()) {
      window.NATIVE.speak(
        text,
        lang,
        rate,
        function () { if (window.MUSIC) window.MUSIC.duck(true); },
        function () { if (window.MUSIC) window.MUSIC.duck(false); }
      );
      return;
    }
    if (!hasSpeechSynth() || typeof SpeechSynthesisUtterance === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'fr' ? 'fr-FR' : 'en-US';
      var v = pickVoice(lang);
      if (v) { u.voice = v; u.lang = v.lang; }
      u.rate = rate;
      u.pitch = 1;
      u.onstart = function () { if (window.MUSIC) window.MUSIC.duck(true); };
      u.onend = u.onerror = function () { if (window.MUSIC) window.MUSIC.duck(false); };
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  function speak(text, lang, force) {
    var st = cfg.getState() || {};
    var settings = st.settings || {};
    if (!settings.voice && !force) return;
    var clean = String(text || '').trim();
    if (!clean) return;
    cancelSpeech();
    var mySeq = speechSeq;
    if (typeof cfg.syncCloud === 'function') cfg.syncCloud();
    var useAI = !!force
      && cfg.isPro()
      && settings.voiceMode !== 'device'
      && window.SPARK_AI
      && typeof window.SPARK_AI.synthesizeAsync === 'function'
      && window.SPARK_AI.isCloudReady()
      && (typeof navigator === 'undefined' || navigator.onLine !== false);
    if (useAI) {
      var style = settings.coachStyle || 'friendly';
      var rate = settings.rate || 1;
      var cached = (typeof window.SPARK_AI.getCached === 'function')
        ? window.SPARK_AI.getCached(clean, lang, style)
        : null;
      if (cached && cached.audio) {
        if (force) cfg.toast(cfg.L('Studio IA voice ⚡', 'Voix Studio IA ⚡'));
        window.SPARK_AI.playAudioBase64(
          cached.audio,
          cached.mimeType,
          rate,
          function () { if (window.MUSIC) window.MUSIC.duck(true); },
          function () { if (window.MUSIC) window.MUSIC.duck(false); }
        );
        return;
      }
      window.SPARK_AI.synthesizeAsync(clean, lang, style)
        .then(function (clip) {
          if (mySeq !== speechSeq) return;
          if (clip && clip.audio) {
            if (force) cfg.toast(cfg.L('Studio IA voice ✨', 'Voix Studio IA ✨'));
            window.SPARK_AI.playAudioBase64(
              clip.audio,
              clip.mimeType,
              rate,
              function () { if (window.MUSIC) window.MUSIC.duck(true); },
              function () { if (window.MUSIC) window.MUSIC.duck(false); }
            );
          } else {
            if (force) {
              var err = (window.SPARK_AI.getLastTtsError && window.SPARK_AI.getLastTtsError()) || '';
              cfg.toast(cfg.L('Instant voice', 'Voix instantanée') + (err ? ' · ' + err.slice(0, 75) : ''));
            }
            speakDevice(clean, lang);
          }
        })
        .catch(function () {
          if (mySeq === speechSeq) {
            if (force) cfg.toast(cfg.L('Instant voice · Offline', 'Voix instantanée · Hors-ligne'));
            speakDevice(clean, lang);
          }
        });
      return;
    }
    if (force && settings.voiceMode !== 'device' && cfg.isPro()) {
      cfg.toast(cfg.L('Device voice (connect Cloud for Studio IA)', 'Voix appareil (connectez-vous pour Studio IA)'));
    }
    speakDevice(clean, lang);
  }

  function formatVoiceLine(key, vars) {
    var lang = cfg.getLang();
    var t = (VOICE[lang] && VOICE[lang][key]) || '';
    var st = cfg.getState() || {};
    var user = (st.profile && st.profile.name) || '';
    var merged = Object.assign({ user: user }, vars || {});
    return t.replace(/\{(\w+)\}/g, function (_, k) { return merged[k] != null ? merged[k] : ''; });
  }

  function prefetchWorkoutSpeech(steps) {
    var st = cfg.getState() || {};
    var settings = st.settings || {};
    if (!cfg.isPro() || settings.voiceMode === 'device' || !settings.voice) return;
    if (!window.SPARK_AI || typeof window.SPARK_AI.prefetchList !== 'function') return;
    if (typeof cfg.syncCloud === 'function') cfg.syncCloud();
    if (!window.SPARK_AI.isCloudReady()) return;
    var lang = cfg.getLang();
    var exMap = cfg.getExercises() || {};
    var lines = [
      formatVoiceLine('half'),
      formatVoiceLine('ten'),
      formatVoiceLine('done')
    ];
    if (Array.isArray(steps) && steps.length) {
      var firstEx = exMap[steps[0].it.ex];
      if (firstEx) lines.push(formatVoiceLine('ready', { name: firstEx.name }));
      for (var i = 0; i < steps.length && lines.length < 18; i++) {
        var step = steps[i];
        if (step.kind === 'work') {
          var ex = exMap[step.it.ex];
          if (!ex) continue;
          var setTxt = step.it.sets > 1 ? VOICE[lang].setOf.replace('{s}', step.set).replace('{n}', step.it.sets) : '';
          lines.push(formatVoiceLine(step.it.type === 'time' ? 'time' : 'reps', { name: ex.name, set: setTxt, v: step.it.value }));
        } else if (step.kind === 'rest') {
          var nIdx = cfg.nextWorkIndex(i);
          var nx = nIdx >= 0 ? steps[nIdx] : null;
          lines.push(formatVoiceLine('rest', { secs: step.dur, name: nx && exMap[nx.it.ex] ? exMap[nx.it.ex].name : '' }));
        }
      }
    }
    window.SPARK_AI.prefetchList(lines, lang, settings.coachStyle || 'friendly');
  }

  function say(key, vars) {
    speak(formatVoiceLine(key, vars), cfg.getLang());
  }

  var api = {
    VOICE: VOICE,
    init: init,
    loadVoices: loadVoices,
    voicesFor: voicesFor,
    voiceScore: voiceScore,
    pickVoice: pickVoice,
    cancelSpeech: cancelSpeech,
    speakDevice: speakDevice,
    speak: speak,
    formatVoiceLine: formatVoiceLine,
    prefetchWorkoutSpeech: prefetchWorkoutSpeech,
    say: say
  };

  window.VOICE_ENGINE = api;
})();

/* My Health Sport — hybrid music engine (local MP3 via IndexedDB, YouTube & Spotify URL parser, Web Audio FFT & wave visualizer) */
(function () {
  'use strict';

  var DB_NAME = 'mhs-music-v1';
  var STORE = 'tracks';
  var AUDIO_EXT_RE = /\.(mp3|m4a|wav|ogg|aac|flac|opus|webm)$/i;
  var BAR_COUNT = 18;
  var REST_H = 0.14;

  var dbPromise = null;
  var dbFailed = false;
  var memTracks = []; // fallback when IndexedDB is unavailable
  var tracks = []; // lightweight metadata: [{ id, name, type, size }]
  var curIdx = -1;
  var currentObjUrl = null;
  var baseVol = 0.8;
  var ducked = false;
  var duckTimer = null;
  var externalWaves = false;
  var changeListeners = [];
  var lastTimeEmit = 0;

  // Persistent audio element (never destroyed on UI re-render)
  var audio = null;
  if (typeof Audio === 'function') {
    audio = new Audio();
    audio.preload = 'auto';
    audio.playsInline = true;
    audio.volume = baseVol;
  }

  // Lazy Web Audio graph
  var mctx = null;
  var srcNode = null;
  var gainNode = null;
  var analyser = null;
  var freqBuf = null;
  var graphTried = false;

  // Visualizer state
  var vizRaf = 0;
  var vizOpts = null;
  var barLevels = new Array(BAR_COUNT).fill(REST_H);

  function uid() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function cleanName(filename) {
    return String(filename || 'Track')
      .replace(/\.[^.]+$/, '')
      .replace(/[_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() || 'Track';
  }

  function openDB() {
    if (dbFailed) return Promise.resolve(null);
    if (dbPromise) return dbPromise;
    if (typeof indexedDB === 'undefined' || !indexedDB) {
      dbFailed = true;
      return Promise.resolve(null);
    }
    dbPromise = new Promise(function (resolve) {
      try {
        var req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains(STORE)) {
            db.createObjectStore(STORE, { keyPath: 'id' });
          }
        };
        req.onsuccess = function () {
          resolve(req.result);
        };
        req.onerror = function () {
          dbFailed = true;
          resolve(null);
        };
        req.onblocked = function () {
          dbFailed = true;
          resolve(null);
        };
      } catch (e) {
        dbFailed = true;
        resolve(null);
      }
    });
    return dbPromise;
  }

  function listTracks() {
    return openDB().then(function (db) {
      if (!db) {
        tracks = memTracks.map(function (t) {
          return { id: t.id, name: t.name, type: t.type, size: t.size };
        });
        return tracks.slice();
      }
      return new Promise(function (resolve) {
        var out = [];
        try {
          var tx = db.transaction(STORE, 'readonly');
          var store = tx.objectStore(STORE);
          var req = store.openCursor();
          req.onsuccess = function (e) {
            var cur = e.target.result;
            if (cur) {
              var v = cur.value;
              out.push({ id: v.id, name: v.name, type: v.type, size: v.size, addedAt: v.addedAt || 0 });
              cur.continue();
            } else {
              out.sort(function (a, b) { return (a.addedAt || 0) - (b.addedAt || 0); });
              tracks = out;
              if (curIdx >= tracks.length) curIdx = tracks.length - 1;
              resolve(tracks.slice());
            }
          };
          req.onerror = function () {
            tracks = [];
            resolve([]);
          };
        } catch (e) {
          tracks = [];
          resolve([]);
        }
      });
    });
  }

  function ready() {
    return listTracks().then(function (list) {
      emit();
      return list;
    });
  }

  function getBlob(id) {
    return openDB().then(function (db) {
      if (!db) {
        var found = memTracks.find(function (t) { return t.id === id; });
        return found ? found.blob : null;
      }
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE, 'readonly');
          var req = tx.objectStore(STORE).get(id);
          req.onsuccess = function () {
            resolve(req.result ? req.result.blob : null);
          };
          req.onerror = function () { resolve(null); };
        } catch (e) {
          resolve(null);
        }
      });
    });
  }

  function addFiles(fileList) {
    var arr = Array.prototype.slice.call(fileList || []).filter(function (f) {
      if (!f) return false;
      return (f.type && f.type.indexOf('audio/') === 0) || AUDIO_EXT_RE.test(f.name || '');
    });
    if (!arr.length) return Promise.resolve(0);

    var now = Date.now();
    var recs = arr.map(function (f, idx) {
      return {
        id: uid(),
        name: cleanName(f.name),
        type: f.type || 'audio/mpeg',
        size: f.size || 0,
        blob: f,
        addedAt: now + idx
      };
    });

    return openDB().then(function (db) {
      if (!db) {
        recs.forEach(function (r) { memTracks.push(r); });
        return listTracks().then(function () {
          emit();
          return recs.length;
        });
      }
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE, 'readwrite');
          var store = tx.objectStore(STORE);
          recs.forEach(function (r) { store.put(r); });
          tx.oncomplete = function () {
            listTracks().then(function () {
              emit();
              resolve(recs.length);
            });
          };
          tx.onerror = function () {
            resolve(0);
          };
        } catch (e) {
          resolve(0);
        }
      });
    });
  }

  function revokeUrl() {
    if (currentObjUrl && typeof URL !== 'undefined' && URL.revokeObjectURL) {
      try { URL.revokeObjectURL(currentObjUrl); } catch (e) { /* ignore */ }
    }
    currentObjUrl = null;
  }

  function stop() {
    if (audio) {
      try { audio.pause(); } catch (e) { /* ignore */ }
    }
    emit();
  }

  function removeTrack(id) {
    var cur = tracks[curIdx];
    var removingCurrent = cur && cur.id === id;
    if (removingCurrent) {
      stop();
      if (audio) {
        audio.removeAttribute('src');
        try { audio.load(); } catch (e) { /* ignore */ }
      }
      revokeUrl();
      curIdx = -1;
    }
    return openDB().then(function (db) {
      if (!db) {
        memTracks = memTracks.filter(function (t) { return t.id !== id; });
        return listTracks().then(function () {
          if (!removingCurrent && cur) {
            curIdx = tracks.findIndex(function (t) { return t.id === cur.id; });
          }
          emit();
        });
      }
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).delete(id);
          tx.oncomplete = function () {
            listTracks().then(function () {
              if (!removingCurrent && cur) {
                curIdx = tracks.findIndex(function (t) { return t.id === cur.id; });
              }
              emit();
              resolve();
            });
          };
          tx.onerror = function () { resolve(); };
        } catch (e) {
          resolve();
        }
      });
    });
  }

  function clearTracks() {
    stop();
    if (audio) {
      audio.removeAttribute('src');
      try { audio.load(); } catch (e) { /* ignore */ }
    }
    revokeUrl();
    curIdx = -1;
    return openDB().then(function (db) {
      if (!db) {
        memTracks = [];
        return listTracks().then(function () { emit(); });
      }
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).clear();
          tx.oncomplete = function () {
            listTracks().then(function () { emit(); resolve(); });
          };
          tx.onerror = function () { resolve(); };
        } catch (e) {
          resolve();
        }
      });
    });
  }

  /* ---------- URL parser (Spotify, YouTube / YT Music, generic links) ---------- */
  function parseUrl(raw) {
    var url = String(raw || '').trim();
    if (!url) return { provider: 'none', embedUrl: null, openUrl: '' };
    var safeOpen = /^https?:\/\//i.test(url) ? url : '';

    // Spotify
    var sm = url.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(playlist|album|track|episode)\/([A-Za-z0-9]+)/i);
    if (sm) {
      var kind = sm[1].toLowerCase();
      var sid = sm[2];
      return {
        provider: 'spotify',
        embedUrl: 'https://open.spotify.com/embed/' + kind + '/' + sid + '?utm_source=generator&theme=0',
        openUrl: safeOpen || ('https://open.spotify.com/' + kind + '/' + sid)
      };
    }

    // YouTube / YouTube Music
    var host = '';
    var path = '';
    var v = '';
    var list = '';
    var parsed = null;
    try {
      parsed = new URL(url);
      host = (parsed.hostname || '').toLowerCase();
      path = parsed.pathname || '';
      v = parsed.searchParams.get('v') || '';
      list = parsed.searchParams.get('list') || '';
    } catch (e) {
      var hm = url.match(/^https?:\/\/([^/?#]+)([^?#]*)(?:\?([^#]*))?/i);
      if (hm) {
        host = hm[1].toLowerCase();
        path = hm[2] || '';
        var qs = hm[3] || '';
        var vm = qs.match(/(?:^|&)v=([A-Za-z0-9_-]{11})(?:&|$)/);
        var lm = qs.match(/(?:^|&)list=([A-Za-z0-9_-]+)(?:&|$)/);
        if (vm) v = vm[1];
        if (lm) list = lm[1];
      }
    }

    var isYt = /^(?:www\.|m\.|music\.)?youtube\.com$/.test(host) || host === 'youtu.be';
    if (isYt) {
      if (host === 'youtu.be') {
        var bm = path.match(/^\/([A-Za-z0-9_-]{11})/);
        if (bm) v = bm[1];
      } else if (!v) {
        var pm = path.match(/^\/(?:shorts|live|embed)\/([A-Za-z0-9_-]{11})/);
        if (pm) v = pm[1];
      }
      if (!/^[A-Za-z0-9_-]{11}$/.test(v)) v = '';
      if (!/^[A-Za-z0-9_-]+$/.test(list)) list = '';

      // Skip YouTube auto-mix RD... playlists when a video ID is present
      if (v && /^RD/.test(list)) list = '';

      var embedUrl = null;
      if (v && list) {
        embedUrl = 'https://www.youtube-nocookie.com/embed/' + v + '?list=' + encodeURIComponent(list) + '&rel=0&modestbranding=1';
      } else if (list) {
        embedUrl = 'https://www.youtube-nocookie.com/embed/videoseries?list=' + encodeURIComponent(list) + '&rel=0&modestbranding=1';
      } else if (v) {
        embedUrl = 'https://www.youtube-nocookie.com/embed/' + v + '?rel=0&modestbranding=1&loop=1&playlist=' + v;
      }

      if (embedUrl) {
        return {
          provider: 'youtube',
          embedUrl: embedUrl,
          openUrl: safeOpen || url
        };
      }
      return {
        provider: 'link',
        embedUrl: null,
        openUrl: safeOpen
      };
    }

    if (safeOpen) {
      return { provider: 'link', embedUrl: null, openUrl: safeOpen };
    }
    return { provider: 'none', embedUrl: null, openUrl: '' };
  }

  /* ---------- Web Audio graph & volume / ducking ---------- */
  function ensureGraph() {
    if (!audio || graphTried) return;
    graphTried = true;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      mctx = new Ctx();
      srcNode = mctx.createMediaElementSource(audio);
      gainNode = mctx.createGain();
      gainNode.gain.value = ducked ? baseVol * 0.28 : baseVol;
      analyser = mctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      freqBuf = new Uint8Array(analyser.frequencyBinCount);
      srcNode.connect(gainNode);
      gainNode.connect(analyser);
      analyser.connect(mctx.destination);
      audio.volume = 1;
    } catch (e) {
      mctx = null;
      srcNode = null;
      gainNode = null;
      analyser = null;
      freqBuf = null;
      audio.volume = ducked ? baseVol * 0.28 : baseVol;
    }
  }

  function applyVolume(target, rampSec) {
    if (gainNode && mctx) {
      try {
        var now = mctx.currentTime;
        gainNode.gain.cancelScheduledValues(now);
        gainNode.gain.setValueAtTime(gainNode.gain.value, now);
        if (rampSec > 0) gainNode.gain.linearRampToValueAtTime(target, now + rampSec);
        else gainNode.gain.setValueAtTime(target, now);
        return;
      } catch (e) { /* fall through */ }
    }
    if (audio) {
      try { audio.volume = Math.max(0, Math.min(1, target)); } catch (e) { /* ignore */ }
    }
  }

  function setVolume(v) {
    var n = parseFloat(v);
    if (isNaN(n)) n = 0.8;
    baseVol = Math.max(0, Math.min(1, n));
    applyVolume(ducked ? baseVol * 0.28 : baseVol, 0.05);
  }

  function duck(on) {
    if (duckTimer) {
      clearTimeout(duckTimer);
      duckTimer = null;
    }
    if (on) {
      ducked = true;
      applyVolume(baseVol * 0.28, 0.15);
      // Safety restore in case mobile SpeechSynthesisUtterance.onend never fires
      duckTimer = setTimeout(function () {
        ducked = false;
        duckTimer = null;
        applyVolume(baseVol, 0.35);
      }, 7000);
    } else {
      ducked = false;
      applyVolume(baseVol, 0.35);
    }
  }

  function updateMediaSession(track) {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !window.MediaMetadata) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.name,
        artist: 'My Health Sport'
      });
      navigator.mediaSession.setActionHandler('play', function () { togglePlay(); });
      navigator.mediaSession.setActionHandler('pause', function () { stop(); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { prev(); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { next(); });
    } catch (e) { /* ignore */ }
  }

  function play(idxOrId) {
    if (!audio || !tracks.length) return Promise.resolve(false);
    var idx = curIdx;
    if (typeof idxOrId === 'number') idx = idxOrId;
    else if (typeof idxOrId === 'string') {
      idx = tracks.findIndex(function (t) { return t.id === idxOrId; });
    }
    if (idx < 0 || idx >= tracks.length) idx = 0;

    var track = tracks[idx];
    curIdx = idx;
    ensureGraph();
    if (mctx && mctx.state === 'suspended') {
      try { mctx.resume().catch(function () {}); } catch (e) { /* ignore */ }
    }

    return getBlob(track.id).then(function (blob) {
      if (!blob) return false;
      revokeUrl();
      currentObjUrl = URL.createObjectURL(blob);
      audio.src = currentObjUrl;
      applyVolume(ducked ? baseVol * 0.28 : baseVol, 0);
      updateMediaSession(track);
      var p = audio.play();
      if (p && typeof p.then === 'function') {
        return p.then(function () { emit(); return true; }).catch(function () { emit(); return false; });
      }
      emit();
      return true;
    });
  }

  function togglePlay() {
    if (!audio || !tracks.length) return Promise.resolve(false);
    if (!audio.paused) {
      audio.pause();
      emit();
      return Promise.resolve(false);
    }
    if (!audio.getAttribute('src') || curIdx < 0) {
      return play(curIdx >= 0 ? curIdx : 0);
    }
    ensureGraph();
    if (mctx && mctx.state === 'suspended') {
      try { mctx.resume().catch(function () {}); } catch (e) { /* ignore */ }
    }
    var p = audio.play();
    if (p && typeof p.then === 'function') {
      return p.then(function () { emit(); return true; }).catch(function () { emit(); return false; });
    }
    emit();
    return Promise.resolve(true);
  }

  function next() {
    if (!tracks.length) return Promise.resolve(false);
    return play((curIdx + 1) % tracks.length);
  }

  function prev() {
    if (!tracks.length) return Promise.resolve(false);
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      emit();
      return Promise.resolve(true);
    }
    return play((curIdx - 1 + tracks.length) % tracks.length);
  }

  if (audio) {
    audio.addEventListener('ended', function () {
      if (tracks.length) next();
      else emit();
    });
    audio.addEventListener('play', function () { emit(); });
    audio.addEventListener('pause', function () { emit(); });
    audio.addEventListener('timeupdate', function () {
      var now = Date.now();
      if (now - lastTimeEmit >= 900) {
        lastTimeEmit = now;
        emit();
      }
    });
  }

  /* ---------- state & subscriptions ---------- */
  function getState() {
    return {
      tracks: tracks.slice(),
      curIdx: curIdx,
      currentTrack: (curIdx >= 0 && tracks[curIdx]) ? tracks[curIdx] : null,
      playing: !!(audio && !audio.paused && audio.getAttribute('src')),
      currentTime: audio ? (audio.currentTime || 0) : 0,
      duration: audio && isFinite(audio.duration) ? audio.duration : 0,
      volume: baseVol,
      externalWaves: externalWaves
    };
  }

  function emit() {
    var st = getState();
    for (var i = 0; i < changeListeners.length; i++) {
      try { changeListeners[i](st); } catch (e) { /* ignore */ }
    }
  }

  function onChange(cb) {
    if (typeof cb === 'function') changeListeners.push(cb);
  }

  function setExternalWaves(on) {
    externalWaves = !!on;
    emit();
  }

  /* ---------- Audio wave visualizer ---------- */
  function stopViz() {
    if (vizRaf) {
      cancelAnimationFrame(vizRaf);
      vizRaf = 0;
    }
    if (vizOpts) {
      var w = vizOpts.getWaveEl && vizOpts.getWaveEl();
      var c = vizOpts.getCountEl && vizOpts.getCountEl();
      var b = vizOpts.getBtnEl && vizOpts.getBtnEl();
      if (w) {
        w.classList.remove('is-live');
        var bars = w.children;
        for (var i = 0; i < bars.length; i++) bars[i].style.transform = 'scaleY(' + REST_H + ')';
      }
      if (c) c.style.setProperty('--beat', '0');
      if (b) b.classList.remove('is-playing');
    }
    vizOpts = null;
  }

  function startViz(opts) {
    stopViz();
    vizOpts = opts;
    var reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    var half = BAR_COUNT / 2;
    function frame(now) {
      if (!vizOpts) return;
      var waveEl = vizOpts.getWaveEl && vizOpts.getWaveEl();
      if (!waveEl || !waveEl.isConnected) {
        vizRaf = 0;
        vizOpts = null;
        return;
      }
      var countEl = vizOpts.getCountEl && vizOpts.getCountEl();
      var btnEl = vizOpts.getBtnEl && vizOpts.getBtnEl();
      var bars = waveEl.children;
      var enabled = !vizOpts.isEnabled || vizOpts.isEnabled();
      var paused = vizOpts.isPaused && vizOpts.isPaused();
      var phase = (vizOpts.getPhase && vizOpts.getPhase()) || 'ready';
      var localPlaying = !!(audio && !audio.paused && audio.getAttribute('src'));
      var ambientOn = !localPlaying && enabled && (externalWaves || (vizOpts.isAmbientOn && vizOpts.isAmbientOn()));

      var live = false;
      var beat = 0;

      if (localPlaying && analyser && freqBuf && enabled) {
        live = true;
        analyser.getByteFrequencyData(freqBuf);
        // Map bins 1..9 symmetrically from center outward
        for (var i = 0; i < half; i++) {
          var binIdx = Math.min(freqBuf.length - 1, 1 + i);
          var norm = freqBuf[binIdx] / 255;
          var target = REST_H + Math.pow(norm, 0.85) * (1 - REST_H);
          var li = half - 1 - i;
          var ri = half + i;
          barLevels[li] += (target - barLevels[li]) * 0.42;
          barLevels[ri] += (target - barLevels[ri]) * 0.42;
        }
        var bass = (freqBuf[0] + freqBuf[1] + freqBuf[2] + freqBuf[3]) / (4 * 255);
        beat = Math.max(0, Math.min(1, bass));
      } else if (ambientOn && !paused) {
        live = true;
        var t = now / 1000;
        var speed = phase === 'work' ? 5.6 : phase === 'rest' ? 2.1 : 3.2;
        var lo = phase === 'work' ? 0.28 : phase === 'rest' ? 0.16 : 0.18;
        var hi = phase === 'work' ? 0.95 : phase === 'rest' ? 0.46 : 0.55;
        for (var j = 0; j < half; j++) {
          var w1 = Math.sin(t * speed + j * 0.75);
          var w2 = Math.sin(t * (speed * 0.58) - j * 1.15);
          var w3 = Math.cos(t * (speed * 1.32) + j * 0.45);
          var env = 1 - (j / half) * 0.32;
          var mix = (w1 * 0.45 + w2 * 0.35 + w3 * 0.2) * 0.5 + 0.5;
          var tgt = lo + mix * env * (hi - lo);
          var lIdx = half - 1 - j;
          var rIdx = half + j;
          barLevels[lIdx] += (tgt - barLevels[lIdx]) * 0.25;
          barLevels[rIdx] += (tgt - barLevels[rIdx]) * 0.25;
        }
        var pulse = Math.sin(t * (phase === 'work' ? 6.2 : phase === 'rest' ? 2.0 : 3.4)) * 0.5 + 0.5;
        beat = phase === 'work' ? (0.2 + pulse * 0.65) : phase === 'rest' ? (0.08 + pulse * 0.24) : (0.1 + pulse * 0.28);
      } else {
        for (var k = 0; k < BAR_COUNT; k++) {
          barLevels[k] += (REST_H - barLevels[k]) * 0.18;
        }
        beat = 0;
        if (localPlaying && !enabled) live = false;
      }

      if (bars.length) {
        var lim = Math.min(bars.length, BAR_COUNT);
        for (var b = 0; b < lim; b++) {
          bars[b].style.transform = 'scaleY(' + barLevels[b].toFixed(3) + ')';
        }
      }
      waveEl.classList.toggle('is-live', live);
      if (btnEl) btnEl.classList.toggle('is-playing', live || localPlaying);
      if (countEl) countEl.style.setProperty('--beat', beat.toFixed(3));

      vizRaf = requestAnimationFrame(frame);
    }

    vizRaf = requestAnimationFrame(frame);
  }

  window.MUSIC = {
    ready: ready,
    listTracks: listTracks,
    addFiles: addFiles,
    removeTrack: removeTrack,
    clearTracks: clearTracks,
    getBlob: getBlob,
    parseUrl: parseUrl,
    play: play,
    togglePlay: togglePlay,
    next: next,
    prev: prev,
    stop: stop,
    setVolume: setVolume,
    duck: duck,
    startViz: startViz,
    stopViz: stopViz,
    setExternalWaves: setExternalWaves,
    getState: getState,
    onChange: onChange
  };
})();

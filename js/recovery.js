/* My Health Sport — V3.15: Smart Recovery & Adaptive Routine Engine */
(function () {
  'use strict';

  var ZONES = [
    { id: 'legs', en: 'Legs', fr: 'Jambes', recoverH: 54 },
    { id: 'chest', en: 'Chest', fr: 'Pectoraux', recoverH: 44 },
    { id: 'back', en: 'Back', fr: 'Dos', recoverH: 48 },
    { id: 'shoulders', en: 'Shoulders', fr: 'Épaules', recoverH: 40 },
    { id: 'arms', en: 'Arms', fr: 'Bras', recoverH: 36 },
    { id: 'core', en: 'Core', fr: 'Abdos', recoverH: 30 }
  ];

  var ZONE_MAP = {};
  ZONES.forEach(function (z) { ZONE_MAP[z.id] = z; });

  var MUSCLE_TO_ZONE = {
    quads: 'legs',
    hamstrings: 'legs',
    glutes: 'legs',
    calves: 'legs',
    chest: 'chest',
    back: 'back',
    lowerback: 'back',
    shoulders: 'shoulders',
    biceps: 'arms',
    triceps: 'arms',
    forearms: 'arms',
    abs: 'core'
  };

  var GROUP_TO_ZONES = {
    legs: { legs: 1.0, core: 0.2 },
    upper: { chest: 0.55, back: 0.45, shoulders: 0.5, arms: 0.55 },
    core: { core: 1.0, back: 0.25 },
    cardio: { legs: 0.55, core: 0.3, shoulders: 0.2 },
    mobility: {}
  };

  var FEEL_MULT = [1.3, 1.15, 1.0, 0.8, 0.95];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function dateKey(ms) {
    var d = new Date(ms);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function zoneLabel(id, lang) {
    var z = ZONE_MAP[id];
    if (!z) return id || '';
    return lang === 'fr' ? z.fr : z.en;
  }

  function formatEta(etaH, lang) {
    if (!etaH || etaH <= 0) return lang === 'fr' ? 'Prêt' : 'Fresh';
    return '~' + etaH + 'h';
  }

  function exerciseZones(ex) {
    if (!ex) return {};
    if (ex.group === 'mobility') return {};
    var anat = (typeof window !== 'undefined' && window.ANATOMY) ? window.ANATOMY : null;
    if (anat && typeof anat.musclesFor === 'function') {
      var m = anat.musclesFor(ex.anim, ex.group);
      var out = {};
      if (m && Array.isArray(m.p)) {
        m.p.forEach(function (mk) {
          var z = MUSCLE_TO_ZONE[mk];
          if (z) out[z] = Math.max(out[z] || 0, 1.0);
        });
      }
      if (m && Array.isArray(m.s)) {
        m.s.forEach(function (mk) {
          var z = MUSCLE_TO_ZONE[mk];
          if (z) out[z] = Math.max(out[z] || 0, 0.4);
        });
      }
      if (Object.keys(out).length) return out;
    }
    var fb = GROUP_TO_ZONES[ex.group];
    return fb ? Object.assign({}, fb) : {};
  }

  function workoutZones(w, EX) {
    var empty = { weights: {}, total: 0, primaryZones: [] };
    if (!w || w.kind === 'warmup' || w.kind === 'stretch' || !Array.isArray(w.items)) return empty;
    var raw = {};
    var rounds = w.rounds || 1;
    w.items.forEach(function (it) {
      var ex = EX && EX[it.ex];
      if (!ex) return;
      var zs = exerciseZones(ex);
      var sets = (it.sets || 1) * rounds;
      Object.keys(zs).forEach(function (zid) {
        raw[zid] = (raw[zid] || 0) + sets * zs[zid];
      });
    });
    var keys = Object.keys(raw);
    if (!keys.length) return empty;
    var maxW = 0;
    var total = 0;
    keys.forEach(function (k) {
      total += raw[k];
      if (raw[k] > maxW) maxW = raw[k];
    });
    var weights = {};
    var primaryZones = [];
    ZONES.forEach(function (z) {
      var n = maxW > 0 ? (raw[z.id] || 0) / maxW : 0;
      weights[z.id] = Math.round(n * 100) / 100;
      if (n >= 0.55) primaryZones.push(z.id);
    });
    return { weights: weights, total: total, primaryZones: primaryZones };
  }

  function computeWorkoutFatigue(w, doneSet, steps, actuals, EX) {
    if (!w || w.kind === 'stretch') return {};
    var isWarmup = w.kind === 'warmup';
    var acc = {};
    if (doneSet && typeof doneSet.forEach === 'function' && Array.isArray(steps)) {
      doneSet.forEach(function (idx) {
        var st = steps[idx];
        if (!st || st.kind !== 'work' || !st.it) return;
        var ex = EX && EX[st.it.ex];
        if (!ex) return;
        var act = (actuals && actuals[idx]) || { value: st.it.value, kg: st.it.kg || 0 };
        var val = act.value != null ? act.value : st.it.value;
        var kg = act.kg != null ? act.kg : (st.it.kg || 0);
        var mult = st.it.type === 'reps'
          ? clamp((val || 10) / 12, 0.5, 2.2)
          : clamp((val || 30) / 40, 0.5, 2.2);
        var base = mult * (kg > 0 ? 1.2 : 1.0) * 11;
        var zs = exerciseZones(ex);
        Object.keys(zs).forEach(function (zid) {
          acc[zid] = (acc[zid] || 0) + base * zs[zid];
        });
      });
    }
    var out = {};
    Object.keys(acc).forEach(function (zid) {
      var cap = isWarmup ? 8 : 85;
      var v = Math.round(Math.min(cap, acc[zid]));
      if (v > 0) out[zid] = v;
    });
    return out;
  }

  function historyEntryLoads(h, state) {
    if (h.fatigue && typeof h.fatigue === 'object' && Object.keys(h.fatigue).length) {
      return h.fatigue;
    }
    var out = {};
    if (h.workoutId && state && Array.isArray(state.workouts)) {
      var w = state.workouts.find(function (x) { return x.id === h.workoutId; });
      if (w && (w.kind === 'stretch' || w.kind === 'warmup')) return out;
    }
    if (h.groups && typeof h.groups === 'object') {
      Object.keys(h.groups).forEach(function (g) {
        var sets = h.groups[g] || 0;
        var map = GROUP_TO_ZONES[g];
        if (!map || !sets) return;
        Object.keys(map).forEach(function (zid) {
          out[zid] = Math.min(85, (out[zid] || 0) + sets * 10 * map[zid]);
        });
      });
    }
    return out;
  }

  function compute(state, EX, nowMs) {
    state = state || {};
    nowMs = nowMs || Date.now();
    var todayKey = dateKey(nowMs);
    var todayCheckin = (state.checkins && state.checkins[todayKey]) || '';
    var waterGoal = clamp(Math.round((state.profile && state.profile.waterGoal) || 8), 4, 20);
    var todayWat = (state.water && state.water[todayKey]) || 0;
    var speedMult = todayWat >= waterGoal ? 1.06 : 1.0;
    if (todayCheckin === 'high') speedMult = speedMult * 1.10;

    var fatigueAcc = {};
    ZONES.forEach(function (z) { fatigueAcc[z.id] = 0; });

    var stretchCount = 0;
    var recentTrigger = null;
    var hist = Array.isArray(state.history) ? state.history : [];

    hist.forEach(function (h) {
      if (!h || !h.date) return;
      var ts = new Date(h.date).getTime();
      if (!Number.isFinite(ts)) return;
      var ageH = Math.max(0, (nowMs - ts) / 3600000);
      if (ageH > 96) return;

      if (h.kind === 'stretch' || h.workoutId === 'stretch-4') {
        if (ageH <= 24) stretchCount++;
        return;
      }
      if (h.kind === 'warmup' || h.workoutId === 'warmup-3') return;

      var loads = historyEntryLoads(h, state);
      var fMult = (h.feeling != null && FEEL_MULT[h.feeling] != null) ? FEEL_MULT[h.feeling] : 1.0;
      var peakLoad = 0;
      var peakZone = '';

      ZONES.forEach(function (z) {
        var rawLoad = loads[z.id];
        if (!rawLoad || rawLoad <= 0) return;
        var scaled = rawLoad * fMult;
        if (scaled > peakLoad) { peakLoad = scaled; peakZone = z.id; }
        if (ageH < z.recoverH) {
          var decay = Math.pow(Math.max(0, 1 - (ageH * speedMult) / z.recoverH), 1.25);
          fatigueAcc[z.id] += scaled * decay;
        }
      });

      if (ageH <= 48 && peakLoad >= 35 && (!recentTrigger || ageH < recentTrigger.ageH)) {
        recentTrigger = { name: h.name || '', zone: peakZone, ageH: Math.round(ageH * 10) / 10 };
      }
    });

    var stretchFactor = stretchCount >= 1 ? 0.88 : 1.0;
    var soreness = state.soreness && typeof state.soreness === 'object' ? state.soreness : {};
    var zones = {};
    var zoneList = [];
    var fatiguedZones = [];
    var recoveringZones = [];
    var freshZones = [];
    var sumReady = 0;

    ZONES.forEach(function (z) {
      var f = fatigueAcc[z.id];
      var sEntry = soreness[z.id];
      var manualLvl = 0;
      if (sEntry && typeof sEntry === 'object' && sEntry.ts) {
        var sAgeH = Math.max(0, (nowMs - sEntry.ts) / 3600000);
        if (sEntry.lvl === 2 && sAgeH <= 36) {
          f += 52 * Math.max(0, 1 - sAgeH / 36);
          manualLvl = 2;
        } else if (sEntry.lvl === 1 && sAgeH <= 24) {
          f += 28 * Math.max(0, 1 - sAgeH / 24);
          manualLvl = 1;
        } else if (sEntry.lvl === -1 && sAgeH <= 24) {
          f *= 0.25;
          manualLvl = -1;
        }
      }

      if (todayCheckin === 'low') f += 16;
      else if (todayCheckin === 'high') f *= 0.90;
      f = clamp(f * stretchFactor, 0, 95);
      var readiness = Math.round(100 - f);
      var status = readiness >= 75 ? 'fresh' : readiness >= 45 ? 'recovering' : 'fatigued';
      var etaH = 0;
      if (readiness < 75) {
        var ratio = Math.pow(25 / Math.max(26, f), 1 / 1.25);
        etaH = clamp(Math.round((1 - ratio) * z.recoverH / speedMult), 1, z.recoverH);
      }

      var item = {
        id: z.id,
        readiness: readiness,
        fatigue: Math.round(f),
        status: status,
        etaH: etaH,
        manualLvl: manualLvl
      };
      zones[z.id] = item;
      zoneList.push(item);
      sumReady += readiness;

      if (readiness < 55) fatiguedZones.push(item);
      else if (readiness < 75) recoveringZones.push(item);
      else freshZones.push(item);
    });

    fatiguedZones.sort(function (a, b) { return a.readiness - b.readiness; });
    recoveringZones.sort(function (a, b) { return a.readiness - b.readiness; });

    return {
      overall: Math.round(sumReady / ZONES.length),
      zones: zones,
      zoneList: zoneList,
      fatiguedZones: fatiguedZones,
      recoveringZones: recoveringZones,
      freshZones: freshZones,
      recentTrigger: recentTrigger,
      hydrationBoost: speedMult > 1,
      stretchBoost: stretchFactor < 1,
      checkin: todayCheckin
    };
  }

  function analyzeWorkout(w, rec, EX) {
    if (!w || w.kind === 'warmup' || w.kind === 'stretch' || !rec || !rec.zones) {
      return { status: 'optimal', score: 100, conflictingZones: [], triggerName: '' };
    }
    var wz = workoutZones(w, EX);
    var sumW = 0;
    var sumR = 0;
    var minPrimary = 100;
    var hasPrimary = false;
    var conflicting = [];

    ZONES.forEach(function (z) {
      var wt = wz.weights[z.id] || 0;
      if (wt <= 0) return;
      var rz = rec.zones[z.id];
      var r = rz ? rz.readiness : 100;
      sumW += wt;
      sumR += wt * r;
      if (wt >= 0.6) {
        hasPrimary = true;
        if (r < minPrimary) minPrimary = r;
      }
      if (wt >= 0.45 && r < 60) {
        conflicting.push({ id: z.id, readiness: r, etaH: rz ? rz.etaH : 0 });
      }
    });

    conflicting.sort(function (a, b) { return a.readiness - b.readiness; });
    var weighted = sumW > 0 ? (sumR / sumW) : 100;
    var checkPrimary = hasPrimary ? minPrimary : weighted;
    var status = (checkPrimary < 45 || weighted < 52)
      ? 'overload'
      : (checkPrimary < 65 || weighted < 70)
        ? 'caution'
        : 'optimal';

    return {
      status: status,
      score: Math.round(weighted),
      conflictingZones: conflicting,
      triggerName: rec.recentTrigger ? rec.recentTrigger.name : ''
    };
  }

  function adaptWorkout(w, rec, EX) {
    var clone = JSON.parse(JSON.stringify(w));
    clone._adapted = true;
    var affectedCount = 0;
    var maxCut = 0;
    var maxExtraRest = 0;

    (clone.items || []).forEach(function (it) {
      var ex = EX && EX[it.ex];
      var zs = exerciseZones(ex);
      var minR = 100;
      Object.keys(zs).forEach(function (zid) {
        if (zs[zid] >= 0.5 && rec && rec.zones && rec.zones[zid]) {
          if (rec.zones[zid].readiness < minR) minR = rec.zones[zid].readiness;
        }
      });

      if (minR < 45) {
        if (it.type === 'time') it.value = Math.max(15, Math.round((it.value * 0.7) / 5) * 5);
        else it.value = Math.max(6, Math.round(it.value * 0.7));
        if ((it.sets || 1) >= 3) it.sets = it.sets - 1;
        if ((it.kg || 0) > 0) it.kg = Math.max(2, Math.round((it.kg * 0.85) * 2) / 2);
        it.rest = Math.min(180, (it.rest || 30) + 15);
        affectedCount++;
        maxCut = Math.max(maxCut, 30);
        maxExtraRest = Math.max(maxExtraRest, 15);
      } else if (minR < 65) {
        if (it.type === 'time') it.value = Math.max(15, Math.round((it.value * 0.85) / 5) * 5);
        else it.value = Math.max(6, Math.round(it.value * 0.85));
        it.rest = Math.min(180, (it.rest || 30) + 10);
        affectedCount++;
        maxCut = Math.max(maxCut, 15);
        maxExtraRest = Math.max(maxExtraRest, 10);
      }
    });

    if ((clone.rounds || 1) > 2 && affectedCount > 0) {
      clone.rounds = clone.rounds - 1;
    }

    var cut = maxCut || 15;
    var rest = maxExtraRest || 10;
    return {
      workout: clone,
      summaryEn: '-' + cut + '% volume · +' + rest + 's rest',
      summaryFr: '-' + cut + '% volume · +' + rest + 's repos'
    };
  }

  function smartPick(baseWorkout, candidates, stretchWorkout, rec, EX) {
    var analysis = analyzeWorkout(baseWorkout, rec, EX);
    if (!baseWorkout || analysis.status !== 'overload') {
      return { workout: baseWorkout, analysis: analysis, switched: false, alt: null, original: baseWorkout };
    }
    var list = (Array.isArray(candidates) ? candidates : []).filter(function (c) {
      return c && c.id !== baseWorkout.id && !c.kind && Array.isArray(c.items) && c.items.length > 0;
    });
    var bestAlt = null;
    var bestScore = -1;
    list.forEach(function (c) {
      var sc = analyzeWorkout(c, rec, EX).score;
      if (sc > bestScore) {
        bestScore = sc;
        bestAlt = c;
      }
    });
    if (bestAlt && bestScore >= 70) {
      return { workout: bestAlt, analysis: analysis, switched: true, alt: bestAlt, original: baseWorkout };
    }
    return {
      workout: stretchWorkout || baseWorkout,
      analysis: analysis,
      switched: !!stretchWorkout,
      alt: stretchWorkout || null,
      original: baseWorkout
    };
  }

  function classifyIntensity(w) {
    var hay = String((w.id || '') + ' ' + (w.name || '')).toLowerCase();
    if (/hiit|tabata|burn|burp|shred|metcon|sprint|intense/.test(hay) || (w.rounds || 1) >= 3) return 'high';
    if (/stretch|mobilit|yoga|recup|light|doux/.test(hay) || w.kind === 'stretch') return 'low';
    return 'moderate';
  }

  function dominantZones(w, EX) {
    var res = workoutZones(w, EX);
    var wz = (res && res.weights) ? res.weights : {};
    return Object.keys(wz)
      .filter(function (k) { return wz[k] >= 0.45; })
      .sort(function (a, b) { return wz[b] - wz[a]; })
      .slice(0, 3);
  }

  // V4.6 Smart Pick 2.0 — multi-criteria ranking (goal, level, muscle recovery, alternation, recency)
  function smartRank(candidates, ctx, rec, EX) {
    ctx = ctx || {};
    var goal = ctx.goalType || 'fit';
    var level = ctx.level || 'intermediate';
    var lastIds = Array.isArray(ctx.recentIds) ? ctx.recentIds : [];
    var lastZones = Array.isArray(ctx.lastZones) ? ctx.lastZones : [];
    var lastDoneMap = ctx.lastDoneMap || {};
    var list = (Array.isArray(candidates) ? candidates : []).filter(function (w) {
      return w && !w.kind && Array.isArray(w.items) && w.items.length > 0;
    });
    if (!list.length) return [];

    var now = Date.now();
    var goalLabels = {
      cut: { en: 'Fat loss', fr: 'Sèche' },
      muscle: { en: 'Muscle', fr: 'Muscle' },
      strength: { en: 'Strength', fr: 'Force' },
      fit: { en: 'Fitness', fr: 'Forme' }
    };
    var lvlLabels = {
      beginner: { en: 'Beginner', fr: 'Débutant' },
      intermediate: { en: 'Intermediate', fr: 'Intermédiaire' },
      advanced: { en: 'Advanced', fr: 'Avancé' }
    };

    var ranked = list.map(function (w) {
      var analysis = analyzeWorkout(w, rec, EX);
      var intensity = classifyIntensity(w);
      var hay = String((w.id || '') + ' ' + (w.name || '')).toLowerCase();
      var zones = dominantZones(w, EX);
      var isFull = /full/.test(hay) || zones.length >= 3;
      var isHiit = intensity === 'high';
      var isUpper = /upper|push|pull|chest|back|arm|shoulder|haut|dos/.test(hay);
      var isLower = /lower|leg|squat|glute|jambe/.test(hay);

      // 1. Recovery readiness (0..35 pts)
      var recPts = Math.round((analysis.score / 100) * 35);
      if (analysis.status === 'overload') recPts -= 16;

      // 2. Goal fit (0..25 pts)
      var goalPts = 12;
      if (goal === 'cut') {
        goalPts = (isHiit || /cardio|loss|burn|fat/.test(hay)) ? 25 : (isFull ? 21 : 12);
      } else if (goal === 'muscle') {
        goalPts = (isUpper || isLower || /sculpt|push|pull/.test(hay)) ? 24 : (isFull ? 19 : 10);
      } else if (goal === 'strength') {
        goalPts = (/push|pull|strength|force|leg|upper/.test(hay)) ? 24 : (isHiit ? 8 : 16);
      } else {
        // fit — balanced full-body / moderate strength first
        goalPts = isFull ? 25 : (!isHiit ? 20 : 14);
      }

      // 3. Level fit (0..18 pts)
      var lvlPts = 12;
      if (level === 'beginner') {
        lvlPts = isHiit ? 1 : (isFull ? 18 : 16);
      } else if (level === 'advanced') {
        lvlPts = isHiit ? 18 : ((w.items || []).length >= 5 ? 16 : 13);
      } else {
        lvlPts = isFull ? 17 : 14;
      }

      // 4. Variety & alternation (0..14 pts)
      var varPts = 14;
      if (lastIds[0] === w.id) varPts -= 14;
      else if (lastIds[1] === w.id) varPts -= 7;
      if (lastZones.length && zones.length) {
        var overlap = zones.filter(function (z) { return lastZones.indexOf(z) >= 0; }).length;
        varPts -= Math.min(8, overlap * 4);
      }

      // 5. Recency bonus (0..8 pts)
      var ld = lastDoneMap[w.id] || 0;
      var recencyPts = ld === 0 ? 6 : Math.min(8, Math.round(((now - ld) / 86400000) * 1.5));

      var total = Math.max(0, Math.min(100, recPts + goalPts + lvlPts + varPts + recencyPts));

      var partsEn = [];
      var partsFr = [];
      var ll = lvlLabels[level] || lvlLabels.intermediate;
      var gl = goalLabels[goal] || goalLabels.fit;
      partsEn.push(ll.en); partsFr.push(ll.fr);
      partsEn.push(gl.en); partsFr.push(gl.fr);
      if (analysis.status === 'optimal') {
        partsEn.push('Fresh muscles');
        partsFr.push('Muscles frais');
      } else if (analysis.status === 'caution') {
        partsEn.push('Balanced load');
        partsFr.push('Charge adaptée');
      } else {
        partsEn.push('Light option');
        partsFr.push('Option douce');
      }

      return {
        workout: w,
        score: total,
        intensity: intensity,
        zones: zones,
        analysis: analysis,
        reasonEn: partsEn.join(' · '),
        reasonFr: partsFr.join(' · ')
      };
    });

    ranked.sort(function (a, b) { return b.score - a.score; });
    return ranked;
  }

  function statusStyle(status) {
    if (status === 'fatigued') return { color: '#ff5e3a', op: '0.78' };
    if (status === 'recovering') return { color: '#f59e0b', op: '0.62' };
    return { color: '#34d399', op: '0.52' };
  }

  function zoneAttrs(rec, id) {
    var z = rec && rec.zones && rec.zones[id];
    var st = statusStyle(z ? z.status : 'fresh');
    return 'fill="' + st.color + '" fill-opacity="' + st.op + '" stroke="' + st.color + '" stroke-width="0.9" stroke-opacity="0.85"';
  }

  function bodySvg(rec, lang) {
    var frontLbl = lang === 'fr' ? 'FACE' : 'FRONT';
    var backLbl = lang === 'fr' ? 'DOS' : 'BACK';
    var sh = zoneAttrs(rec, 'shoulders');
    var ch = zoneAttrs(rec, 'chest');
    var bk = zoneAttrs(rec, 'back');
    var ar = zoneAttrs(rec, 'arms');
    var cr = zoneAttrs(rec, 'core');
    var lg = zoneAttrs(rec, 'legs');

    var baseCol = '#1c2330';
    var baseStr = 'rgba(226,232,240,0.22)';

    function headNeck(cx) {
      return '<ellipse cx="' + cx + '" cy="22" rx="10.5" ry="12.5" fill="' + baseCol + '" stroke="' + baseStr + '" stroke-width="1"/>' +
        '<rect x="' + (cx - 4.5) + '" y="34" width="9" height="8" rx="3" fill="' + baseCol + '" stroke="' + baseStr + '" stroke-width="0.8"/>';
    }

    function legsPair(cx, isBack) {
      var glute = isBack
        ? '<path ' + lg + ' d="M' + (cx - 14) + ' 92 L' + (cx + 14) + ' 92 L' + (cx + 15) + ' 108 Q' + (cx + 7.5) + ' 112 ' + cx + ' 107 Q' + (cx - 7.5) + ' 112 ' + (cx - 15) + ' 108 Z"/>'
        : '';
      return glute +
        '<rect ' + lg + ' x="' + (cx - 15) + '" y="' + (isBack ? 110 : 94) + '" width="12.5" height="' + (isBack ? 30 : 42) + '" rx="5.5"/>' +
        '<rect ' + lg + ' x="' + (cx + 2.5) + '" y="' + (isBack ? 110 : 94) + '" width="12.5" height="' + (isBack ? 30 : 42) + '" rx="5.5"/>' +
        '<rect ' + lg + ' x="' + (cx - 14) + '" y="143" width="10.5" height="28" rx="5"/>' +
        '<rect ' + lg + ' x="' + (cx + 3.5) + '" y="143" width="10.5" height="28" rx="5"/>';
    }

    // Front figure (cx = 64)
    var front = '<g>' +
      headNeck(64) +
      // Base torso silhouette
      '<path d="M46 43 Q64 39 82 43 L80 92 L48 92 Z" fill="' + baseCol + '" stroke="' + baseStr + '" stroke-width="1"/>' +
      // Shoulders
      '<ellipse ' + sh + ' cx="42" cy="50" rx="7.5" ry="8.5"/>' +
      '<ellipse ' + sh + ' cx="86" cy="50" rx="7.5" ry="8.5"/>' +
      // Arms
      '<rect ' + ar + ' x="32.5" y="59" width="8.5" height="25" rx="4.2"/>' +
      '<rect ' + ar + ' x="87" y="59" width="8.5" height="25" rx="4.2"/>' +
      '<rect ' + ar + ' x="31" y="85" width="7.5" height="22" rx="3.7"/>' +
      '<rect ' + ar + ' x="89.5" y="85" width="7.5" height="22" rx="3.7"/>' +
      // Chest
      '<path ' + ch + ' d="M49 46 Q56 44 63 46 L63 63 Q56 66 49 62 Z"/>' +
      '<path ' + ch + ' d="M65 46 Q72 44 79 46 L79 62 Q72 66 65 63 Z"/>' +
      // Core
      '<rect ' + cr + ' x="53" y="65.5" width="22" height="24" rx="5"/>' +
      legsPair(64, false) +
      '<text x="64" y="186" text-anchor="middle" fill="rgba(226,232,240,0.5)" font-size="9" font-weight="700" letter-spacing="1.4">' + frontLbl + '</text>' +
      '</g>';

    // Back figure (cx = 176)
    var back = '<g>' +
      headNeck(176) +
      '<path d="M158 43 Q176 39 194 43 L192 92 L160 92 Z" fill="' + baseCol + '" stroke="' + baseStr + '" stroke-width="1"/>' +
      // Shoulders
      '<ellipse ' + sh + ' cx="154" cy="50" rx="7.5" ry="8.5"/>' +
      '<ellipse ' + sh + ' cx="198" cy="50" rx="7.5" ry="8.5"/>' +
      // Arms
      '<rect ' + ar + ' x="144.5" y="59" width="8.5" height="25" rx="4.2"/>' +
      '<rect ' + ar + ' x="199" y="59" width="8.5" height="25" rx="4.2"/>' +
      '<rect ' + ar + ' x="143" y="85" width="7.5" height="22" rx="3.7"/>' +
      '<rect ' + ar + ' x="201.5" y="85" width="7.5" height="22" rx="3.7"/>' +
      // Back (lats + upper back + lower back)
      '<path ' + bk + ' d="M161 46 Q176 43 191 46 L187 74 L165 74 Z"/>' +
      '<rect ' + bk + ' x="166" y="75.5" width="20" height="14" rx="4"/>' +
      legsPair(176, true) +
      '<text x="176" y="186" text-anchor="middle" fill="rgba(226,232,240,0.5)" font-size="9" font-weight="700" letter-spacing="1.4">' + backLbl + '</text>' +
      '</g>';

    return '<svg class="rec-body-svg" viewBox="0 0 240 192" role="img" aria-label="' + (lang === 'fr' ? 'Carte de récupération musculaire' : 'Muscle recovery map') + '">' +
      front + back + '</svg>';
  }

  function findAlternatives(exId, EX, opts) {
    if (!exId || !EX || !EX[exId]) return [];
    opts = opts || {};
    var place = opts.place || 'home';
    var equip = opts.equipment || (place === 'gym' ? 'gym' : 'bodyweight');
    var cur = EX[exId];
    var curZones = exerciseZones(cur);
    var results = [];
    Object.keys(EX).forEach(function (id) {
      if (id === exId) return;
      var ex = EX[id];
      if (!ex || ex.group === 'mobility') return;
      if (equip === 'bodyweight' && ex.equip === true) return;
      if (equip === 'dumbbells' && ex.equip === true && /^(deadlift|bench-press|lat-pulldown)$/.test(id)) return;
      var candZones = exerciseZones(ex);
      var primaryOverlap = 0;
      var score = 0;
      Object.keys(curZones).forEach(function (z) {
        if (!candZones[z]) return;
        if (curZones[z] >= 0.8 && candZones[z] >= 0.8) {
          primaryOverlap++;
          score += 40;
        } else {
          score += 15;
        }
      });
      if (ex.group && ex.group === cur.group) score += 18;
      if (ex.place === place || ex.place === 'both') score += 10;
      if (score > 0 && (primaryOverlap > 0 || (ex.group && ex.group === cur.group))) {
        results.push({ id: id, ex: ex, score: score, exactMatch: primaryOverlap > 0 });
      }
    });
    results.sort(function (a, b) { return b.score - a.score; });
    return results.slice(0, 6);
  }

  window.RECOVERY = {
    ZONES: ZONES,
    MUSCLE_TO_ZONE: MUSCLE_TO_ZONE,
    zoneLabel: zoneLabel,
    formatEta: formatEta,
    exerciseZones: exerciseZones,
    workoutZones: workoutZones,
    dominantZones: dominantZones,
    findAlternatives: findAlternatives,
    computeWorkoutFatigue: computeWorkoutFatigue,
    compute: compute,
    analyzeWorkout: analyzeWorkout,
    adaptWorkout: adaptWorkout,
    smartPick: smartPick,
    smartRank: smartRank,
    bodySvg: bodySvg
  };
})();

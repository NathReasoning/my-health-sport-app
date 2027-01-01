/* My Health Sport — V3.17: International Units Engine (Metric internal, Metric/Imperial display) */
(function () {
  'use strict';

  var KG_TO_LB = 2.2046226218;
  var CM_TO_IN = 0.3937007874;
  var L_TO_OZ = 33.8140227018;
  var KMH_TO_MPH = 0.6213711922;

  var current = 'metric';

  function detect() {
    try {
      var l = (navigator.language || (navigator.languages && navigator.languages[0]) || '').toLowerCase();
      if (l === 'en-us' || l === 'en-lr' || l.indexOf('my-') === 0) return 'imperial';
    } catch (e) { /* ignore */ }
    return 'metric';
  }

  function set(sys) {
    current = sys === 'imperial' ? 'imperial' : 'metric';
    return current;
  }

  function get() { return current; }
  function isImp() { return current === 'imperial'; }

  function round(v, dec) {
    var d = dec != null ? dec : 1;
    var p = Math.pow(10, d);
    return Math.round(v * p) / p;
  }

  function wUnit() { return isImp() ? 'lbs' : 'kg'; }
  function lenUnit() { return isImp() ? 'in' : 'cm'; }
  function volUnit() { return isImp() ? 'fl oz' : 'L'; }
  function spdUnit() { return isImp() ? 'mph' : 'km/h'; }

  function toWeight(kg, dec) {
    var n = Number(kg) || 0;
    return isImp() ? round(n * KG_TO_LB, dec != null ? dec : 1) : round(n, dec != null ? dec : 1);
  }
  function fromWeight(val) {
    var n = Number(val) || 0;
    return isImp() ? round(n / KG_TO_LB, 2) : round(n, 2);
  }
  function fmtWeight(kg, dec) {
    var d = dec != null ? dec : 1;
    return toWeight(kg, d).toFixed(d) + ' ' + wUnit();
  }
  function fmtWeightDelta(deltaKg, dec) {
    var d = dec != null ? dec : 1;
    var v = toWeight(deltaKg, d);
    return (v > 0 ? '+' : '') + v.toFixed(d) + ' ' + wUnit();
  }

  function toLen(cm, dec) {
    var n = Number(cm) || 0;
    return isImp() ? round(n * CM_TO_IN, dec != null ? dec : 1) : round(n, dec != null ? dec : 1);
  }
  function fromLen(val) {
    var n = Number(val) || 0;
    return isImp() ? round(n / CM_TO_IN, 2) : round(n, 2);
  }
  function fmtLen(cm, dec) {
    var d = dec != null ? dec : 1;
    return toLen(cm, d).toFixed(d) + ' ' + lenUnit();
  }
  function fmtHeight(cm) {
    var n = Number(cm) || 0;
    if (!isImp()) return Math.round(n) + ' cm';
    var totalIn = Math.round(n * CM_TO_IN);
    var ft = Math.floor(totalIn / 12);
    var inch = totalIn % 12;
    return ft + '\'' + inch + '"';
  }

  function fmtVol(liters) {
    var n = Number(liters) || 0;
    if (isImp()) return Math.round(n * L_TO_OZ) + ' fl oz';
    return round(n, 2).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1') + ' L';
  }

  function fmtTotalVol(kgTotal, loc) {
    var n = Number(kgTotal) || 0;
    if (isImp()) {
      var lbs = Math.round(n * KG_TO_LB);
      return lbs.toLocaleString(loc || 'en-US') + ' lbs';
    }
    if (n >= 1000) return round(n / 1000, 1).toFixed(1) + ' t';
    return Math.round(n).toLocaleString(loc || undefined) + ' kg';
  }

  function toSpeed(kmh, dec) {
    var n = Number(kmh) || 0;
    return isImp() ? round(n * KMH_TO_MPH, dec != null ? dec : 1) : round(n, dec != null ? dec : 1);
  }
  function fromSpeed(val) {
    var n = Number(val) || 0;
    return isImp() ? round(n / KMH_TO_MPH, 2) : round(n, 2);
  }
  function fmtSpeed(kmh, dec) {
    var d = dec != null ? dec : 1;
    return toSpeed(kmh, d).toFixed(d) + ' ' + spdUnit();
  }

  function distUnit() { return isImp() ? 'mi' : 'km'; }
  function fmtDist(km, dec) {
    var n = Number(km) || 0;
    var d = dec != null ? dec : 2;
    if (isImp()) return round(n * KMH_TO_MPH, d).toFixed(d) + ' mi';
    return round(n, d).toFixed(d) + ' km';
  }

  window.UNITS = {
    KG_TO_LB: KG_TO_LB,
    CM_TO_IN: CM_TO_IN,
    L_TO_OZ: L_TO_OZ,
    KMH_TO_MPH: KMH_TO_MPH,
    detect: detect,
    set: set,
    get: get,
    isImp: isImp,
    wUnit: wUnit,
    lenUnit: lenUnit,
    volUnit: volUnit,
    spdUnit: spdUnit,
    distUnit: distUnit,
    toWeight: toWeight,
    fromWeight: fromWeight,
    fmtWeight: fmtWeight,
    fmtWeightDelta: fmtWeightDelta,
    toLen: toLen,
    fromLen: fromLen,
    fmtLen: fmtLen,
    fmtHeight: fmtHeight,
    fmtVol: fmtVol,
    fmtTotalVol: fmtTotalVol,
    toSpeed: toSpeed,
    fromSpeed: fromSpeed,
    fmtSpeed: fmtSpeed,
    fmtDist: fmtDist
  };
})();

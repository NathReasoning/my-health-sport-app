/* My Health Sport — V3.10 Sculpted Anatomical Pro SVG Engine */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';

  const MUSCLE_LABELS = {
    chest:      { en: 'Chest',       fr: 'Pectoraux' },
    back:       { en: 'Back',        fr: 'Dos' },
    lowerback:  { en: 'Lower back',  fr: 'Bas du dos' },
    abs:        { en: 'Abs & Core',  fr: 'Abdos' },
    shoulders:  { en: 'Shoulders',   fr: 'Épaules' },
    biceps:     { en: 'Biceps',      fr: 'Biceps' },
    triceps:    { en: 'Triceps',     fr: 'Triceps' },
    forearms:   { en: 'Forearms',    fr: 'Avant-bras' },
    glutes:     { en: 'Glutes',      fr: 'Fessiers' },
    quads:      { en: 'Quads',       fr: 'Quadriceps' },
    hamstrings: { en: 'Hamstrings',  fr: 'Ischios' },
    calves:     { en: 'Calves',      fr: 'Mollets' }
  };

  // All 39 animation keys (22 base + 17 extra) mapped to primary (p) & secondary (s) muscles
  const ANIM_MUSCLES = {
    squat:       { p: ['quads', 'glutes'], s: ['hamstrings', 'calves', 'abs'] },
    gobletsquat: { p: ['quads', 'glutes'], s: ['abs', 'hamstrings', 'shoulders'] },
    jumpsquat:   { p: ['quads', 'glutes', 'calves'], s: ['hamstrings', 'abs'] },
    pushup:      { p: ['chest', 'triceps'], s: ['shoulders', 'abs'] },
    kneepush:    { p: ['chest', 'triceps'], s: ['shoulders', 'abs'] },
    lunge:       { p: ['quads', 'glutes'], s: ['hamstrings', 'calves'] },
    lungedb:     { p: ['quads', 'glutes'], s: ['hamstrings', 'forearms', 'calves'] },
    jack:        { p: ['shoulders', 'calves'], s: ['quads', 'glutes', 'abs'] },
    stepjack:    { p: ['shoulders', 'calves'], s: ['quads', 'abs'] },
    highknees:   { p: ['quads', 'calves'], s: ['abs', 'glutes'] },
    march:       { p: ['quads'], s: ['calves', 'glutes', 'abs'] },
    mclimb:      { p: ['abs', 'shoulders'], s: ['quads', 'triceps'] },
    plank:       { p: ['abs'], s: ['shoulders', 'glutes', 'lowerback'] },
    burpee:      { p: ['quads', 'chest', 'shoulders'], s: ['glutes', 'triceps', 'abs', 'calves'] },
    crunch:      { p: ['abs'], s: [] },
    bridge:      { p: ['glutes', 'hamstrings'], s: ['lowerback', 'abs'] },
    legraise:    { p: ['abs'], s: ['quads'] },
    dip:         { p: ['triceps'], s: ['shoulders', 'chest'] },
    curl:        { p: ['biceps'], s: ['forearms'] },
    press:       { p: ['shoulders'], s: ['triceps', 'abs'] },
    lateral:     { p: ['shoulders'], s: ['forearms'] },
    bench:       { p: ['chest'], s: ['triceps', 'shoulders'] },
    deadlift:    { p: ['hamstrings', 'glutes', 'lowerback'], s: ['back', 'quads', 'forearms'] },
    rdl:         { p: ['hamstrings', 'glutes'], s: ['lowerback', 'forearms'] },
    row:         { p: ['back'], s: ['biceps', 'forearms', 'lowerback'] },
    pulldown:    { p: ['back'], s: ['biceps', 'forearms', 'shoulders'] },
    boxing:      { p: ['shoulders', 'abs'], s: ['triceps', 'calves', 'chest'] },
    wallsit:     { p: ['quads'], s: ['glutes', 'calves'] },
    superman:    { p: ['lowerback', 'glutes'], s: ['hamstrings', 'back', 'shoulders'], flip: -1 },
    calf:        { p: ['calves'], s: [] },
    sumo:        { p: ['quads', 'glutes'], s: ['hamstrings', 'calves'] },
    armcircles:  { p: ['shoulders'], s: ['back'] },
    twist:       { p: ['abs'], s: ['lowerback'] },
    legswing:    { p: ['hamstrings', 'glutes'], s: ['quads'] },
    quadstretch: { p: ['quads'], s: ['glutes'] },
    hamstretch:  { p: ['hamstrings', 'lowerback'], s: ['calves'] },
    calfstretch: { p: ['calves'], s: ['hamstrings'] },
    cobra:       { p: ['abs', 'lowerback'], s: ['chest', 'shoulders'], flip: -1 },
    chestopen:   { p: ['chest', 'shoulders'], s: ['back'] },
    treadmill:   { p: ['quads', 'calves', 'glutes'], s: ['hamstrings', 'abs'] },
    bike:        { p: ['quads', 'glutes'], s: ['hamstrings', 'calves', 'abs'] },
    rower:       { p: ['back', 'quads', 'glutes'], s: ['biceps', 'forearms', 'abs', 'hamstrings'] },
    elliptical:  { p: ['quads', 'glutes'], s: ['shoulders', 'calves', 'hamstrings', 'abs'] },
    stair:       { p: ['quads', 'glutes', 'calves'], s: ['hamstrings', 'abs'] },
    towelrow:    { p: ['back'], s: ['biceps', 'shoulders', 'lowerback'], flip: -1 },
    invrow:      { p: ['back', 'biceps'], s: ['forearms', 'abs', 'shoulders'] },
    pikepush:    { p: ['shoulders', 'triceps'], s: ['chest', 'abs'] },
    proneytw:    { p: ['back', 'shoulders'], s: ['lowerback'], flip: -1 },
    splitsquat:  { p: ['quads', 'glutes'], s: ['hamstrings', 'calves', 'abs'] },
    singlebridge:{ p: ['glutes', 'hamstrings'], s: ['lowerback', 'abs'] }
  };

  const GROUP_FALLBACK = {
    upper:    { p: ['chest', 'shoulders'], s: ['triceps', 'biceps'] },
    legs:     { p: ['quads', 'glutes'], s: ['hamstrings', 'calves'] },
    core:     { p: ['abs'], s: ['lowerback'] },
    cardio:   { p: ['quads', 'calves'], s: ['shoulders', 'abs'] },
    mobility: { p: ['shoulders', 'back'], s: ['hamstrings'] }
  };

  function musclesFor(animKey, groupFallback) {
    if (ANIM_MUSCLES[animKey]) return ANIM_MUSCLES[animKey];
    if (groupFallback && GROUP_FALLBACK[groupFallback]) return GROUP_FALLBACK[groupFallback];
    return { p: ['quads', 'glutes'], s: ['abs'] };
  }

  function label(muscleKey, lang) {
    const entry = MUSCLE_LABELS[muscleKey];
    if (!entry) return muscleKey;
    return lang === 'fr' ? entry.fr : entry.en;
  }

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  const f1 = (v) => (Number.isFinite(v) ? v : 0).toFixed(1);

  // Reusable scratch object to avoid per-frame allocations
  const V = { dx: 0, dy: 0, len: 1, ux: 0, uy: 1, nx: 1, ny: 0 };
  function vec(ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    V.dx = dx; V.dy = dy;
    if (len < 0.001) {
      V.len = 0.001; V.ux = 0; V.uy = 1; V.nx = 1; V.ny = 0;
    } else {
      V.len = len; V.ux = dx / len; V.uy = dy / len; V.nx = V.uy; V.ny = -V.ux;
    }
    return V;
  }

  // Smooth sculpted closed limb contour using exact quadratic mid-belly control points
  function taperPath(ax, ay, bx, by, w0p, wmp, w1p, w0n, wmn, w1n, midT, capA, capB) {
    vec(ax, ay, bx, by);
    const ux = V.ux, uy = V.uy, nx = V.nx, ny = V.ny;
    const len = V.len;
    const t = midT != null ? midT : 0.45;
    const ca = capA != null ? capA : 3;
    const cb = capB != null ? capB : 2.5;
    const cpx = 2 * wmp - 0.5 * (w0p + w1p);
    const cnx = 2 * wmn - 0.5 * (w0n + w1n);

    const aPx = ax + nx * w0p, aPy = ay + ny * w0p;
    const aNx = ax - nx * w0n, aNy = ay - ny * w0n;
    const bPx = bx + nx * w1p, bPy = by + ny * w1p;
    const bNx = bx - nx * w1n, bNy = by - ny * w1n;

    const mX = ax + ux * (len * t), mY = ay + uy * (len * t);
    const mPx = mX + nx * cpx, mPy = mY + ny * cpx;
    const mNx = mX - nx * cnx, mNy = mY - ny * cnx;

    const cAx = ax - ux * ca + nx * ((w0p - w0n) * 0.35), cAy = ay - uy * ca + ny * ((w0p - w0n) * 0.35);
    const cBx = bx + ux * cb + nx * ((w1p - w1n) * 0.35), cBy = by + uy * cb + ny * ((w1p - w1n) * 0.35);

    return 'M' + f1(aPx) + ',' + f1(aPy) +
      ' Q' + f1(mPx) + ',' + f1(mPy) + ' ' + f1(bPx) + ',' + f1(bPy) +
      ' Q' + f1(cBx) + ',' + f1(cBy) + ' ' + f1(bNx) + ',' + f1(bNy) +
      ' Q' + f1(mNx) + ',' + f1(mNy) + ' ' + f1(aNx) + ',' + f1(aNy) +
      ' Q' + f1(cAx) + ',' + f1(cAy) + ' ' + f1(aPx) + ',' + f1(aPy) + ' Z';
  }

  // Sculpted almond/teardrop muscle overlay sitting inside a segment on anterior (+1) or posterior (-1) side
  function bellyPath(ax, ay, bx, by, t0, t1, sideSign, peakW, midT, baseInset) {
    vec(ax, ay, bx, by);
    const ux = V.ux, uy = V.uy;
    const nx = V.nx * sideSign, ny = V.ny * sideSign;
    const len = V.len;
    const mt = midT != null ? midT : (t0 + t1) * 0.5;
    const bi = baseInset != null ? baseInset : 0.4;

    const p0x = ax + ux * (len * t0) + nx * (bi + 0.3);
    const p0y = ay + uy * (len * t0) + ny * (bi + 0.3);
    const p1x = ax + ux * (len * t1) + nx * (bi + 0.2);
    const p1y = ay + uy * (len * t1) + ny * (bi + 0.2);

    const cmx = ax + ux * (len * mt);
    const cmy = ay + uy * (len * mt);
    const outX = cmx + nx * (peakW * 1.45);
    const outY = cmy + ny * (peakW * 1.45);
    const inX = cmx + nx * (bi - 1.1);
    const inY = cmy + ny * (bi - 1.1);

    return 'M' + f1(p0x) + ',' + f1(p0y) +
      ' Q' + f1(outX) + ',' + f1(outY) + ' ' + f1(p1x) + ',' + f1(p1y) +
      ' Q' + f1(inX) + ',' + f1(inY) + ' ' + f1(p0x) + ',' + f1(p0y) + ' Z';
  }

  // Sculpted side-view athletic torso contour (chest curve, tapered waist, scapula sweep, glute profile)
  function sideTorsoPath(nx, ny, px, py, flip) {
    vec(nx, ny, px, py);
    const ux = V.ux, uy = V.uy;
    const fnx = V.nx * flip, fny = V.ny * flip;
    const L = V.len;
    const pt = (t, off) => f1(nx + ux * (L * t) + fnx * off) + ',' + f1(ny + uy * (L * t) + fny * off);

    return 'M' + pt(-0.04, 5.2) +
      ' C' + pt(0.14, 11.4) + ' ' + pt(0.32, 11.8) + ' ' + pt(0.42, 8.8) +
      ' C' + pt(0.58, 7.2) + ' ' + pt(0.76, 8.2) + ' ' + pt(0.95, 7.8) +
      ' Q' + pt(1.13, 0.8) + ' ' + pt(1.03, -8.8) +
      ' C' + pt(0.92, -13.2) + ' ' + pt(0.72, -10.8) + ' ' + pt(0.58, -7.2) +
      ' C' + pt(0.38, -10.2) + ' ' + pt(0.14, -10.8) + ' ' + pt(-0.04, -5.8) +
      ' Q' + pt(-0.11, -0.2) + ' ' + pt(-0.04, 5.2) + ' Z';
  }

  // Sculpted front-view V-tapered athletic torso contour
  function frontTorsoPath(nx, ny, px, py) {
    vec(nx, ny, px, py);
    const ux = V.ux, uy = V.uy, rx = V.nx, ry = V.ny;
    const L = V.len;
    const pt = (t, w) => f1(nx + ux * (L * t) + rx * w) + ',' + f1(ny + uy * (L * t) + ry * w);

    return 'M' + pt(-0.06, -5.2) +
      ' Q' + pt(0.02, -11.5) + ' ' + pt(0.12, -15.6) +
      ' C' + pt(0.32, -14.8) + ' ' + pt(0.52, -11.2) + ' ' + pt(0.68, -9.8) +
      ' C' + pt(0.82, -9.2) + ' ' + pt(0.92, -10.8) + ' ' + pt(1.02, -11.2) +
      ' Q' + pt(1.16, 0) + ' ' + pt(1.02, 11.2) +
      ' C' + pt(0.92, 10.8) + ' ' + pt(0.82, 9.2) + ' ' + pt(0.68, 9.8) +
      ' C' + pt(0.52, 11.2) + ' ' + pt(0.32, 14.8) + ' ' + pt(0.12, 15.6) +
      ' Q' + pt(0.02, 11.5) + ' ' + pt(-0.06, 5.2) +
      ' Q' + pt(-0.11, 0) + ' ' + pt(-0.06, -5.2) + ' Z';
  }

  // Athletic foot silhouette extending toward anterior (+flip)
  function footPath(kx, ky, fx, fy, flip, scale) {
    vec(kx, ky, fx, fy);
    const ux = V.ux, uy = V.uy;
    const nx = V.nx * flip, ny = V.ny * flip;
    const s = scale || 1;
    const hx = fx - nx * (3.0 * s) + ux * (1.2 * s);
    const hy = fy - ny * (3.0 * s) + uy * (1.2 * s);
    const ax = fx - ux * (3.2 * s) + nx * (1.8 * s);
    const ay = fy - uy * (3.2 * s) + ny * (1.8 * s);
    const tx = fx + nx * (8.8 * s) + ux * (1.5 * s);
    const ty = fy + ny * (8.8 * s) + uy * (1.5 * s);
    const bx = fx + nx * (6.2 * s) + ux * (3.2 * s);
    const by = fy + ny * (6.2 * s) + uy * (3.2 * s);
    return 'M' + f1(hx) + ',' + f1(hy) +
      ' Q' + f1(ax - nx * (2.6 * s)) + ',' + f1(ay - ny * (2.6 * s)) + ' ' + f1(ax) + ',' + f1(ay) +
      ' Q' + f1(fx + nx * (5.2 * s) - ux * (1.6 * s)) + ',' + f1(fy + ny * (5.2 * s) - uy * (1.6 * s)) + ' ' + f1(tx) + ',' + f1(ty) +
      ' Q' + f1(tx + ux * (2.0 * s)) + ',' + f1(ty + uy * (2.0 * s)) + ' ' + f1(bx) + ',' + f1(by) +
      ' L' + f1(hx + ux * (1.4 * s)) + ',' + f1(hy + uy * (1.4 * s)) + ' Z';
  }

  // Front-view bilateral oval foot pad
  function frontFootTransform(fx, fy, side) {
    return 'translate(' + f1(fx + side * 2.2) + ',' + f1(fy + 1.5) + ') rotate(' + (side * -6) + ')';
  }

  // Neck path between head and neck joint
  function neckPath(hx, hy, nx, ny, w) {
    return taperPath(hx, hy, nx, ny, w, w * 0.96, w * 1.12, w, w * 0.96, w * 1.12, 0.5, 0, 2.2);
  }

  // Sculpted pectoral plate inside front-view torso
  function pecPath(nx, ny, px, py, side) {
    vec(nx, ny, px, py);
    const ux = V.ux, uy = V.uy, rx = V.nx * side, ry = V.ny * side;
    const L = V.len;
    const pt = (t, w) => f1(nx + ux * (L * t) + rx * w) + ',' + f1(ny + uy * (L * t) + ry * w);
    return 'M' + pt(0.11, 1.3) +
      ' Q' + pt(0.08, 7.6) + ' ' + pt(0.16, 12.6) +
      ' Q' + pt(0.32, 12.2) + ' ' + pt(0.39, 7.6) +
      ' Q' + pt(0.42, 3.0) + ' ' + pt(0.36, 1.3) + ' Z';
  }

  // Sculpted lat wing inside front-view torso
  function latPath(nx, ny, px, py, side) {
    vec(nx, ny, px, py);
    const ux = V.ux, uy = V.uy, rx = V.nx * side, ry = V.ny * side;
    const L = V.len;
    const pt = (t, w) => f1(nx + ux * (L * t) + rx * w) + ',' + f1(ny + uy * (L * t) + ry * w);
    return 'M' + pt(0.24, 13.8) +
      ' Q' + pt(0.44, 12.0) + ' ' + pt(0.68, 8.9) +
      ' Q' + pt(0.56, 6.2) + ' ' + pt(0.38, 9.6) +
      ' Q' + pt(0.26, 11.4) + ' ' + pt(0.24, 13.8) + ' Z';
  }

  // Sculpted oblique band inside front-view torso (lowerback/core wrap)
  function obliquePath(nx, ny, px, py, side) {
    vec(nx, ny, px, py);
    const ux = V.ux, uy = V.uy, rx = V.nx * side, ry = V.ny * side;
    const L = V.len;
    const pt = (t, w) => f1(nx + ux * (L * t) + rx * w) + ',' + f1(ny + uy * (L * t) + ry * w);
    return 'M' + pt(0.56, 9.2) +
      ' Q' + pt(0.74, 8.6) + ' ' + pt(0.92, 9.0) +
      ' Q' + pt(0.84, 5.2) + ' ' + pt(0.62, 5.6) + ' Z';
  }

  // Sculpted central abs column inside front-view torso
  function absFrontPath(nx, ny, px, py) {
    vec(nx, ny, px, py);
    const ux = V.ux, uy = V.uy, rx = V.nx, ry = V.ny;
    const L = V.len;
    const pt = (t, w) => f1(nx + ux * (L * t) + rx * w) + ',' + f1(ny + uy * (L * t) + ry * w);
    return 'M' + pt(0.42, -4.8) +
      ' Q' + pt(0.40, 0) + ' ' + pt(0.42, 4.8) +
      ' Q' + pt(0.66, 4.6) + ' ' + pt(0.89, 3.6) +
      ' Q' + pt(0.94, 0) + ' ' + pt(0.89, -3.6) +
      ' Q' + pt(0.66, -4.6) + ' ' + pt(0.42, -4.8) + ' Z';
  }

  // Front-view inner/outer hip glute highlight
  function gluteFrontPath(px, py, kx, ky, side) {
    vec(px, py, kx, ky);
    const ux = V.ux, uy = V.uy, rx = V.nx * side, ry = V.ny * side;
    const pt = (d, w) => f1(px + ux * d + rx * w) + ',' + f1(py + uy * d + ry * w);
    return 'M' + pt(-2, 3.2) +
      ' Q' + pt(3, 10.6) + ' ' + pt(11, 8.4) +
      ' Q' + pt(10, 2.2) + ' ' + pt(1, 1.4) + ' Z';
  }

  // Deltoid shoulder cap ellipse transform aligned to upper arm
  function deltTransform(sx, sy, ex, ey, sideOffset) {
    vec(sx, sy, ex, ey);
    const deg = (Math.atan2(V.uy, V.ux) * 180) / Math.PI;
    const cx = sx + V.ux * 3.8 + V.nx * (sideOffset || 0);
    const cy = sy + V.uy * 3.8 + V.ny * (sideOffset || 0);
    return 'translate(' + f1(cx) + ',' + f1(cy) + ') rotate(' + f1(deg) + ')';
  }

  // Build SVG DOM structure for an anatomical figure
  function build(svg, a, animKey, opts) {
    opts = opts || {};
    const mInfo = musclesFor(animKey, opts.group);
    const pSet = new Set(mInfo.p || []);
    const sSet = new Set(mInfo.s || []);
    const flip = mInfo.flip || 1;

    const mClass = (key, isFar) => {
      const base = isFar ? 'anat-m-far ' : 'anat-m ';
      if (pSet.has(key)) return base + 'pri';
      if (sSet.has(key)) return base + 'sec';
      return null;
    };

    const parts = { priEls: [], muscles: {}, flip };
    const track = (node, cls) => {
      if (cls && cls.indexOf('pri') > -1) parts.priEls.push(node);
      return node;
    };
    const mkPath = (cls, parent) => (cls ? track(el('path', { class: cls }, parent), cls) : null);
    const mkEll = (rx, ry, cls, parent) => (cls ? track(el('ellipse', { rx, ry, class: cls }, parent), cls) : null);

    // 1. Ground shadow
    el('ellipse', { cx: 100, cy: 182, rx: 58, ry: 5.2, class: 'anat-shadow' }, svg);

    // 2. Furniture
    if (a.prop === 'bench') {
      el('rect', { x: 40, y: 134, width: 88, height: 7.5, rx: 3.7, class: 'anat-furn' }, svg);
      el('line', { x1: 52, y1: 141.5, x2: 52, y2: 180, class: 'anat-furn-line' }, svg);
      el('line', { x1: 118, y1: 141.5, x2: 118, y2: 180, class: 'anat-furn-line' }, svg);
    } else if (a.prop === 'chair') {
      el('rect', { x: 48, y: 120, width: 38, height: 7.5, rx: 3.5, class: 'anat-furn' }, svg);
      el('line', { x1: 54, y1: 127.5, x2: 54, y2: 180, class: 'anat-furn-line' }, svg);
      el('line', { x1: 80, y1: 127.5, x2: 80, y2: 180, class: 'anat-furn-line' }, svg);
      el('line', { x1: 50, y1: 121, x2: 46, y2: 82, class: 'anat-furn-line' }, svg);
    } else if (a.prop === 'cable') {
      el('rect', { x: 78, y: 120, width: 44, height: 8.5, rx: 4.2, class: 'anat-furn' }, svg);
      el('line', { x1: 100, y1: 128.5, x2: 100, y2: 180, class: 'anat-furn-line' }, svg);
      el('circle', { cx: 100, cy: 4, r: 4, class: 'anat-furn' }, svg);
    }
    if (window.FIG && window.FIG.buildPropBack) {
      Object.assign(parts, window.FIG.buildPropBack(svg, a.prop, 'anat'));
    }

    if (a.front) {
      // Cable behind hands
      parts.cable = a.prop === 'cable' ? el('line', { class: 'anat-cable' }, svg) : null;

      // Bilateral legs
      parts.thighA = el('path', { class: 'anat-body' }, svg);
      parts.calfA = el('path', { class: 'anat-body' }, svg);
      parts.kneeA = el('circle', { r: 4.4, class: 'anat-joint' }, svg);
      parts.footA = el('ellipse', { rx: 6.4, ry: 3.1, class: 'anat-body' }, svg);

      parts.thighB = el('path', { class: 'anat-body' }, svg);
      parts.calfB = el('path', { class: 'anat-body' }, svg);
      parts.kneeB = el('circle', { r: 4.4, class: 'anat-joint' }, svg);
      parts.footB = el('ellipse', { rx: 6.4, ry: 3.1, class: 'anat-body' }, svg);

      const qC = mClass('quads', false);
      const hmC = mClass('hamstrings', false);
      const cfC = mClass('calves', false);
      const glC = mClass('glutes', false);
      if (qC) { parts.mQuadA = mkPath(qC, svg); parts.mQuadB = mkPath(qC, svg); }
      if (hmC) { parts.mHamA = mkPath(hmC, svg); parts.mHamB = mkPath(hmC, svg); }
      if (cfC) { parts.mCalfA = mkPath(cfC, svg); parts.mCalfB = mkPath(cfC, svg); }
      if (glC) { parts.mGluteA = mkPath(glC, svg); parts.mGluteB = mkPath(glC, svg); }

      // V-taper torso
      parts.torso = el('path', { class: 'anat-body' }, svg);
      const bkC = mClass('back', false);
      const lbC = mClass('lowerback', false);
      const chC = mClass('chest', false);
      const abC = mClass('abs', false);
      if (bkC) { parts.mLatA = mkPath(bkC, svg); parts.mLatB = mkPath(bkC, svg); }
      if (lbC) { parts.mOblA = mkPath(lbC, svg); parts.mOblB = mkPath(lbC, svg); }
      if (chC) { parts.mPecA = mkPath(chC, svg); parts.mPecB = mkPath(chC, svg); }
      if (abC) { parts.mAbs = mkPath(abC, svg); }
      parts.seam = el('path', { class: 'anat-seam' }, svg);

      // Neck & head
      parts.neck = el('path', { class: 'anat-body' }, svg);
      parts.head = el('ellipse', { rx: 8.6, ry: 10.6, class: 'anat-head' }, svg);

      // Bilateral arms
      parts.uArmA = el('path', { class: 'anat-body' }, svg);
      parts.fArmA = el('path', { class: 'anat-body' }, svg);
      parts.elbowA = el('circle', { r: 3.6, class: 'anat-joint' }, svg);
      parts.handA = el('circle', { r: 3.7, class: 'anat-body' }, svg);

      parts.uArmB = el('path', { class: 'anat-body' }, svg);
      parts.fArmB = el('path', { class: 'anat-body' }, svg);
      parts.elbowB = el('circle', { r: 3.6, class: 'anat-joint' }, svg);
      parts.handB = el('circle', { r: 3.7, class: 'anat-body' }, svg);

      const shC = mClass('shoulders', false);
      const biC = mClass('biceps', false);
      const trC = mClass('triceps', false);
      const faC = mClass('forearms', false);
      if (shC) { parts.mDeltA = mkEll(6.4, 5.2, shC, svg); parts.mDeltB = mkEll(6.4, 5.2, shC, svg); }
      if (biC) { parts.mBiA = mkPath(biC, svg); parts.mBiB = mkPath(biC, svg); }
      if (trC) { parts.mTriA = mkPath(trC, svg); parts.mTriB = mkPath(trC, svg); }
      if (faC) { parts.mForeA = mkPath(faC, svg); parts.mForeB = mkPath(faC, svg); }
    } else {
      // Side view — far arm & far leg recessed behind torso
      parts.uArmA = el('path', { class: 'anat-far' }, svg);
      parts.fArmA = el('path', { class: 'anat-far' }, svg);
      parts.elbowA = el('circle', { r: 3.4, class: 'anat-joint-far' }, svg);
      parts.handA = el('circle', { r: 3.3, class: 'anat-far' }, svg);

      parts.thighA = el('path', { class: 'anat-far' }, svg);
      parts.calfA = el('path', { class: 'anat-far' }, svg);
      parts.kneeA = el('circle', { r: 4.1, class: 'anat-joint-far' }, svg);
      parts.footA = el('path', { class: 'anat-far' }, svg);

      const qF = mClass('quads', true);
      const hmF = mClass('hamstrings', true);
      const cfF = mClass('calves', true);
      if (qF) parts.mQuadFar = mkPath(qF, svg);
      if (hmF) parts.mHamFar = mkPath(hmF, svg);
      if (cfF) parts.mCalfFar = mkPath(cfF, svg);

      // Torso silhouette + active torso muscle overlays
      parts.torso = el('path', { class: 'anat-body' }, svg);
      parts.mBack = mkPath(mClass('back', false), svg);
      parts.mLowBack = mkPath(mClass('lowerback', false), svg);
      parts.mChest = mkPath(mClass('chest', false), svg);
      parts.mAbs = mkPath(mClass('abs', false), svg);
      parts.mGlutes = mkPath(mClass('glutes', false), svg);
      parts.seam = el('path', { class: 'anat-seam' }, svg);

      // Neck & oriented athletic head
      parts.neck = el('path', { class: 'anat-body' }, svg);
      parts.head = el('ellipse', { rx: 8.4, ry: 10.4, class: 'anat-head' }, svg);

      // Near leg + active leg muscle overlays
      parts.thighB = el('path', { class: 'anat-body' }, svg);
      parts.calfB = el('path', { class: 'anat-body' }, svg);
      parts.kneeB = el('circle', { r: 4.5, class: 'anat-joint' }, svg);
      parts.footB = el('path', { class: 'anat-body' }, svg);
      parts.mQuadB = mkPath(mClass('quads', false), svg);
      parts.mHamB = mkPath(mClass('hamstrings', false), svg);
      parts.mCalfB = mkPath(mClass('calves', false), svg);

      // Near arm + active arm muscle overlays
      parts.uArmB = el('path', { class: 'anat-body' }, svg);
      parts.fArmB = el('path', { class: 'anat-body' }, svg);
      parts.elbowB = el('circle', { r: 3.6, class: 'anat-joint' }, svg);
      parts.handB = el('circle', { r: 3.6, class: 'anat-body' }, svg);
      parts.mDeltB = mkEll(6.4, 5.2, mClass('shoulders', false), svg);
      parts.mBiB = mkPath(mClass('biceps', false), svg);
      parts.mTriB = mkPath(mClass('triceps', false), svg);
      parts.mForeB = mkPath(mClass('forearms', false), svg);
    }

    // 3. Props on top of hands
    if (a.prop === 'db' || a.prop === 'dbChest') {
      parts.dbA = el('rect', { width: 15, height: 7.5, rx: 2.5, class: 'anat-prop' + (a.front ? '' : ' anat-prop-far') }, svg);
      parts.dbB = el('rect', { width: 15, height: 7.5, rx: 2.5, class: 'anat-prop' }, svg);
    } else if (a.prop === 'bar') {
      parts.plate = el('circle', { r: 14, class: 'anat-plate' }, svg);
      parts.hub = el('circle', { r: 3.2, class: 'anat-prop' }, svg);
    } else if (a.prop === 'bench') {
      parts.plate = el('circle', { r: 13, class: 'anat-plate' }, svg);
      parts.hub = el('circle', { r: 3.2, class: 'anat-prop' }, svg);
    } else if (a.prop === 'cable') {
      parts.bar = el('line', { class: 'anat-bar' }, svg);
    }
    if (window.FIG && window.FIG.buildPropFront) {
      Object.assign(parts, window.FIG.buildPropFront(svg, a.prop, 'anat'));
    }

    return parts;
  }

  function draw(f, p, k) {
    const { parts, a } = f;
    const hx = p[0], hy = p[1], nx = p[2], ny = p[3], px = p[4], py = p[5];
    const flip = parts.flip || 1;
    const pulse = (0.78 + 0.22 * Math.sin((k || 0) * Math.PI)).toFixed(3);

    for (let i = 0; i < parts.priEls.length; i++) {
      parts.priEls[i].setAttribute('fill-opacity', pulse);
    }

    // Head angle aligned to neck->head vector
    vec(nx, ny, hx, hy);
    const hDeg = (Math.atan2(V.uy, V.ux) * 180) / Math.PI + 90;

    if (a.front) {
      const sAx = nx - 13.5, sAy = ny + 4.5, sBx = nx + 13.5, sBy = ny + 4.5;
      const hAx = px - 6.6, hAy = py, hBx = px + 6.6, hBy = py;

      parts.neck.setAttribute('d', neckPath(hx, hy, nx, ny, 4.4));
      parts.head.setAttribute('cx', f1(hx));
      parts.head.setAttribute('cy', f1(hy));
      parts.head.setAttribute('transform', 'rotate(' + f1(hDeg) + ' ' + f1(hx) + ' ' + f1(hy) + ')');

      parts.torso.setAttribute('d', frontTorsoPath(nx, ny, px, py));
      // Subtle center-chest hairline seam
      vec(nx, ny, px, py);
      parts.seam.setAttribute('d', 'M' + f1(nx + V.ux * V.len * 0.14) + ',' + f1(ny + V.uy * V.len * 0.14) + ' L' + f1(nx + V.ux * V.len * 0.36) + ',' + f1(ny + V.uy * V.len * 0.36));

      if (parts.mLatA) { parts.mLatA.setAttribute('d', latPath(nx, ny, px, py, -1)); parts.mLatB.setAttribute('d', latPath(nx, ny, px, py, 1)); }
      if (parts.mOblA) { parts.mOblA.setAttribute('d', obliquePath(nx, ny, px, py, -1)); parts.mOblB.setAttribute('d', obliquePath(nx, ny, px, py, 1)); }
      if (parts.mPecA) { parts.mPecA.setAttribute('d', pecPath(nx, ny, px, py, -1)); parts.mPecB.setAttribute('d', pecPath(nx, ny, px, py, 1)); }
      if (parts.mAbs) parts.mAbs.setAttribute('d', absFrontPath(nx, ny, px, py));

      // Legs
      parts.thighA.setAttribute('d', taperPath(hAx, hAy, p[14], p[15], 6.4, 7.6, 5.2, 6.2, 7.0, 5.0, 0.42, 3.8, 2.2));
      parts.calfA.setAttribute('d', taperPath(p[14], p[15], p[16], p[17], 4.8, 5.9, 3.1, 4.7, 5.2, 3.1, 0.36, 2.0, 2.0));
      parts.kneeA.setAttribute('cx', f1(p[14])); parts.kneeA.setAttribute('cy', f1(p[15]));
      parts.footA.setAttribute('transform', frontFootTransform(p[16], p[17], -1));

      parts.thighB.setAttribute('d', taperPath(hBx, hBy, p[18], p[19], 6.2, 7.0, 5.0, 6.4, 7.6, 5.2, 0.42, 3.8, 2.2));
      parts.calfB.setAttribute('d', taperPath(p[18], p[19], p[20], p[21], 4.7, 5.2, 3.1, 4.8, 5.9, 3.1, 0.36, 2.0, 2.0));
      parts.kneeB.setAttribute('cx', f1(p[18])); parts.kneeB.setAttribute('cy', f1(p[19]));
      parts.footB.setAttribute('transform', frontFootTransform(p[20], p[21], 1));

      if (parts.mQuadA) {
        parts.mQuadA.setAttribute('d', bellyPath(hAx, hAy, p[14], p[15], 0.14, 0.86, 1, 5.0, 0.46, -1.2));
        parts.mQuadB.setAttribute('d', bellyPath(hBx, hBy, p[18], p[19], 0.14, 0.86, -1, 5.0, 0.46, -1.2));
      }
      if (parts.mHamA) {
        parts.mHamA.setAttribute('d', bellyPath(hAx, hAy, p[14], p[15], 0.22, 0.82, -1, 3.8, 0.5, -1.0));
        parts.mHamB.setAttribute('d', bellyPath(hBx, hBy, p[18], p[19], 0.22, 0.82, 1, 3.8, 0.5, -1.0));
      }
      if (parts.mCalfA) {
        parts.mCalfA.setAttribute('d', bellyPath(p[14], p[15], p[16], p[17], 0.12, 0.68, 1, 4.1, 0.36, -0.8));
        parts.mCalfB.setAttribute('d', bellyPath(p[18], p[19], p[20], p[21], 0.12, 0.68, -1, 4.1, 0.36, -0.8));
      }
      if (parts.mGluteA) {
        parts.mGluteA.setAttribute('d', gluteFrontPath(px, py, p[14], p[15], -1));
        parts.mGluteB.setAttribute('d', gluteFrontPath(px, py, p[18], p[19], 1));
      }

      // Arms
      parts.uArmA.setAttribute('d', taperPath(sAx, sAy, p[6], p[7], 5.6, 5.4, 3.9, 5.2, 4.9, 3.7, 0.42, 3.4, 1.8));
      parts.fArmA.setAttribute('d', taperPath(p[6], p[7], p[8], p[9], 3.7, 4.3, 2.7, 3.6, 4.1, 2.6, 0.34, 1.6, 1.8));
      parts.elbowA.setAttribute('cx', f1(p[6])); parts.elbowA.setAttribute('cy', f1(p[7]));
      parts.handA.setAttribute('cx', f1(p[8])); parts.handA.setAttribute('cy', f1(p[9]));

      parts.uArmB.setAttribute('d', taperPath(sBx, sBy, p[10], p[11], 5.2, 4.9, 3.7, 5.6, 5.4, 3.9, 0.42, 3.4, 1.8));
      parts.fArmB.setAttribute('d', taperPath(p[10], p[11], p[12], p[13], 3.6, 4.1, 2.6, 3.7, 4.3, 2.7, 0.34, 1.6, 1.8));
      parts.elbowB.setAttribute('cx', f1(p[10])); parts.elbowB.setAttribute('cy', f1(p[11]));
      parts.handB.setAttribute('cx', f1(p[12])); parts.handB.setAttribute('cy', f1(p[13]));

      if (parts.mDeltA) {
        parts.mDeltA.setAttribute('transform', deltTransform(sAx, sAy, p[6], p[7], -0.8));
        parts.mDeltB.setAttribute('transform', deltTransform(sBx, sBy, p[10], p[11], 0.8));
      }
      if (parts.mBiA) {
        parts.mBiA.setAttribute('d', bellyPath(sAx, sAy, p[6], p[7], 0.24, 0.84, -1, 3.3, 0.52, -0.8));
        parts.mBiB.setAttribute('d', bellyPath(sBx, sBy, p[10], p[11], 0.24, 0.84, 1, 3.3, 0.52, -0.8));
      }
      if (parts.mTriA) {
        parts.mTriA.setAttribute('d', bellyPath(sAx, sAy, p[6], p[7], 0.2, 0.78, 1, 3.1, 0.48, -0.8));
        parts.mTriB.setAttribute('d', bellyPath(sBx, sBy, p[10], p[11], 0.2, 0.78, -1, 3.1, 0.48, -0.8));
      }
      if (parts.mForeA) {
        parts.mForeA.setAttribute('d', bellyPath(p[6], p[7], p[8], p[9], 0.14, 0.72, 1, 2.8, 0.38, -0.6));
        parts.mForeB.setAttribute('d', bellyPath(p[10], p[11], p[12], p[13], 0.14, 0.72, -1, 2.8, 0.38, -0.6));
      }
    } else {
      // Side view
      parts.neck.setAttribute('d', neckPath(hx, hy, nx, ny, 4.3));
      parts.head.setAttribute('cx', f1(hx));
      parts.head.setAttribute('cy', f1(hy));
      parts.head.setAttribute('transform', 'rotate(' + f1(hDeg) + ' ' + f1(hx) + ' ' + f1(hy) + ')');

      // Far arm & far leg
      parts.uArmA.setAttribute('d', taperPath(nx, ny + 1, p[6], p[7], 4.6, 4.9, 3.5, 4.4, 4.8, 3.5, 0.42, 3.0, 1.8));
      parts.fArmA.setAttribute('d', taperPath(p[6], p[7], p[8], p[9], 3.4, 3.9, 2.4, 3.3, 3.5, 2.3, 0.35, 1.6, 1.6));
      parts.elbowA.setAttribute('cx', f1(p[6])); parts.elbowA.setAttribute('cy', f1(p[7]));
      parts.handA.setAttribute('cx', f1(p[8])); parts.handA.setAttribute('cy', f1(p[9]));

      parts.thighA.setAttribute('d', taperPath(px, py, p[14], p[15], 6.4, 7.6, 4.6, 6.8, 7.2, 4.4, 0.42, 4.2, 2.2));
      parts.calfA.setAttribute('d', taperPath(p[14], p[15], p[16], p[17], 4.2, 4.4, 2.9, 4.2, 6.2, 2.9, 0.35, 2.0, 2.0));
      parts.kneeA.setAttribute('cx', f1(p[14])); parts.kneeA.setAttribute('cy', f1(p[15]));
      parts.footA.setAttribute('d', footPath(p[14], p[15], p[16], p[17], flip, 0.94));

      if (parts.mQuadFar) parts.mQuadFar.setAttribute('d', bellyPath(px, py, p[14], p[15], 0.16, 0.84, flip, 4.5, 0.46, 0.3));
      if (parts.mHamFar) parts.mHamFar.setAttribute('d', bellyPath(px, py, p[14], p[15], 0.18, 0.82, -flip, 4.2, 0.48, 0.3));
      if (parts.mCalfFar) parts.mCalfFar.setAttribute('d', bellyPath(p[14], p[15], p[16], p[17], 0.1, 0.65, -flip, 3.8, 0.35, 0.3));

      // Torso & active torso muscles
      parts.torso.setAttribute('d', sideTorsoPath(nx, ny, px, py, flip));
      vec(nx, ny, px, py);
      parts.seam.setAttribute('d', 'M' + f1(nx + V.ux * V.len * 0.24 + V.nx * flip * 2.2) + ',' + f1(ny + V.uy * V.len * 0.24 + V.ny * flip * 2.2) +
        ' Q' + f1(nx + V.ux * V.len * 0.56 + V.nx * flip * 0.6) + ',' + f1(ny + V.uy * V.len * 0.56 + V.ny * flip * 0.6) +
        ' ' + f1(nx + V.ux * V.len * 0.82 + V.nx * flip * 1.4) + ',' + f1(ny + V.uy * V.len * 0.82 + V.ny * flip * 1.4));

      if (parts.mChest) parts.mChest.setAttribute('d', bellyPath(nx, ny, px, py, 0.08, 0.42, flip, 6.2, 0.24, 1.4));
      if (parts.mAbs) parts.mAbs.setAttribute('d', bellyPath(nx, ny, px, py, 0.42, 0.9, flip, 4.4, 0.65, 1.0));
      if (parts.mBack) parts.mBack.setAttribute('d', bellyPath(nx, ny, px, py, 0.06, 0.56, -flip, 5.8, 0.28, 0.8));
      if (parts.mLowBack) parts.mLowBack.setAttribute('d', bellyPath(nx, ny, px, py, 0.52, 0.86, -flip, 4.4, 0.68, 0.6));
      if (parts.mGlutes) parts.mGlutes.setAttribute('d', bellyPath(nx, ny, px, py, 0.72, 1.07, -flip, 6.8, 0.9, 1.2));

      // Near leg & active leg muscles
      parts.thighB.setAttribute('d', taperPath(px, py, p[18], p[19], 6.8, 8.2, 4.8, 7.2, 7.6, 4.7, 0.42, 4.4, 2.4));
      parts.calfB.setAttribute('d', taperPath(p[18], p[19], p[20], p[21], 4.4, 4.5, 3.0, 4.4, 6.6, 3.0, 0.35, 2.2, 2.2));
      parts.kneeB.setAttribute('cx', f1(p[18])); parts.kneeB.setAttribute('cy', f1(p[19]));
      parts.footB.setAttribute('d', footPath(p[18], p[19], p[20], p[21], flip, 1.0));

      if (parts.mQuadB) parts.mQuadB.setAttribute('d', bellyPath(px, py, p[18], p[19], 0.14, 0.86, flip, 5.1, 0.45, 0.3));
      if (parts.mHamB) parts.mHamB.setAttribute('d', bellyPath(px, py, p[18], p[19], 0.16, 0.84, -flip, 4.7, 0.48, 0.3));
      if (parts.mCalfB) parts.mCalfB.setAttribute('d', bellyPath(p[18], p[19], p[20], p[21], 0.1, 0.66, -flip, 4.3, 0.34, 0.3));

      // Near arm & active arm muscles
      const sBx = nx + (p[2] - nx) * 0.0, sBy = ny + 1;
      parts.uArmB.setAttribute('d', taperPath(sBx, sBy, p[10], p[11], 5.1, 5.5, 3.8, 4.8, 5.3, 3.8, 0.42, 3.4, 2.0));
      parts.fArmB.setAttribute('d', taperPath(p[10], p[11], p[12], p[13], 3.7, 4.3, 2.6, 3.6, 3.8, 2.5, 0.35, 1.8, 1.8));
      parts.elbowB.setAttribute('cx', f1(p[10])); parts.elbowB.setAttribute('cy', f1(p[11]));
      parts.handB.setAttribute('cx', f1(p[12])); parts.handB.setAttribute('cy', f1(p[13]));

      if (parts.mDeltB) parts.mDeltB.setAttribute('transform', deltTransform(sBx, sBy, p[10], p[11], 0));
      if (parts.mBiB) parts.mBiB.setAttribute('d', bellyPath(sBx, sBy, p[10], p[11], 0.24, 0.82, flip, 3.4, 0.5, 0.2));
      if (parts.mTriB) parts.mTriB.setAttribute('d', bellyPath(sBx, sBy, p[10], p[11], 0.2, 0.78, -flip, 3.3, 0.48, 0.2));
      if (parts.mForeB) parts.mForeB.setAttribute('d', bellyPath(p[10], p[11], p[12], p[13], 0.14, 0.72, flip, 2.9, 0.36, 0.2));
    }

    // Props
    if (parts.dbA) {
      parts.dbA.setAttribute('x', f1(p[8] - 7.5)); parts.dbA.setAttribute('y', f1(p[9] - 3.75));
      parts.dbB.setAttribute('x', f1(p[12] - 7.5)); parts.dbB.setAttribute('y', f1(p[13] - 3.75));
    }
    if (parts.plate) {
      parts.plate.setAttribute('cx', f1(p[12])); parts.plate.setAttribute('cy', f1(p[13]));
      parts.hub.setAttribute('cx', f1(p[12])); parts.hub.setAttribute('cy', f1(p[13]));
    }
    if (parts.bar) {
      const y = f1((p[9] + p[13]) / 2);
      parts.bar.setAttribute('x1', f1(p[8] - 14)); parts.bar.setAttribute('y1', y);
      parts.bar.setAttribute('x2', f1(p[12] + 14)); parts.bar.setAttribute('y2', y);
      if (parts.cable) {
        parts.cable.setAttribute('x1', 100); parts.cable.setAttribute('y1', 4);
        parts.cable.setAttribute('x2', 100); parts.cable.setAttribute('y2', y);
      }
    }
    if (window.FIG && window.FIG.drawProp) {
      window.FIG.drawProp(parts, a.prop, p, f.rawPhase || 0);
    }
  }

  window.ANATOMY = {
    MUSCLE_LABELS,
    ANIM_MUSCLES,
    musclesFor,
    label,
    build,
    draw
  };
})();

/* My Health Sport — animated exercise figures (pose interpolation on SVG) */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';

  // Pose = flat array of 11 joints [x,y]:
  // head, neck, pelvis, farElbow, farHand, nearElbow, nearHand, farKnee, farFoot, nearKnee, nearFoot
  const STAND = [100, 36, 100, 54, 100, 106, 98, 80, 98, 104, 102, 80, 104, 104, 98, 143, 96, 180, 102, 143, 104, 180];
  const FSTAND = [100, 36, 100, 54, 100, 106, 86, 82, 84, 104, 114, 82, 116, 104, 95, 143, 93, 180, 105, 143, 107, 180];

  const SQ_UP = [100, 36, 100, 54, 100, 106, 118, 60, 136, 62, 120, 58, 138, 60, 98, 143, 96, 180, 102, 143, 104, 180];
  const SQ_DOWN = [112, 74, 104, 90, 82, 134, 124, 94, 142, 94, 126, 92, 144, 92, 118, 146, 98, 180, 122, 148, 104, 180];
  const JUMP = [100, 22, 100, 40, 100, 92, 94, 62, 88, 84, 96, 62, 90, 84, 98, 129, 96, 164, 102, 129, 104, 164];
  const GSQ_UP = [100, 36, 100, 54, 100, 106, 110, 76, 112, 64, 112, 76, 114, 64, 98, 143, 96, 180, 102, 143, 104, 180];
  const GSQ_DOWN = [112, 74, 104, 90, 82, 134, 118, 110, 124, 98, 120, 110, 126, 98, 118, 146, 98, 180, 122, 148, 104, 180];

  const PU_UP = [150, 118, 136, 128, 88, 152, 134, 152, 136, 178, 138, 152, 140, 178, 62, 166, 38, 176, 64, 166, 40, 176];
  const PU_DOWN = [150, 146, 136, 156, 88, 166, 112, 160, 136, 178, 114, 160, 140, 178, 62, 172, 38, 176, 64, 172, 40, 176];

  const LU_UP = [100, 36, 100, 54, 100, 106, 88, 84, 96, 104, 112, 84, 104, 104, 98, 143, 96, 180, 102, 143, 104, 180];
  const LU_DOWN = [100, 62, 100, 80, 100, 130, 88, 110, 96, 130, 112, 110, 104, 130, 80, 160, 62, 178, 132, 140, 132, 180];
  const LUD_DOWN = [100, 62, 100, 80, 100, 130, 100, 106, 100, 130, 102, 106, 104, 130, 80, 160, 62, 178, 132, 140, 132, 180];

  const JJ_IN = FSTAND;
  const JJ_OUT = [100, 34, 100, 52, 100, 104, 80, 34, 72, 12, 120, 34, 128, 12, 86, 142, 76, 180, 114, 142, 124, 180];

  const HK_A = [100, 34, 100, 52, 100, 104, 112, 70, 128, 56, 88, 76, 84, 96, 98, 141, 96, 178, 124, 98, 122, 134];
  const HK_B = [100, 34, 100, 52, 100, 104, 88, 76, 84, 96, 112, 70, 128, 56, 124, 98, 122, 134, 102, 141, 104, 178];

  const MC_A = [150, 118, 136, 128, 88, 150, 134, 152, 136, 178, 138, 152, 140, 178, 62, 164, 38, 176, 118, 158, 100, 174];
  const MC_B = [150, 118, 136, 128, 88, 150, 134, 152, 136, 178, 138, 152, 140, 178, 118, 158, 100, 174, 64, 164, 40, 176];

  const PL_A = [150, 146, 134, 154, 86, 160, 134, 178, 152, 178, 136, 178, 154, 178, 62, 168, 38, 176, 64, 168, 40, 176];
  const PL_B = [150, 144, 134, 152, 86, 157, 134, 178, 152, 178, 136, 178, 154, 178, 62, 167, 38, 176, 64, 167, 40, 176];

  const BU_CROUCH = [142, 124, 128, 132, 84, 150, 126, 156, 126, 178, 130, 156, 130, 178, 114, 150, 98, 180, 116, 150, 102, 180];
  const BU_JUMP = [100, 20, 100, 38, 100, 90, 104, 20, 106, 4, 98, 20, 96, 4, 98, 127, 96, 162, 102, 127, 104, 162];

  const CR_DOWN = [58, 160, 70, 168, 108, 176, 70, 148, 60, 152, 74, 148, 62, 154, 128, 148, 146, 178, 130, 148, 150, 178];
  const CR_UP = [74, 140, 82, 154, 108, 176, 82, 134, 72, 140, 86, 134, 74, 142, 128, 148, 146, 178, 130, 148, 150, 178];

  const BR_DOWN = [50, 168, 62, 174, 104, 176, 82, 178, 104, 178, 84, 178, 106, 178, 128, 150, 144, 178, 130, 150, 148, 178];
  const BR_UP = [50, 168, 62, 174, 102, 148, 82, 178, 104, 178, 84, 178, 106, 178, 130, 140, 144, 178, 132, 140, 148, 178];

  const LR_DOWN = [50, 168, 62, 174, 104, 176, 82, 178, 100, 178, 84, 178, 102, 178, 136, 174, 166, 176, 138, 174, 168, 176];
  const LR_UP = [50, 168, 62, 174, 104, 176, 82, 178, 100, 178, 84, 178, 102, 178, 118, 146, 126, 112, 120, 146, 128, 112];

  const DIP_UP = [96, 62, 92, 80, 96, 126, 86, 100, 80, 120, 88, 100, 82, 120, 126, 140, 140, 178, 128, 140, 144, 178];
  const DIP_DOWN = [98, 86, 94, 102, 98, 148, 72, 104, 80, 120, 74, 104, 82, 120, 128, 150, 140, 178, 130, 150, 144, 178];

  const CU_DOWN = STAND;
  const CU_UP = [100, 36, 100, 54, 100, 106, 98, 80, 114, 66, 102, 80, 120, 66, 98, 143, 96, 180, 102, 143, 104, 180];

  const SP_DOWN = [100, 36, 100, 54, 100, 106, 76, 76, 76, 52, 124, 76, 124, 52, 95, 143, 93, 180, 105, 143, 107, 180];
  const SP_UP = [100, 36, 100, 54, 100, 106, 80, 36, 82, 12, 120, 36, 118, 12, 95, 143, 93, 180, 105, 143, 107, 180];

  const LAT_DOWN = [100, 36, 100, 54, 100, 106, 84, 82, 82, 104, 116, 82, 118, 104, 95, 143, 93, 180, 105, 143, 107, 180];
  const LAT_UP = [100, 36, 100, 54, 100, 106, 68, 60, 48, 62, 132, 60, 152, 62, 95, 143, 93, 180, 105, 143, 107, 180];

  const BP_UP = [54, 122, 66, 128, 112, 130, 68, 104, 68, 80, 70, 104, 70, 80, 138, 136, 144, 178, 140, 136, 148, 178];
  const BP_DOWN = [54, 122, 66, 128, 112, 130, 86, 136, 70, 116, 88, 136, 72, 116, 138, 136, 144, 178, 140, 136, 148, 178];

  const DL_DOWN = [130, 106, 118, 112, 78, 128, 114, 136, 112, 162, 116, 136, 114, 162, 108, 152, 98, 180, 110, 152, 102, 180];
  const DL_UP = [100, 36, 100, 54, 100, 106, 100, 80, 102, 104, 102, 80, 104, 104, 98, 143, 96, 180, 102, 143, 104, 180];

  const RW_DOWN = [142, 90, 130, 96, 86, 120, 128, 120, 128, 144, 132, 120, 132, 144, 106, 150, 98, 180, 108, 150, 102, 180];
  const RW_UP = [142, 90, 130, 96, 86, 120, 108, 106, 122, 120, 110, 104, 126, 118, 106, 150, 98, 180, 108, 150, 102, 180];

  const PD_UP = [100, 48, 100, 66, 100, 118, 80, 46, 76, 22, 120, 46, 124, 22, 88, 128, 86, 176, 112, 128, 114, 176];
  const PD_DOWN = [100, 48, 100, 66, 100, 118, 72, 86, 80, 64, 128, 86, 120, 64, 88, 128, 86, 176, 112, 128, 114, 176];

  const ANIMS = {
    squat: { poses: [SQ_UP, SQ_DOWN], dur: 1000, hold: 250 },
    gobletsquat: { poses: [GSQ_UP, GSQ_DOWN], dur: 1100, hold: 250, prop: 'dbChest' },
    jumpsquat: { poses: [SQ_UP, SQ_DOWN, JUMP], dur: 420, hold: 60 },
    pushup: { poses: [PU_UP, PU_DOWN], dur: 900, hold: 200 },
    lunge: { poses: [LU_UP, LU_DOWN], dur: 1000, hold: 250 },
    lungedb: { poses: [STAND, LUD_DOWN], dur: 1100, hold: 250, prop: 'db' },
    jack: { poses: [JJ_IN, JJ_OUT], dur: 380, hold: 40, front: true },
    highknees: { poses: [HK_A, HK_B], dur: 300, hold: 30 },
    mclimb: { poses: [MC_A, MC_B], dur: 330, hold: 30 },
    plank: { poses: [PL_A, PL_B], dur: 1600, hold: 200 },
    burpee: { poses: [STAND, BU_CROUCH, PU_UP, BU_CROUCH, BU_JUMP], dur: 430, hold: 80 },
    crunch: { poses: [CR_DOWN, CR_UP], dur: 800, hold: 200 },
    bridge: { poses: [BR_DOWN, BR_UP], dur: 900, hold: 400 },
    legraise: { poses: [LR_DOWN, LR_UP], dur: 1100, hold: 200 },
    dip: { poses: [DIP_UP, DIP_DOWN], dur: 900, hold: 200, prop: 'chair' },
    curl: { poses: [CU_DOWN, CU_UP], dur: 900, hold: 200, prop: 'db' },
    press: { poses: [SP_DOWN, SP_UP], dur: 900, hold: 200, prop: 'db', front: true },
    lateral: { poses: [LAT_DOWN, LAT_UP], dur: 900, hold: 250, prop: 'db', front: true },
    bench: { poses: [BP_UP, BP_DOWN], dur: 1000, hold: 200, prop: 'bench' },
    deadlift: { poses: [DL_DOWN, DL_UP], dur: 1200, hold: 300, prop: 'bar' },
    row: { poses: [RW_DOWN, RW_UP], dur: 850, hold: 250, prop: 'db' },
    pulldown: { poses: [PD_UP, PD_DOWN], dur: 1000, hold: 250, prop: 'cable', front: true }
  };

  const live = new Set();
  let currentStyle = 'anatomy';

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function create(key, opts) {
    opts = opts || {};
    const a = ANIMS[key] || ANIMS.squat;
    const style = opts.style || currentStyle;
    const useAnat = style === 'anatomy' && !!window.ANATOMY;
    const svg = el('svg', { viewBox: '0 0 200 196', class: useAnat ? 'fig fig-anat' : 'fig', 'aria-hidden': 'true' });
    let parts;

    if (useAnat) {
      parts = window.ANATOMY.build(svg, a, key, opts);
    } else {
      el('ellipse', { cx: 100, cy: 182, rx: 58, ry: 5, class: 'fig-shadow' }, svg);

      // static furniture
      if (a.prop === 'bench') {
        el('rect', { x: 40, y: 134, width: 88, height: 7, rx: 3.5, class: 'fig-furn' }, svg);
        el('line', { x1: 52, y1: 141, x2: 52, y2: 180, class: 'fig-furn-line' }, svg);
        el('line', { x1: 118, y1: 141, x2: 118, y2: 180, class: 'fig-furn-line' }, svg);
      } else if (a.prop === 'chair') {
        el('rect', { x: 48, y: 120, width: 38, height: 7, rx: 3, class: 'fig-furn' }, svg);
        el('line', { x1: 54, y1: 127, x2: 54, y2: 180, class: 'fig-furn-line' }, svg);
        el('line', { x1: 80, y1: 127, x2: 80, y2: 180, class: 'fig-furn-line' }, svg);
        el('line', { x1: 50, y1: 121, x2: 46, y2: 82, class: 'fig-furn-line' }, svg);
      } else if (a.prop === 'cable') {
        el('rect', { x: 78, y: 120, width: 44, height: 8, rx: 4, class: 'fig-furn' }, svg);
        el('line', { x1: 100, y1: 128, x2: 100, y2: 180, class: 'fig-furn-line' }, svg);
        el('circle', { cx: 100, cy: 4, r: 4, class: 'fig-furn' }, svg);
      }

      parts = {};
      const lc = (cls) => el('polyline', { class: 'fig-limb ' + cls, points: '' }, svg);
      if (a.front) {
        parts.torso = lc('fig-torso');
        parts.legA = lc(''); parts.legB = lc('');
        parts.cable = a.prop === 'cable' ? el('line', { class: 'fig-cable' }, svg) : null;
        parts.armA = lc(''); parts.armB = lc('');
      } else {
        parts.armA = lc('fig-far'); parts.legA = lc('fig-far');
        parts.torso = lc('fig-torso');
        parts.legB = lc(''); parts.armB = lc('');
      }
      parts.head = el('circle', { r: 11, class: 'fig-head' }, svg);
      if (a.prop === 'db' || a.prop === 'dbChest') {
        parts.dbA = el('rect', { width: 14, height: 7, rx: 2.5, class: 'fig-prop' + (a.front ? '' : ' fig-prop-far') }, svg);
        parts.dbB = el('rect', { width: 14, height: 7, rx: 2.5, class: 'fig-prop' }, svg);
      } else if (a.prop === 'bar') {
        parts.plate = el('circle', { r: 14, class: 'fig-plate' }, svg);
        parts.hub = el('circle', { r: 3, class: 'fig-prop' }, svg);
      } else if (a.prop === 'bench') {
        parts.plate = el('circle', { r: 13, class: 'fig-plate' }, svg);
        parts.hub = el('circle', { r: 3, class: 'fig-prop' }, svg);
      } else if (a.prop === 'cable') {
        parts.bar = el('line', { class: 'fig-bar' }, svg);
      }
      // keep head on top but props above hands
      if (parts.dbA) { svg.appendChild(parts.dbA); svg.appendChild(parts.dbB); }
    }

    const f = { svg, a, parts, style: useAnat ? 'anatomy' : 'classic', t0: performance.now() - Math.random() * 400, created: performance.now(), seen: false, visible: true, frozen: false, speed: opts.speed || 1 };
    draw(f, a.poses[0], 0);
    if (!opts.static) {
      live.add(f);
      if (io) io.observe(svg);
      startLoop();
    }
    svg.__fig = f;
    return svg;
  }

  const pt = (x, y) => x.toFixed(1) + ',' + y.toFixed(1);

  function draw(f, p, k) {
    if (f.style === 'anatomy' && window.ANATOMY) {
      window.ANATOMY.draw(f, p, k || 0);
      return;
    }
    const { parts, a } = f;
    const hx = p[0], hy = p[1], nx = p[2], ny = p[3], px = p[4], py = p[5];
    let sA = [nx, ny], sB = [nx, ny], hA = [px, py], hB = [px, py];
    if (a.front) { sA = [nx - 12, ny + 4]; sB = [nx + 12, ny + 4]; hA = [px - 6, py]; hB = [px + 6, py]; }
    parts.head.setAttribute('cx', hx.toFixed(1));
    parts.head.setAttribute('cy', hy.toFixed(1));
    parts.torso.setAttribute('points', pt(nx, ny) + ' ' + pt(px, py));
    parts.armA.setAttribute('points', pt(sA[0], sA[1]) + ' ' + pt(p[6], p[7]) + ' ' + pt(p[8], p[9]));
    parts.armB.setAttribute('points', pt(sB[0], sB[1]) + ' ' + pt(p[10], p[11]) + ' ' + pt(p[12], p[13]));
    parts.legA.setAttribute('points', pt(hA[0], hA[1]) + ' ' + pt(p[14], p[15]) + ' ' + pt(p[16], p[17]));
    parts.legB.setAttribute('points', pt(hB[0], hB[1]) + ' ' + pt(p[18], p[19]) + ' ' + pt(p[20], p[21]));
    if (parts.dbA) {
      parts.dbA.setAttribute('x', (p[8] - 7).toFixed(1)); parts.dbA.setAttribute('y', (p[9] - 3.5).toFixed(1));
      parts.dbB.setAttribute('x', (p[12] - 7).toFixed(1)); parts.dbB.setAttribute('y', (p[13] - 3.5).toFixed(1));
    }
    if (parts.plate) {
      parts.plate.setAttribute('cx', p[12].toFixed(1)); parts.plate.setAttribute('cy', p[13].toFixed(1));
      parts.hub.setAttribute('cx', p[12].toFixed(1)); parts.hub.setAttribute('cy', p[13].toFixed(1));
    }
    if (parts.bar) {
      const y = ((p[9] + p[13]) / 2).toFixed(1);
      parts.bar.setAttribute('x1', (p[8] - 14).toFixed(1)); parts.bar.setAttribute('y1', y);
      parts.bar.setAttribute('x2', (p[12] + 14).toFixed(1)); parts.bar.setAttribute('y2', y);
      if (parts.cable) {
        parts.cable.setAttribute('x1', 100); parts.cable.setAttribute('y1', 4);
        parts.cable.setAttribute('x2', 100); parts.cable.setAttribute('y2', y);
      }
    }
  }

  const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;
  const buf = new Array(22);

  function frame(f, now) {
    const a = f.a;
    const n = a.poses.length;
    const seg = a.dur + a.hold;
    const t = ((now - f.t0) * f.speed) % (seg * n);
    const i = Math.floor(t / seg);
    const local = t - i * seg;
    const k = local < a.hold ? 0 : ease((local - a.hold) / a.dur);
    const A = a.poses[i], B = a.poses[(i + 1) % n];
    for (let j = 0; j < 22; j++) buf[j] = A[j] + (B[j] - A[j]) * k;
    draw(f, buf, k);
  }

  const io = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver((entries) => {
        for (let i = 0; i < entries.length; i++) {
          const f = entries[i].target.__fig;
          if (f) f.visible = entries[i].isIntersecting;
        }
      }, { rootMargin: '100px' })
    : null;

  let rafId = 0;
  function startLoop() {
    if (!rafId && !document.hidden) rafId = requestAnimationFrame(tick);
  }

  function tick(now) {
    rafId = 0;
    if (document.hidden || !live.size) return;
    rafId = requestAnimationFrame(tick);
    const layers = document.getElementById('layers');
    const fullLayer = !!(layers && layers.querySelector('.layer:not(.sheet)'));
    for (const f of live) {
      if (!f.svg.isConnected) {
        if (f.seen || now - f.created > 5000) {
          live.delete(f);
          if (io) io.unobserve(f.svg);
        }
        continue;
      }
      f.seen = true;
      if (f.frozen || !f.visible) continue;
      if (fullLayer && !f.svg.closest('#layers')) continue;
      try { frame(f, now); } catch (e) { /* ignore single-figure error */ }
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && live.size) startLoop();
  });

  // Pause/resume a figure (keeps its current pose)
  function setFrozen(svg, frozen) {
    const f = svg && svg.__fig;
    if (!f || f.frozen === frozen) return;
    if (frozen) { f.frozenAt = performance.now(); }
    else if (f.frozenAt) { f.t0 += performance.now() - f.frozenAt; }
    f.frozen = frozen;
  }

  window.FIG = {
    create, setFrozen,
    setStyle: (s) => { currentStyle = s === 'classic' ? 'classic' : 'anatomy'; },
    getStyle: () => currentStyle,
    has: (k) => !!ANIMS[k],
    addAnims: (o) => Object.assign(ANIMS, o),
    P: { STAND, FSTAND, SQ_DOWN, SQ_UP, LAT_UP, LAT_DOWN, SP_UP, SP_DOWN, PU_UP, PU_DOWN }
  };
})();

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

  // Cardio machine poses (V3.18)
  const TM_0 = [98, 39, 94, 56, 86, 102, 104, 76, 120, 70, 78, 78, 92, 90, 74, 132, 54, 154, 98, 136, 88, 166];
  const TM_1 = [99, 35, 95, 52, 87, 98, 94, 76, 108, 78, 88, 76, 102, 80, 102, 126, 78, 144, 78, 134, 62, 158];
  const TM_2 = [98, 39, 94, 56, 86, 102, 78, 78, 92, 90, 104, 76, 120, 70, 98, 136, 88, 166, 74, 132, 54, 154];
  const TM_3 = [99, 35, 95, 52, 87, 98, 88, 76, 102, 80, 94, 76, 108, 78, 78, 134, 62, 158, 102, 126, 78, 144];

  const BK_0 = [92, 42, 86, 58, 70, 104, 112, 84, 134, 82, 114, 86, 138, 80, 96, 122, 91, 152, 110, 122, 121, 152];
  const BK_1 = [92, 43, 86, 59, 70, 105, 112, 84, 134, 82, 114, 86, 138, 80, 110, 108, 106, 137, 96, 136, 106, 167];
  const BK_2 = [92, 42, 86, 58, 70, 104, 112, 84, 134, 82, 114, 86, 138, 80, 110, 122, 121, 152, 96, 122, 91, 152];
  const BK_3 = [92, 43, 86, 59, 70, 105, 112, 84, 134, 82, 114, 86, 138, 80, 96, 136, 106, 167, 110, 108, 106, 137];

  const RW_CATCH = [114, 68, 108, 84, 102, 140, 126, 102, 144, 118, 128, 104, 146, 120, 118, 118, 132, 150, 120, 120, 134, 152];
  const RW_DRIVE = [94, 64, 88, 80, 82, 140, 110, 102, 130, 114, 112, 104, 132, 116, 106, 132, 132, 150, 108, 134, 134, 152];
  const RW_FINISH = [60, 72, 62, 88, 66, 140, 76, 112, 92, 106, 78, 114, 94, 108, 100, 144, 132, 150, 102, 146, 134, 152];
  const RW_REC = [88, 64, 84, 80, 82, 140, 112, 100, 134, 114, 114, 102, 136, 116, 106, 138, 132, 150, 108, 140, 134, 152];

  const EL_0 = [96, 31, 96, 47, 94, 97, 122, 86, 138, 78, 106, 86, 118, 86, 86, 126, 74, 156, 108, 124, 114, 156];
  const EL_1 = [96, 29, 96, 45, 94, 95, 114, 86, 128, 82, 114, 86, 128, 82, 104, 120, 94, 148, 98, 130, 94, 164];
  const EL_2 = [96, 31, 96, 47, 94, 97, 106, 86, 118, 86, 122, 86, 138, 78, 108, 124, 114, 156, 86, 126, 74, 156];
  const EL_3 = [96, 29, 96, 45, 94, 95, 114, 86, 128, 82, 114, 86, 128, 82, 98, 130, 94, 164, 104, 120, 94, 148];

  const ST_0 = [94, 32, 92, 48, 88, 94, 108, 78, 128, 88, 110, 80, 130, 90, 86, 126, 76, 154, 114, 106, 108, 126];
  const ST_1 = [94, 28, 92, 44, 88, 90, 108, 76, 128, 88, 110, 78, 130, 90, 106, 114, 96, 142, 96, 120, 92, 140];
  const ST_2 = [94, 32, 92, 48, 88, 94, 108, 78, 128, 88, 110, 80, 130, 90, 114, 106, 108, 126, 86, 126, 76, 154];
  const ST_3 = [94, 28, 92, 44, 88, 90, 108, 76, 128, 88, 110, 78, 130, 90, 96, 120, 92, 140, 106, 114, 96, 142];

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
    pulldown: { poses: [PD_UP, PD_DOWN], dur: 1000, hold: 250, prop: 'cable', front: true },
    treadmill: { poses: [TM_0, TM_1, TM_2, TM_3], dur: 280, hold: 0, prop: 'treadmill' },
    bike: { poses: [BK_0, BK_1, BK_2, BK_3], dur: 240, hold: 0, prop: 'bike' },
    rower: { poses: [RW_CATCH, RW_DRIVE, RW_FINISH, RW_REC], dur: 620, hold: 100, prop: 'rower' },
    elliptical: { poses: [EL_0, EL_1, EL_2, EL_3], dur: 340, hold: 0, prop: 'elliptical' },
    stair: { poses: [ST_0, ST_1, ST_2, ST_3], dur: 420, hold: 40, prop: 'stair' }
  };

  const live = new Set();
  let currentStyle = 'anatomy';

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  // Shared machine SVG prop builders & animator (reused by anatomy.js)
  function buildPropBack(svg, prop, pfx) {
    const out = {};
    const mCls = pfx + '-mach';
    const lCls = pfx + '-mach-line';
    const bCls = pfx + '-mach-belt';
    const aCls = pfx + '-mach-accent';
    if (prop === 'treadmill') {
      el('rect', { x: 34, y: 166, width: 124, height: 10, rx: 4, class: mCls }, svg);
      out.tmBelt = el('line', { x1: 40, y1: 171, x2: 146, y2: 171, class: bCls, 'stroke-dasharray': '8 7' }, svg);
      el('line', { x1: 142, y1: 166, x2: 134, y2: 90, class: lCls }, svg);
      el('line', { x1: 137, y1: 102, x2: 116, y2: 102, class: lCls }, svg);
      el('polygon', { points: '124,88 150,78 153,85 127,94', class: mCls }, svg);
      el('line', { x1: 129, y1: 87, x2: 144, y2: 81, class: aCls }, svg);
    } else if (prop === 'bike') {
      el('line', { x1: 48, y1: 174, x2: 160, y2: 174, class: lCls }, svg);
      el('line', { x1: 68, y1: 174, x2: 72, y2: 108, class: lCls }, svg);
      el('line', { x1: 70, y1: 148, x2: 106, y2: 152, class: lCls }, svg);
      el('line', { x1: 106, y1: 152, x2: 144, y2: 146, class: lCls }, svg);
      el('line', { x1: 146, y1: 146, x2: 136, y2: 82, class: lCls }, svg);
      el('rect', { x: 58, y: 104, width: 22, height: 6, rx: 3, class: mCls }, svg);
      el('line', { x1: 128, y1: 80, x2: 144, y2: 78, class: lCls }, svg);
      el('circle', { cx: 146, cy: 146, r: 21, class: mCls }, svg);
      out.bkWheel = el('g', {}, svg);
      el('line', { x1: 146, y1: 128, x2: 146, y2: 164, class: aCls }, out.bkWheel);
      el('line', { x1: 128, y1: 146, x2: 164, y2: 146, class: aCls }, out.bkWheel);
      el('circle', { cx: 146, cy: 146, r: 4, class: mCls }, svg);
    } else if (prop === 'rower') {
      el('line', { x1: 38, y1: 158, x2: 154, y2: 158, class: lCls }, svg);
      el('line', { x1: 44, y1: 158, x2: 40, y2: 176, class: lCls }, svg);
      el('line', { x1: 152, y1: 148, x2: 158, y2: 176, class: lCls }, svg);
      el('line', { x1: 132, y1: 158, x2: 138, y2: 142, class: lCls }, svg);
      el('circle', { cx: 154, cy: 120, r: 20, class: mCls }, svg);
      out.rwWheel = el('g', {}, svg);
      el('line', { x1: 154, y1: 104, x2: 154, y2: 136, class: aCls }, out.rwWheel);
      el('line', { x1: 138, y1: 120, x2: 170, y2: 120, class: aCls }, out.rwWheel);
      el('line', { x1: 143, y1: 109, x2: 165, y2: 131, class: bCls }, out.rwWheel);
      el('circle', { cx: 154, cy: 120, r: 4, class: mCls }, svg);
      out.rwSeat = el('rect', { x: 72, y: 146, width: 22, height: 7, rx: 3, class: mCls }, svg);
    } else if (prop === 'elliptical') {
      el('line', { x1: 42, y1: 174, x2: 156, y2: 174, class: lCls }, svg);
      el('circle', { cx: 58, cy: 150, r: 17, class: mCls }, svg);
      out.elWheel = el('g', {}, svg);
      el('line', { x1: 58, y1: 136, x2: 58, y2: 164, class: aCls }, out.elWheel);
      el('line', { x1: 44, y1: 150, x2: 72, y2: 150, class: aCls }, out.elWheel);
      el('line', { x1: 142, y1: 174, x2: 136, y2: 74, class: lCls }, svg);
      el('polygon', { points: '128,74 152,66 154,72 130,80', class: mCls }, svg);
      el('line', { x1: 132, y1: 73, x2: 146, y2: 68, class: aCls }, svg);
      out.elSkateA = el('line', { class: lCls, 'stroke-width': 3.2 }, svg);
      out.elPoleA = el('line', { class: lCls }, svg);
    } else if (prop === 'stair') {
      el('polygon', { points: '54,178 134,178 140,122 112,118 58,164', class: mCls }, svg);
      out.stTread0 = el('line', { class: aCls, 'stroke-width': 4 }, svg);
      out.stTread1 = el('line', { class: aCls, 'stroke-width': 4 }, svg);
      out.stTread2 = el('line', { class: aCls, 'stroke-width': 4 }, svg);
      el('line', { x1: 134, y1: 124, x2: 132, y2: 72, class: lCls }, svg);
      el('line', { x1: 132, y1: 90, x2: 108, y2: 96, class: lCls }, svg);
      el('polygon', { points: '122,72 146,64 148,71 124,78', class: mCls }, svg);
      el('line', { x1: 126, y1: 71, x2: 140, y2: 66, class: aCls }, svg);
    }
    return out;
  }

  function buildPropFront(svg, prop, pfx) {
    const out = {};
    const lCls = pfx + '-mach-line';
    const bCls = pfx + '-mach-belt';
    const aCls = pfx + '-mach-accent';
    if (prop === 'bike') {
      out.bkCrank = el('line', { class: lCls }, svg);
      out.bkPedal = el('line', { class: aCls, 'stroke-width': 4 }, svg);
    } else if (prop === 'rower') {
      out.rwChain = el('line', { class: bCls, 'stroke-width': 2 }, svg);
      out.rwHandle = el('line', { class: aCls, 'stroke-width': 4 }, svg);
    } else if (prop === 'elliptical') {
      out.elSkateB = el('line', { class: lCls, 'stroke-width': 3.2 }, svg);
      out.elPoleB = el('line', { class: aCls }, svg);
    }
    return out;
  }

  function drawProp(parts, prop, p, phase) {
    const ph = phase || 0;
    if (prop === 'treadmill' && parts.tmBelt) {
      parts.tmBelt.setAttribute('stroke-dashoffset', (ph * 0.12).toFixed(1));
    } else if (prop === 'bike') {
      if (parts.bkWheel) {
        const deg = ((ph * 0.36) % 360).toFixed(1);
        parts.bkWheel.setAttribute('transform', 'rotate(' + deg + ' 146 146)');
      }
      if (parts.bkCrank) {
        parts.bkCrank.setAttribute('x1', '106'); parts.bkCrank.setAttribute('y1', '152');
        parts.bkCrank.setAttribute('x2', p[20].toFixed(1)); parts.bkCrank.setAttribute('y2', p[21].toFixed(1));
        parts.bkPedal.setAttribute('x1', (p[20] - 6).toFixed(1)); parts.bkPedal.setAttribute('y1', p[21].toFixed(1));
        parts.bkPedal.setAttribute('x2', (p[20] + 6).toFixed(1)); parts.bkPedal.setAttribute('y2', p[21].toFixed(1));
      }
    } else if (prop === 'rower') {
      if (parts.rwWheel) {
        const deg = ((ph * 0.25) % 360).toFixed(1);
        parts.rwWheel.setAttribute('transform', 'rotate(' + deg + ' 154 120)');
      }
      if (parts.rwSeat) {
        parts.rwSeat.setAttribute('x', (p[4] - 11).toFixed(1));
      }
      if (parts.rwChain) {
        parts.rwChain.setAttribute('x1', '146'); parts.rwChain.setAttribute('y1', '118');
        parts.rwChain.setAttribute('x2', p[12].toFixed(1)); parts.rwChain.setAttribute('y2', p[13].toFixed(1));
        parts.rwHandle.setAttribute('x1', p[12].toFixed(1)); parts.rwHandle.setAttribute('y1', (p[13] - 5).toFixed(1));
        parts.rwHandle.setAttribute('x2', p[12].toFixed(1)); parts.rwHandle.setAttribute('y2', (p[13] + 5).toFixed(1));
      }
    } else if (prop === 'elliptical') {
      if (parts.elWheel) {
        const deg = ((ph * 0.28) % 360).toFixed(1);
        parts.elWheel.setAttribute('transform', 'rotate(' + deg + ' 58 150)');
      }
      if (parts.elSkateA) {
        parts.elSkateA.setAttribute('x1', '58'); parts.elSkateA.setAttribute('y1', '150');
        parts.elSkateA.setAttribute('x2', (p[16] + 4).toFixed(1)); parts.elSkateA.setAttribute('y2', (p[17] + 2).toFixed(1));
        parts.elSkateB.setAttribute('x1', '58'); parts.elSkateB.setAttribute('y1', '150');
        parts.elSkateB.setAttribute('x2', (p[20] + 4).toFixed(1)); parts.elSkateB.setAttribute('y2', (p[21] + 2).toFixed(1));
      }
      if (parts.elPoleA) {
        const hxA = p[8], hyA = p[9], hxB = p[12], hyB = p[13];
        parts.elPoleA.setAttribute('x1', '136'); parts.elPoleA.setAttribute('y1', '138');
        parts.elPoleA.setAttribute('x2', (hxA + (hxA - 136) * 0.14).toFixed(1));
        parts.elPoleA.setAttribute('y2', (hyA + (hyA - 138) * 0.14).toFixed(1));
        parts.elPoleB.setAttribute('x1', '136'); parts.elPoleB.setAttribute('y1', '138');
        parts.elPoleB.setAttribute('x2', (hxB + (hxB - 136) * 0.14).toFixed(1));
        parts.elPoleB.setAttribute('y2', (hyB + (hyB - 138) * 0.14).toFixed(1));
      }
    } else if (prop === 'stair' && parts.stTread0) {
      const off = (ph * 0.00055) % 1;
      for (let i = 0; i < 3; i++) {
        const t = (off + i / 3) % 1;
        const x = 114 - t * 50;
        const y = 122 + t * 44;
        const tr = parts['stTread' + i];
        tr.setAttribute('x1', (x - 10).toFixed(1)); tr.setAttribute('y1', y.toFixed(1));
        tr.setAttribute('x2', (x + 12).toFixed(1)); tr.setAttribute('y2', y.toFixed(1));
      }
    }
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

      parts = buildPropBack(svg, a.prop, 'fig');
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
      Object.assign(parts, buildPropFront(svg, a.prop, 'fig'));
    }

    const now = performance.now();
    const f = { svg, a, parts, style: useAnat ? 'anatomy' : 'classic', phase: Math.random() * 400, rawPhase: Math.random() * 400, lastNow: now, created: now, seen: false, visible: true, frozen: false, speed: opts.speed || 1 };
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
    drawProp(parts, a.prop, p, f.rawPhase || 0);
  }

  const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;
  const buf = new Array(22);

  function frame(f, now) {
    const a = f.a;
    const n = a.poses.length;
    const seg = a.dur + a.hold;
    const dt = Math.min(100, Math.max(0, now - (f.lastNow || now)));
    f.lastNow = now;
    f.rawPhase = (f.rawPhase || 0) + dt * f.speed;
    f.phase = ((f.phase || 0) + dt * f.speed) % (seg * n);
    const i = Math.floor(f.phase / seg);
    const local = f.phase - i * seg;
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
      if (f.frozen || !f.visible) { f.lastNow = now; continue; }
      if (fullLayer && !f.svg.closest('#layers')) { f.lastNow = now; continue; }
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
    if (!frozen) f.lastNow = performance.now();
    f.frozen = frozen;
  }

  function setSpeed(svg, speed) {
    const f = svg && svg.__fig;
    if (!f) return;
    f.speed = Math.max(0.35, Math.min(2.5, Number(speed) || 1));
  }

  window.FIG = {
    create, setFrozen, setSpeed,
    buildPropBack, buildPropFront, drawProp,
    setStyle: (s) => { currentStyle = s === 'classic' ? 'classic' : 'anatomy'; },
    getStyle: () => currentStyle,
    has: (k) => !!ANIMS[k],
    addAnims: (o) => Object.assign(ANIMS, o),
    P: { STAND, FSTAND, SQ_DOWN, SQ_UP, LAT_UP, LAT_DOWN, SP_UP, SP_DOWN, PU_UP, PU_DOWN }
  };
})();

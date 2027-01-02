/* My Health Sport — Automated Zero-Dependency Test Suite (Node 22) */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function makeSandbox(extra = {}) {
  const store = new Map();
  const mockLS = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k)
  };
  const sb = {
    console,
    setTimeout,
    clearTimeout,
    Date,
    Math,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    RegExp,
    Set,
    Map,
    Error,
    encodeURIComponent,
    decodeURIComponent,
    localStorage: mockLS,
    navigator: { onLine: true, language: 'fr-FR' },
    document: {
      createElementNS: () => ({ setAttribute: () => {}, appendChild: () => {} }),
      createElement: () => ({ setAttribute: () => {}, appendChild: () => {}, style: {} }),
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      removeEventListener: () => {}
    },
    requestAnimationFrame: () => 0,
    performance: { now: () => 0 },
    ...extra
  };
  sb.window = sb;
  return { sb, mockLS };
}

let passed = 0;
async function test(name, fn) {
  await fn();
  passed++;
  console.log(`  PASS  ${name}`);
}

console.log('My Health Sport — Test Suite');

// 1. JS syntax check across all js/*.js and sw.js
await test('Syntax check all js/*.js & sw.js', () => {
  const jsDir = path.join(ROOT, 'js');
  const files = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).map((f) => path.join(jsDir, f));
  files.push(path.join(ROOT, 'sw.js'));
  for (const file of files) {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  }
});

// 2. Static regression guards
await test('Static safety guards (no undefined refs, no public dev bypass)', () => {
  const jsDir = path.join(ROOT, 'js');
  for (const f of fs.readdirSync(jsDir).filter((x) => x.endsWith('.js'))) {
    const txt = fs.readFileSync(path.join(jsDir, f), 'utf8');
    assert.ok(!/\bcurLang\s*\(/.test(txt), `${f} must not call undefined curLang()`);
    assert.ok(!/\bSFX\.done\s*\(/.test(txt), `${f} must not call nonexistent SFX.done()`);
    assert.ok(!/\bdevUnlocked\b/.test(txt), `${f} must not contain devUnlocked bypass`);
    assert.ok(!/\bopenDevGate\b/.test(txt), `${f} must not contain openDevGate`);
  }
});

// 3. Science module tests
const { sb: sciSb } = makeSandbox();
vm.runInNewContext(read('js/science.js'), sciSb);
const SCI = sciSb.SCIENCE;

await test('science.js: epley1RM, bmr, tdee, waterRec bounds', () => {
  assert.equal(SCI.epley1RM(100, 1), 100);
  assert.ok(SCI.epley1RM(80, 10) > 100);
  assert.ok(SCI.bmr(75, 175, 25, 'male') >= 1600);
  const td = SCI.tdee({ weight: 75, height: 175, age: 25, sex: 'male', weeklyGoal: 4 }, []);
  assert.ok(td.tdee > td.bmr && td.cut < td.maintain && td.bulk > td.maintain);
  const wNeg = SCI.waterRec(-10, 0);
  assert.ok(wNeg.totalL >= 0.9 && wNeg.glasses >= 4, `Unexpected low waterRec: ${JSON.stringify(wNeg)}`);
  const wHigh = SCI.waterRec(500, 180);
  assert.ok(wHigh.totalL <= 5.0 && wHigh.glasses <= 20, `Unexpected high waterRec: ${JSON.stringify(wHigh)}`);
});

await test('science.js: proteinTarget across all 4 goals', () => {
  const fit = SCI.proteinTarget(75, 'fit');
  const muscle = SCI.proteinTarget(75, 'muscle');
  const strength = SCI.proteinTarget(75, 'strength');
  const cut = SCI.proteinTarget(75, 'cut');
  assert.ok(fit.minG >= 100 && fit.maxG >= fit.minG);
  assert.ok(muscle.targetG > fit.targetG);
  assert.equal(strength.targetG, muscle.targetG);
  assert.ok(cut.targetG >= muscle.targetG);
  const extreme = SCI.proteinTarget(250, 'cut');
  assert.ok(extreme.maxG <= 260, `Protein target must cap lean weight safely, got ${extreme.maxG}`);
  assert.ok(SCI.FORMULAS.protein && SCI.FORMULAS.protein.explain.fr);
});

await test('science.js: ACWR Day-1 stays calibrating (no false overload alarm)', () => {
  const now = Date.parse('2027-01-02T12:00:00Z');
  const day1 = [{ date: '2027-01-02T10:00:00Z', duration: 1500, feeling: 1 }];
  const r1 = SCI.acwr(day1, now);
  assert.equal(r1.zone, 'calibrating', `Expected calibrating on Day 1, got ${r1.zone}`);
  assert.equal(r1.ratio, null);

  const day10 = [
    { date: '2026-12-23T10:00:00Z', duration: 1800, feeling: 2 },
    { date: '2026-12-29T10:00:00Z', duration: 1800, feeling: 2 }
  ];
  assert.equal(SCI.acwr(day10, now).zone, 'calibrating');

  const day21 = [
    { date: '2026-12-12T10:00:00Z', duration: 1800, feeling: 2 },
    { date: '2026-12-15T10:00:00Z', duration: 1800, feeling: 2 },
    { date: '2026-12-19T10:00:00Z', duration: 1800, feeling: 2 },
    { date: '2026-12-22T10:00:00Z', duration: 1800, feeling: 2 },
    { date: '2026-12-26T10:00:00Z', duration: 1800, feeling: 2 },
    { date: '2026-12-29T10:00:00Z', duration: 1800, feeling: 2 },
    { date: '2027-01-01T10:00:00Z', duration: 1800, feeling: 2 }
  ];
  const r21 = SCI.acwr(day21, now);
  assert.ok(typeof r21.ratio === 'number' && r21.ratio > 0, `Expected numeric ratio after 21 days, got ${JSON.stringify(r21)}`);
  assert.equal(r21.zone, 'optimal');
});

await test('science.js: all 5 cardio machines return finite positive kcal', () => {
  assert.equal(SCI.MACHINES.length, 5);
  for (const m of SCI.MACHINES) {
    const res = SCI.calcMachine(m.id, m.defaults, 75);
    assert.ok(Number.isFinite(res.grossKcal) && res.grossKcal > 0, `Bad grossKcal for ${m.id}`);
    assert.ok(Number.isFinite(res.netKcal) && res.netKcal > 0 && res.netKcal < res.grossKcal, `Bad netKcal for ${m.id}`);
  }
});

// 4. Data, Figure, Anatomy, Extra, Programs & Recovery integration
const { sb: domSb } = makeSandbox();
vm.runInNewContext(read('js/data.js'), domSb);
vm.runInNewContext(read('js/figure.js'), domSb);
vm.runInNewContext(read('js/anatomy.js'), domSb);
vm.runInNewContext(read('js/extra.js'), domSb);
vm.runInNewContext(read('js/programs.js'), domSb);
vm.runInNewContext(read('js/recovery.js'), domSb);

const { EXERCISES: EX, PRESETS, FIG, ANATOMY, PROGRAMS, RECOVERY } = domSb;

await test('Exercises: every exercise has valid FIG animation & ANATOMY mapping', () => {
  const ids = Object.keys(EX);
  assert.ok(ids.length >= 46, `Expected >=46 exercises, got ${ids.length}`);
  for (const id of ids) {
    const ex = EX[id];
    assert.ok(FIG.has(ex.anim), `Missing FIG animation "${ex.anim}" for exercise "${id}"`);
    const m = ANATOMY.musclesFor(ex.anim, ex.group);
    assert.ok(m && Array.isArray(m.p) && m.p.length > 0, `Missing anatomy muscles for "${id}"`);
  }
});

await test('Presets: home-upper has balanced push (chest) AND pull (back)', () => {
  const hu = PRESETS.find((p) => p.id === 'home-upper');
  assert.ok(hu, 'home-upper must exist');
  const primaries = new Set();
  for (const it of hu.items) {
    const ex = EX[it.ex];
    assert.ok(ex, `Unknown exercise "${it.ex}" in home-upper`);
    const m = ANATOMY.musclesFor(ex.anim, ex.group);
    m.p.forEach((k) => primaries.add(k));
  }
  assert.ok(primaries.has('chest'), 'home-upper must target chest (push)');
  assert.ok(primaries.has('back'), 'home-upper must target back (pull)');
});

await test('Programs: all schedule/seq IDs valid, home-muscle-6w & true Upper/Lower exist', () => {
  const presetIds = new Set(PRESETS.map((p) => p.id));
  const progIds = new Set(PROGRAMS.LIST.map((p) => p.id));
  assert.ok(progIds.has('home-muscle-6w'), 'home-muscle-6w must exist');
  const ul = PROGRAMS.get('upper-lower-6w');
  assert.deepEqual([...new Set(ul.seq)].sort(), ['gym-legs', 'gym-upper']);
  const fit = PROGRAMS.get('fit-4w');
  assert.ok(fit.seq.includes('home-beginner-full'), 'fit-4w should include home-beginner-full');
  const m6 = PROGRAMS.get('muscle-6w');
  assert.ok(m6.seq.includes('gym-pull-back') && !m6.seq.includes('gym-pull'), 'muscle-6w should use gym-pull-back');
  assert.equal(PROGRAMS.progress({ id: 'muscle-6w', completed: 20 }).isDeloadWeek, true);
  for (const pg of PROGRAMS.LIST) {
    for (const wid of [...Object.values(pg.schedule), ...pg.seq]) {
      if (wid === 'rest' || String(wid).startsWith('machine:')) continue;
      assert.ok(presetIds.has(wid), `Program "${pg.id}" references missing workout "${wid}"`);
    }
  }
});

await test('programs.js: safe double progression (no dangerous +50% jump on 5 kg)', () => {
  const light = { items: [{ ex: 'lateral-raise', type: 'reps', value: 10, kg: 5, rest: 45 }] };
  PROGRAMS.applyProgression(light, 'up');
  assert.equal(light.items[0].kg, 5, 'Should add reps before weight below 12 reps');
  assert.equal(light.items[0].value, 12);

  PROGRAMS.applyProgression(light, 'up');
  assert.equal(light.items[0].kg, 6, '5 kg should bump by +1 kg, never +2.5 kg (+50%)');
  assert.equal(light.items[0].value, 8);

  const heavy = { items: [{ ex: 'deadlift', type: 'reps', value: 12, kg: 60, rest: 90 }] };
  PROGRAMS.applyProgression(heavy, 'up');
  assert.equal(heavy.items[0].kg, 62.5);
  assert.equal(heavy.items[0].value, 8);
});

await test('recovery.js: dominantZones returns real muscles & never "total"', () => {
  const hu = PRESETS.find((p) => p.id === 'home-upper');
  const dz = RECOVERY.dominantZones(hu, EX);
  assert.ok(dz.length > 0, 'dominantZones must not be empty');
  assert.ok(!dz.includes('total') && !dz.includes('weights'), `Invalid dominantZones: ${JSON.stringify(dz)}`);
  assert.ok(dz.includes('back') || dz.includes('chest'), `Expected upper muscles in ${JSON.stringify(dz)}`);
});

await test('recovery.js: smartRank valid across all 24 combinations & beginner cut avoids HIIT', () => {
  const freshRec = RECOVERY.compute({ history: [], water: {}, profile: { waterGoal: 8 } }, EX);
  for (const place of ['home', 'gym']) {
    const cands = PRESETS.filter((p) => p.place === place && !p.kind);
    for (const level of ['beginner', 'intermediate', 'advanced']) {
      for (const goalType of ['cut', 'muscle', 'strength', 'fit']) {
        const ranked = RECOVERY.smartRank(cands, { goalType, level }, freshRec, EX);
        assert.ok(ranked.length > 0, `No ranked result for ${place}/${level}/${goalType}`);
        assert.ok(ranked[0].score >= 0 && ranked[0].score <= 100);
        if (place === 'home' && level === 'beginner' && goalType === 'cut') {
          assert.notEqual(ranked[0].workout.id, 'home-hiit', 'Beginner home cut must not start with HIIT');
        }
      }
    }
  }
});

// 4b. V5.9 Recovery check-in & findAlternatives tests
await test('recovery.js: checkins ("low" lowers readiness, "high" boosts recovery)', () => {
  const now = Date.parse('2027-01-02T12:00:00Z');
  const today = '2027-01-02';
  const hist = [{
    date: '2027-01-02T08:00:00Z',
    day: today,
    workoutId: 'home-upper',
    name: 'Upper Body',
    fatigue: { chest: 55, back: 50, arms: 40 }
  }];
  const base = RECOVERY.compute({ history: hist, water: {}, profile: { waterGoal: 8 }, checkins: {} }, EX, now);
  const low = RECOVERY.compute({ history: hist, water: {}, profile: { waterGoal: 8 }, checkins: { [today]: 'low' } }, EX, now);
  const high = RECOVERY.compute({ history: hist, water: {}, profile: { waterGoal: 8 }, checkins: { [today]: 'high' } }, EX, now);
  assert.equal(low.checkin, 'low');
  assert.ok(low.overall < base.overall, `Expected low (${low.overall}) < base (${base.overall})`);
  assert.ok(high.overall >= base.overall, `Expected high (${high.overall}) >= base (${base.overall})`);
});

await test('recovery.js: findAlternatives respects muscles & equipment profile', () => {
  const bpBw = RECOVERY.findAlternatives('bench-press', EX, { place: 'home', equipment: 'bodyweight' });
  assert.ok(bpBw.length > 0, 'bench-press should have bodyweight alternatives');
  assert.ok(bpBw.every((a) => a.id !== 'bench-press' && a.ex.equip !== true && a.ex.group !== 'mobility'));
  assert.ok(bpBw.some((a) => a.id === 'pushup' || a.id === 'knee-pushup'), `Expected pushup/knee-pushup in ${bpBw.map((x) => x.id).join(',')}`);

  const rowBw = RECOVERY.findAlternatives('db-row', EX, { place: 'home', equipment: 'bodyweight' });
  assert.ok(rowBw.some((a) => a.id === 'inverted-row' || a.id === 'towel-row'), `Expected inverted-row/towel-row in ${rowBw.map((x) => x.id).join(',')}`);

  const bpGym = RECOVERY.findAlternatives('bench-press', EX, { place: 'gym', equipment: 'gym' });
  assert.ok(bpGym.length > 0 && bpGym.every((a) => a.id !== 'bench-press'));
});

// 5. Spark AI Memory, Offline Recall, Cloud Backup & Plan Sync
await test('spark-ai.js: memory extraction, recall, backup & user_plans sync', async () => {
  let mockRes = () => ({ ok: true, status: 200, json: async () => [] });
  let lastUrl = '';
  const { sb: aiSb, mockLS } = makeSandbox({
    fetch: async (url) => {
      lastUrl = url;
      return mockRes();
    }
  });
  vm.runInNewContext(read('js/spark-ai.js'), aiSb);
  const AI = aiSb.SPARK_AI;
  AI.setToken('anon-key');

  const m1 = AI.extractMemories("J'ai mal au genou et j'ai des haltères.", 'fr');
  assert.ok(m1.some((x) => x.kind === 'injury'));
  assert.ok(m1.some((x) => x.kind === 'equip'));

  const recall = AI.ask('Que sais-tu sur moi ?', {
    lang: 'fr',
    memory: ['Sans sauts'],
    recentWorkouts: [{ day: '2027-01-01', name: 'Full Body', min: 25 }]
  });
  assert.ok(recall.reply.includes('Sans sauts'));
  assert.ok(recall.reply.includes('Full Body'));

  const exp = Math.floor(Date.now() / 1000) + 3600;
  mockLS.setItem('mhs_anon_auth_v1', JSON.stringify({
    access_token: 'jwt-123', refresh_token: 'ref-123', expires_at: exp,
    user_id: 'uid-1', email: 'alex@test.com', is_anonymous: false
  }));

  mockRes = () => ({ ok: true, status: 201, json: async () => [{ updated_at: '2027-01-02T10:00:00Z' }] });
  const up = await AI.uploadBackupAsync({ workouts: [{ id: 'w1', items: [] }] }, 'fr');
  assert.equal(up.ok, true);
  assert.ok(lastUrl.includes('/rest/v1/user_backups'));

  mockRes = () => ({ ok: true, status: 200, json: async () => [{ plan: 'pro', trial_used: 2 }] });
  const pl = await AI.fetchUserPlanAsync();
  assert.equal(pl.ok, true);
  assert.equal(pl.plan, 'pro');
  assert.equal(pl.trialUsed, 2);
  assert.ok(lastUrl.includes('/rest/v1/user_plans'));
});

// 6. V6.0 Polish, accessibility & offline resilience
await test('polish (V6.0): non-blocking fonts, HTML lang, EX_FR vouvoiement & ARIA/Escape dialogs', () => {
  const html = read('index.html');
  assert.ok(html.includes('media="print"') && html.includes('onload="this.media=\'all\'"'), 'Google Fonts must be non-render-blocking');
  assert.ok(html.includes('<noscript>'), 'index.html should include noscript fallback for fonts');

  const i18nSrc = read('js/i18n.js');
  assert.ok(i18nSrc.includes('document.documentElement.lang'), 'i18n.js must sync document.documentElement.lang');
  const exFrMatch = i18nSrc.match(/var EX_FR = \{([\s\S]*?)\n  \};/);
  assert.ok(exFrMatch, 'EX_FR block not found in js/i18n.js');
  const exFrBody = exFrMatch[1];
  const forbiddenTu = [
    'Ramène', 'Cours sur place', 't’asseoir', 'Descends', 'Serre les',
    'Décolle', 'Tiens un', 'Pousse en', 'Tire la', 'ne cambre',
    'Monte les', 'Plie les', 'Ne laisse pas', 'Expire en', 'Redescends',
    'Remonte en', 'Contrôle la', 'Balance bien', 'Pousse les', 'Pousse jusqu',
    'Pousse droit'
  ];
  for (const tok of forbiddenTu) {
    const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<![\\p{L}])${escaped}(?![\\p{L}])`, 'u');
    assert.ok(!re.test(exFrBody), `EX_FR still contains tutoiement token: "${tok}"`);
  }

  const appSrc = read('js/app.js');
  assert.ok(appSrc.includes("'aria-modal'") || appSrc.includes('"aria-modal"'), 'openLayer must set aria-modal');
  assert.ok(appSrc.includes("'role', 'dialog'") || appSrc.includes('"role", "dialog"'), 'openLayer must set role="dialog"');
  assert.ok(appSrc.includes("'aria-current'") || appSrc.includes('"aria-current"'), 'render() must set aria-current on active tab');
  assert.ok(appSrc.includes("e.key === 'Escape'"), 'keydown listener must handle Escape key');
  assert.ok(appSrc.includes('My Health Sport v6.0'), 'About footer should read My Health Sport v6.0');
  assert.ok(appSrc.includes('readiness-card'), 'viewToday should render unified readiness-card');
});

console.log(`\nALL ${passed} TESTS PASSED`);

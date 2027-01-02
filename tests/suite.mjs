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
  assert.equal(pl.unlimited, false);
  assert.equal(pl.trialUsed, 2);
  assert.ok(lastUrl.includes('/rest/v1/user_plans'));

  mockRes = () => ({ ok: true, status: 200, json: async () => [{ plan: 'dev', trial_used: 0 }] });
  const devPl = await AI.fetchUserPlanAsync();
  assert.equal(devPl.ok, true);
  assert.equal(devPl.plan, 'pro');
  assert.equal(devPl.rawPlan, 'dev');
  assert.equal(devPl.unlimited, true);

  mockRes = () => ({ ok: true, status: 201, json: async () => [] });
  const fb = await AI.submitFeedbackAsync({ kind: 'idea', message: 'Super app!', diag: 'v6.3' }, 'fr');
  assert.equal(fb.ok, true);
  assert.ok(lastUrl.includes('/rest/v1/user_feedback'));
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
  assert.ok(appSrc.includes('My Health Sport v6.4'), 'About footer should read My Health Sport v6.4');
  assert.ok(appSrc.includes('readiness-card'), 'viewToday should render unified readiness-card');
  assert.ok(appSrc.includes('openFeedback'), 'Me -> Other should expose beta Feedback sheet');
  assert.ok(appSrc.includes('fbSend'), 'Feedback sheet should expose direct send to developers');
  assert.ok(appSrc.includes('openTour'), 'App should expose 5-slide Quick Tour guide');
});

// 7. V6.1 Extracted Modules: store.js, voice.js, share.js
await test('store.js: defaults, corrupt JSON fallback, migrations, clamping, quota throttle & backup', () => {
  const { sb: stSb, mockLS } = makeSandbox();
  vm.runInNewContext(read('js/store.js'), stSb);
  const ST = stSb.MHS_STORE;

  const d = ST.defaults({ presets: PRESETS, lang: 'fr', units: 'metric' });
  assert.equal(d.onboarded, false);
  assert.equal(d.planTier, 'free');
  assert.equal(d.v58PresetsAdded, true);
  assert.equal(d.settings.lang, 'fr');
  assert.equal(d.workouts.length, PRESETS.length);

  mockLS.setItem(ST.KEY, '{corrupt json!!!');
  const recovered = ST.load({ presets: PRESETS, lang: 'en', units: 'metric' });
  assert.equal(recovered.settings.musicSource, 'local');
  assert.equal(recovered.workouts.length, PRESETS.length);

  mockLS.setItem(ST.KEY, JSON.stringify({
    profile: { waterGoal: 99, sex: 'other', equipment: 'unknown' },
    place: 'home',
    settings: { theme: 'violet', units: 'bad', sparkFabPos: { side: 'top', y: 10 } },
    workouts: [{
      id: 'home-upper',
      name: 'Old Upper',
      place: 'home',
      items: [
        { ex: 'pushup', type: 'reps', value: 10 },
        { ex: 'chair-dip', type: 'reps', value: 10 },
        { ex: 'mountain-climber', type: 'time', value: 30 },
        { ex: 'plank', type: 'time', value: 30 }
      ]
    }],
    v3PresetsAdded: true,
    v58PresetsAdded: false
  }));
  const mig = ST.load({ presets: PRESETS, lang: 'fr', units: 'metric' });
  assert.equal(mig.profile.waterGoal, 20);
  assert.equal(mig.profile.sex, 'unspecified');
  assert.equal(mig.profile.equipment, 'bodyweight');
  assert.equal(mig.settings.theme, 'emerald');
  assert.equal(mig.settings.units, 'metric');
  assert.equal(mig.settings.sparkFabPos, null);
  assert.equal(mig.v58PresetsAdded, true);
  const upg = mig.workouts.find((w) => w.id === 'home-upper');
  assert.ok(upg.items.some((it) => it.ex === 'towel-row' || it.ex === 'inverted-row'), 'Legacy push-only home-upper must upgrade to push/pull');

  assert.equal(ST.validateBackup(null), false);
  assert.equal(ST.validateBackup({ workouts: [{ id: 'bad' }] }), false);
  assert.equal(ST.validateBackup({ workouts: [{ id: 'w1', items: [] }] }), true);
  const restored = ST.restoreBackup({ workouts: [{ id: 'w1', items: [] }], xp: 420 }, { presets: PRESETS, lang: 'fr', units: 'metric' });
  assert.ok(restored && restored.xp === 420);

  let quotaCalls = 0;
  const { sb: qSb } = makeSandbox({
    localStorage: {
      getItem: () => null,
      setItem: () => { throw new Error('QuotaExceededError'); },
      removeItem: () => {}
    }
  });
  vm.runInNewContext(read('js/store.js'), qSb);
  assert.equal(qSb.MHS_STORE.save({ a: 1 }, () => { quotaCalls++; }), false);
  assert.equal(qSb.MHS_STORE.save({ a: 2 }, () => { quotaCalls++; }), false);
  assert.equal(quotaCalls, 1, 'Quota warning must be throttled within 15s');
});

await test('voice.js: voiceScore ranking, pickVoice, formatVoiceLine & Studio IA vs instant routing', async () => {
  const synthVoices = [
    { name: 'eSpeak French', lang: 'fr-FR', localService: true },
    { name: 'Google français', lang: 'fr-FR', localService: false },
    { name: 'Microsoft Denise Online (Natural)', lang: 'fr-FR', localService: false }
  ];
  const spoken = [];
  let aiCalls = 0;
  const { sb: vSb } = makeSandbox({
    speechSynthesis: {
      getVoices: () => synthVoices,
      cancel: () => {},
      speak: (u) => { spoken.push(u.text); },
      onvoiceschanged: null
    },
    SpeechSynthesisUtterance: function (text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.pitch = 1;
    },
    SPARK_AI: {
      stopAudio: () => {},
      isCloudReady: () => true,
      getCached: () => null,
      synthesizeAsync: async () => {
        aiCalls++;
        return { audio: 'b64', mimeType: 'audio/mp3' };
      },
      playAudioBase64: () => {}
    }
  });
  vm.runInNewContext(read('js/voice.js'), vSb);
  const VE = vSb.VOICE_ENGINE;
  const state = { profile: { name: 'Alex' }, settings: { voice: true, voiceMode: 'ai', voiceName: '', rate: 1, coachStyle: 'friendly' } };
  VE.init({
    getState: () => state,
    getLang: () => 'fr',
    isPro: () => true,
    getExercises: () => EX,
    nextWorkIndex: () => -1,
    syncCloud: () => {},
    toast: () => {},
    L: (_en, fr) => fr
  });

  assert.ok(VE.voiceScore(synthVoices[2], 'fr') > VE.voiceScore(synthVoices[1], 'fr'));
  assert.ok(VE.voiceScore(synthVoices[1], 'fr') > VE.voiceScore(synthVoices[0], 'fr'));
  assert.equal(VE.pickVoice('fr').name, 'Microsoft Denise Online (Natural)');

  state.settings.voiceName = 'Google français';
  assert.equal(VE.pickVoice('fr').name, 'Google français');

  const line = VE.formatVoiceLine('done');
  assert.ok(line.includes('Alex'), `Expected user name in voice line: ${line}`);
  assert.equal(VE.formatVoiceLine('reps', { name: 'Pompes', set: 'Série 1 sur 3. ', v: 12 }), 'Pompes. Série 1 sur 3. 12 répétitions.');

  // Instant workout timer speech (force = false) must NOT call Studio IA cloud TTS
  VE.speak('Repos 30 secondes', 'fr', false);
  assert.equal(aiCalls, 0);
  assert.equal(spoken.length, 1);

  // Forced Pro preview/coach speech (force = true) routes to Studio IA cloud TTS
  VE.speak('Bonjour Alex', 'fr', true);
  await Promise.resolve();
  assert.equal(aiCalls, 1);
});

await test('share.js: 720x900 canvas rendering, weekly SEANCES KPI & long-title auto-fit', () => {
  const { sb: shSb } = makeSandbox();
  vm.runInNewContext(read('js/share.js'), shSb);
  const SC = shSb.SHARE_CARD;

  function makeMockCanvas() {
    const calls = [];
    const ctx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      font: '',
      textAlign: 'left',
      createLinearGradient: () => ({ addColorStop: () => {} }),
      createRadialGradient: () => ({ addColorStop: () => {} }),
      fillRect: () => {},
      strokeRect: () => {},
      fillText(text, x, y, maxWidth) {
        calls.push({ text, x, y, maxWidth, font: this.font });
      }
    };
    return { width: 0, height: 0, getContext: () => ctx, calls };
  }

  const c1 = makeMockCanvas();
  SC.render(c1, { name: 'Full Body', date: '2027-01-02T10:00:00Z', duration: 1500, kcal: 210, volume: 1200, place: 'gym' }, {
    accent: '#c8f53b',
    loc: 'fr-FR',
    L: (_en, fr) => fr,
    mmss: (s) => `${Math.floor(s / 60)}:00`,
    fmtNum: (n) => String(n),
    streak: 5,
    rank: { idx: 1, cur: { name: 'Challenger' } },
    xp: 450,
    athleteName: 'Alex'
  });
  assert.equal(c1.width, 720);
  assert.equal(c1.height, 900);
  assert.ok(c1.calls.some((c) => c.text === 'VOLUME'));
  assert.ok(c1.calls.some((c) => c.text === 'SALLE'));
  const shortTitle = c1.calls.find((c) => c.text === 'Full Body');
  assert.ok(shortTitle.font.includes('800 54px'));

  const c2 = makeMockCanvas();
  SC.render(c2, { name: 'Bilan de la semaine · 02 janv.', kind: 'weekly', weeklyLabel: '3 / 4', duration: 3600, kcal: 640, place: 'home' }, {
    accent: '#ff5e3a',
    loc: 'fr-FR',
    L: (_en, fr) => fr,
    mmss: () => '60:00',
    fmtNum: (n) => String(n),
    streak: 3,
    rank: { idx: 0, cur: { name: 'Débutant' } },
    xp: 120,
    athleteName: 'Alex'
  });
  assert.ok(c2.calls.some((c) => c.text === 'SÉANCES'));
  assert.ok(c2.calls.some((c) => c.text === '3 / 4'));
  const longTitle = c2.calls.find((c) => c.text.startsWith('Bilan de la semaine'));
  assert.ok(longTitle && longTitle.font.includes('800 42px') && longTitle.maxWidth === 568, 'Long titles must auto-fit with 42px font and maxWidth 568');
});

console.log(`\nALL ${passed} TESTS PASSED`);

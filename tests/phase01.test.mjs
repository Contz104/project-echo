/**
 * PROJECT ECHO — Phase 01 Automated Foundation Verification Suite
 * Run with: node tests/phase01.test.mjs (Zero third-party dependencies, RM0)
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const imp = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`PASS [${passed}]: ${name}`);
}

// 1. index.html relative asset links (GitHub Pages compatible)
await test('index.html loads valid local relative assets', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const relRefs = [...html.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(relRefs.length >= 10, 'Expected at least 10 relative local links in index.html');
  for (const ref of relRefs) {
    const cleanRef = ref.split('?')[0];
    assert.ok(fs.existsSync(path.join(ROOT, cleanRef)), `Missing asset: ${cleanRef}`);
  }
});

// 2. Five independent division themes + echo-core
await test('All 6 independent CSS theme foundations exist with isolated data-theme selectors', () => {
  const themes = ['echo-core', 'animus', 'brotherhood', 'eagle-vision', 'initiates', 'abstergo'];
  for (const theme of themes) {
    const cssPath = path.join(ROOT, 'css', 'themes', `${theme}.css`);
    assert.ok(fs.existsSync(cssPath), `Missing theme stylesheet: ${theme}.css`);
    const content = fs.readFileSync(cssPath, 'utf8');
    assert.ok(content.includes(`[data-theme="${theme}"]`), `Missing selector [data-theme="${theme}"]`);
  }
});

// 3. Zero Firebase Storage imports & no eager Firebase SDK boot
await test('Zero Firebase Storage usage & app loads cleanly without Firebase credentials', () => {
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(full) : full.endsWith('.js') ? [full] : [];
    });

  const jsFiles = walk(path.join(ROOT, 'js'));
  assert.ok(jsFiles.length >= 30, 'Expected modular JS files');

  for (const file of jsFiles) {
    const src = fs.readFileSync(file, 'utf8');
    assert.ok(!/import\s+.*firebase-storage/.test(src), `Forbidden firebase-storage import in ${file}`);
    assert.ok(!/\bgetStorage\s*\(/.test(src), `Forbidden getStorage() call in ${file}`);
  }

  // Verify main.js boots SPA without importing gstatic Firebase SDK directly
  const mainSrc = fs.readFileSync(path.join(ROOT, 'js', 'main.js'), 'utf8');
  assert.ok(!mainSrc.includes('gstatic.com/firebasejs'), 'main.js must not eagerly load Firebase SDK');
});

// 4. Independent 6-project Firebase Registry & Config Template
await test('Independent 6-project Firebase config isolation & safe template verified', async () => {
  const { FIREBASE_CONFIG_TEMPLATE } = await imp('js/firebase/config.template.js');
  assert.equal(FIREBASE_CONFIG_TEMPLATE.storageDisabled, true);
  assert.ok(FIREBASE_CONFIG_TEMPLATE.firebaseConfig.apiKey.includes('REPLACE_WITH_'));

  const reg = await imp('js/firebase/firebase-registry.js');
  const statuses = reg.getAllProjectConfigStatuses();
  assert.equal(statuses.length, 6);
  assert.ok(statuses.every((s) => s.storageDisabled === true));
  assert.equal(reg.detectDuplicateProjectIds().length, 0);
});

// 5. Hash-based SPA Router (GitHub Pages compatible)
await test('HashRouter normalizes paths, extracts params, and falls back to 404', async () => {
  const { HashRouter } = await imp('js/core/router.js');
  const router = new HashRouter({
    outlet: null,
    routes: [
      { path: '/', theme: 'echo-core' },
      { path: '/animus', theme: 'animus' },
      { path: '/brotherhood/teams/:teamId', theme: 'brotherhood' }
    ],
    notFoundRoute: { path: '/404', theme: 'echo-core' }
  });

  assert.equal(router.normalizePath('#/animus/?view=list'), '/animus');
  const matched = router.matchRoute('/brotherhood/teams/alpha-01');
  assert.equal(matched.route.path, '/brotherhood/teams/:teamId');
  assert.equal(matched.params.teamId, 'alpha-01');
  assert.equal(router.matchRoute('/non-existent').route.path, '/404');
});

// 6. Zero-Waste Cache, Quota Tracker & BaseFirebaseService guardrails
await test('Zero-Waste Cache, Quota Tracker, and BaseFirebaseService guards behave correctly', async () => {
  const { ZeroWasteCache } = await imp('js/core/cache.js');
  const cache = new ZeroWasteCache({ defaultTtlMs: 5000 });
  let calls = 0;
  const fetcher = () => new Promise((resolve) => setTimeout(() => { calls += 1; resolve('ok'); }, 15));
  const [a, b] = await Promise.all([cache.getOrFetch('q', fetcher), cache.getOrFetch('q', fetcher)]);
  assert.equal(calls, 1);
  assert.equal(a.fromCache, false);
  assert.equal(b.fromCache, true);

  const qt = await imp('js/core/quota-tracker.js');
  qt.recordRead('animus', 15, 2048);
  const tel = qt.getProjectTelemetry('animus');
  assert.equal(tel.source, 'ESTIMATED_CLIENT_SESSION');
  assert.equal(tel.warningStatus, 'HEALTHY');
  assert.equal(qt.evaluateWarningStatus({ reads: 40000, writes: 0, deletes: 0 }), 'WARNING');

  const { animusService } = await imp('js/firebase/services/animus.service.js');
  assert.throws(() => animusService.assertAllowedCollection('teams'), /IsolationGuard/);
  assert.equal(animusService.clampLimit(999), 50);
  assert.throws(() => animusService.assertPayloadSize({ huge: 'x'.repeat(20000) }), /ZeroWasteGuard/);
});

// 7. All 6 independent Data Models & Input Validation
await test('All 6 independent Data Models validate inputs properly', async () => {
  const mId = await imp('js/models/identity.model.js');
  assert.equal(mId.validateUsername('CONTZ104').valid, true);
  assert.equal(mId.validateUsername('x').valid, false);

  const mAn = await imp('js/models/animus.model.js');
  assert.equal(mAn.validateGroupInput({ name: 'The Hidden Ones' }).valid, true);

  const mBr = await imp('js/models/brotherhood.model.js');
  assert.equal(mBr.validateTeamInput({ organizationId: 'org-1', name: 'Team Shadow', capacity: 10 }).valid, true);

  const mEv = await imp('js/models/eagle-vision.model.js');
  assert.equal(mEv.SEED_HISTORICAL_LOCATIONS.length, 5);
  assert.equal(mEv.validateCoordinates(43.7696, 11.2558).valid, true);

  const mIn = await imp('js/models/initiates.model.js');
  assert.equal(
    mIn.validateArchiveEntry({
      title: 'Renaissance Florence',
      summary: 'Verified historical overview of 15th-century Florence.',
      classification: mIn.CONTENT_CLASSIFICATION.REAL_HISTORY
    }).valid,
    true
  );
  assert.equal(
    mIn.validateArchiveEntry({ title: 'Bad', summary: 'Missing classification type.', classification: 'unknown' }).valid,
    false
  );

  const mAb = await imp('js/models/abstergo.model.js');
  assert.equal(mAb.validateReportInput({ targetType: 'chat', targetId: 'm1', reason: 'Inappropriate message content.' }).valid, true);
});

// 8. Required Phase 01 documentation & deny-by-default rules exist
await test('All mandatory Phase 01 docs and deny-by-default Firestore rules exist', () => {
  const requiredDocs = [
    'README.md',
    'docs/PROJECT_ARCHITECTURE.md',
    'docs/DEVELOPMENT_ROADMAP.md',
    'docs/FIREBASE_SETUP_GUIDE.md',
    'docs/FIREBASE_RESOURCE_OPTIMIZATION.md',
    'docs/DATABASE_ARCHITECTURE.md',
    'docs/SECURITY_GUIDELINES.md',
    'tests/README.md'
  ];
  for (const rel of requiredDocs) {
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Missing documentation file: ${rel}`);
    assert.ok(fs.statSync(full).size > 300, `Documentation file unexpectedly small: ${rel}`);
  }

  const ruleFiles = ['identity', 'animus', 'brotherhood', 'eagle-vision', 'initiates', 'abstergo'];
  for (const name of ruleFiles) {
    const ruleSrc = fs.readFileSync(path.join(ROOT, 'firestore-rules', `${name}.rules`), 'utf8');
    assert.ok(ruleSrc.includes('allow read, write: if false;'), `Rule file ${name}.rules must be deny-by-default`);
  }
});

console.log(`\nALL ${passed} PHASE 01 VERIFICATION SUITES PASSED.`);

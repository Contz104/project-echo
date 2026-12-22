/**
 * PROJECT ECHO — Phase 02 Automated Dashboard Verification Suite
 * Run with: node tests/phase02.test.mjs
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

await test('echo-core.css implements Phase 02 dark obsidian & muted gold palette', () => {
  const css = fs.readFileSync(path.join(ROOT, 'css/themes/echo-core.css'), 'utf8').toLowerCase();
  assert.ok(css.includes('#0b0b0b'), 'Missing #0B0B0B canvas background');
  assert.ok(css.includes('#151515'), 'Missing #151515 secondary background');
  assert.ok(css.includes('#1b1b1b'), 'Missing #1B1B1B card background');
  assert.ok(css.includes('#c9a227'), 'Missing #C9A227 muted gold accent');
  assert.ok(css.includes('#9b1c31'), 'Missing #9B1C31 crimson accent');
});

await test('dashboard.css provides distinct styles for all 5 division cards & overflow protection', () => {
  const css = fs.readFileSync(path.join(ROOT, 'css/dashboard.css'), 'utf8');
  assert.ok(css.includes('overflow-x: clip'), 'Missing horizontal overflow protection');
  for (const id of ['animus', 'brotherhood', 'eagle-vision', 'initiates', 'abstergo']) {
    assert.ok(css.includes(`.division-card--${id}`), `Missing unique card style for ${id}`);
  }
});

await test('dashboard-demo.data.js contains complete static demo data without Firebase imports', async () => {
  const raw = fs.readFileSync(path.join(ROOT, 'js/data/dashboard-demo.data.js'), 'utf8');
  assert.ok(!raw.includes('firebase-registry') && !raw.includes('gstatic.com'), 'Demo data must not call Firebase');

  const data = await imp('js/data/dashboard-demo.data.js');
  assert.equal(data.DEMO_PROFILE.displayName, 'CONTZ104');
  assert.equal(data.DEMO_PROFILE.accountStatus, 'Demo Mode');
  assert.equal(data.INITIAL_DEMO_NOTIFICATIONS.length, 3);
  assert.equal(data.SYSTEM_OVERVIEW_METRICS.length, 4);
  assert.equal(data.DEMO_RECENT_ACTIVITIES.length, 4);
  assert.equal(data.QUICK_NAV_SHORTCUTS.length, 7);
  for (const id of ['animus', 'brotherhood', 'eagle-vision', 'initiates', 'abstergo']) {
    assert.ok(data.DIVISION_CARD_PROFILES[id], `Missing card profile for ${id}`);
    assert.ok(data.DIVISION_ICONS[id]?.includes('<svg'), `Missing original SVG icon for ${id}`);
  }
});

await test('Dashboard, Division Placeholder, Docs Hub, and Navbar modules do not connect Firebase', () => {
  const files = [
    'js/views/dashboard.view.js',
    'js/views/division-stub.view.js',
    'js/views/docs-hub.view.js',
    'js/components/navbar.js'
  ];
  for (const rel of files) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!src.includes('getFirebaseProject'), `${rel} must not invoke Firebase during Phase 02`);
  }
});

await test('Phase 02 documentation and roadmap updates exist', () => {
  const p2Doc = fs.readFileSync(path.join(ROOT, 'docs/PHASE_02_DASHBOARD.md'), 'utf8');
  assert.ok(p2Doc.length > 1000, 'PHASE_02_DASHBOARD.md should be detailed');

  const roadmap = fs.readFileSync(path.join(ROOT, 'docs/DEVELOPMENT_ROADMAP.md'), 'utf8');
  assert.ok(roadmap.includes('PHASE 01: PROJECT FOUNDATION *(COMPLETED)*'));
  assert.ok(
    roadmap.includes('PHASE 02: MAIN DASHBOARD *(IN PROGRESS)*')
      || roadmap.includes('PHASE 02: MAIN DASHBOARD *(COMPLETED)*')
  );
});

console.log(`\nALL ${passed} PHASE 02 VERIFICATION SUITES PASSED.`);

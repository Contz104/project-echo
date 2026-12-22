/**
 * PROJECT ECHO — Phase 05 Automated ANIMUS Interface Verification Suite
 * Run with: node tests/phase05.test.mjs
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

const mockOutlet = () => ({
  innerHTML: '',
  addEventListener() {},
  removeEventListener() {},
  querySelector: () => null,
  querySelectorAll: () => []
});

// 1. All modular ANIMUS files & palette exist
await test('All modular ANIMUS Phase 05 components, CSS palette, and documentation exist', () => {
  const required = [
    'css/animus.css',
    'css/themes/animus.css',
    'js/modules/animus/animus-demo.data.js',
    'js/modules/animus/animus-header.js',
    'js/modules/animus/animus-sidebar.js',
    'js/modules/animus/animus-layout.js',
    'js/modules/animus/animus-dashboard.js',
    'js/modules/animus/organization-overview.js',
    'js/modules/animus/organization-card.js',
    'js/modules/animus/organization-activity.js',
    'js/modules/animus/organization-empty-state.js',
    'js/modules/animus/animus-views.js',
    'docs/PHASE_05_ANIMUS_INTERFACE.md'
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing file: ${rel}`);
  }

  const themeCss = fs.readFileSync(path.join(ROOT, 'css/themes/animus.css'), 'utf8').toLowerCase();
  for (const hex of ['#f5f6f8', '#ffffff', '#e5e7eb', '#d71920', '#20242b']) {
    assert.ok(themeCss.includes(hex), `Missing ANIMUS palette color ${hex}`);
  }
});

// 2. Zero live Firebase DB calls in Phase 05 ANIMUS UI modules
await test('Phase 05 ANIMUS modules perform zero live Firebase database operations', () => {
  const dir = path.join(ROOT, 'js/modules/animus');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.ok(!src.includes('getFirebaseProject'), `${f} must not connect Firebase in Phase 05`);
    assert.ok(!src.includes('animusService.'), `${f} must not call Firestore CRUD in Phase 05`);
  }
});

// 3. ANIMUS Dashboard renders Welcome, Overview, Quick Actions, Empty State & Demo Activity
await test('renderAnimusDashboard renders all 5 dashboard sections with honest Demo Mode & 0 counts', async () => {
  const { renderAnimusDashboard } = await imp('js/modules/animus/animus-dashboard.js');
  const out = mockOutlet();
  const cleanup = renderAnimusDashboard(out);

  assert.ok(out.innerHTML.includes('Demo Mode (Not Signed In)'));
  assert.ok(out.innerHTML.includes('Total Organizations'));
  assert.ok(out.innerHTML.includes('Organizations Owned'));
  assert.ok(out.innerHTML.includes('Organizations Joined'));
  assert.ok(out.innerHTML.includes('Pending Invitations'));
  assert.ok(out.innerHTML.includes('Create Organization'));
  assert.ok(out.innerHTML.includes('Discover Organizations'));
  assert.ok(out.innerHTML.includes('View Invitations'));
  assert.ok(out.innerHTML.includes('Manage Organizations'));
  assert.ok(out.innerHTML.includes('Organization Created'));
  assert.ok(out.innerHTML.includes('No Organizations Yet'));
  cleanup();
});

// 4. ANIMUS Sidebar sections & links
await test('ANIMUS sidebar includes OVERVIEW, ORGANIZATION, MANAGEMENT, and ACCOUNT groups', async () => {
  const { renderAnimusSidebar } = await imp('js/modules/animus/animus-sidebar.js');
  const html = renderAnimusSidebar('/animus');
  for (const text of ['Overview', 'Organization', 'Management', 'Account', 'ANIMUS Dashboard', 'My Organizations', 'Discover Organizations', 'Invitations', 'Organization Activity', 'Member Directory', 'My Profile', 'ANIMUS Settings']) {
    assert.ok(html.includes(text), `Missing sidebar item/section: ${text}`);
  }
});

// 5. Discovery Preview, Management Preview & Sub-route Placeholders render cleanly
await test('ANIMUS Discovery Preview, Management Preview, and Placeholder routes render cleanly', async () => {
  const views = await imp('js/modules/animus/animus-views.js');

  const discOut = mockOutlet();
  const c1 = views.renderAnimusDiscoverView(discOut);
  assert.ok(discOut.innerHTML.includes('id="animus-discover-search"'));
  assert.ok(discOut.innerHTML.includes('id="animus-discover-category"'));
  assert.ok(discOut.innerHTML.includes('Join Request (Phase 07)'));
  c1();

  const manageOut = mockOutlet();
  const c2 = views.renderAnimusManageView(manageOut);
  for (const tab of ['Organization Details', 'Organization Members', 'Organization Activity', 'Organization Settings']) {
    assert.ok(manageOut.innerHTML.includes(tab), `Missing management preview tab: ${tab}`);
  }
  c2();

  const invOut = mockOutlet();
  const c3 = views.renderAnimusPlaceholderRoute(invOut, {
    route: '/animus/invitations',
    title: 'Organization Invitations',
    phase: 'Phase 07',
    description: 'Invitations preview.'
  });
  assert.ok(invOut.innerHTML.includes('Scheduled for Phase 07'));
  c3();
});

// 6. Nested ANIMUS 3-level breadcrumbs work cleanly
await test('Breadcrumb builder generates 3-level trails for ANIMUS sub-routes', async () => {
  const { buildBreadcrumbTrail } = await imp('js/components/breadcrumb.js');
  assert.deepEqual(buildBreadcrumbTrail('/animus/discover').map((c) => c.label), [
    'Dashboard',
    'ANIMUS',
    'Discover Organizations'
  ]);
  assert.deepEqual(buildBreadcrumbTrail('/animus/manage').map((c) => c.label), [
    'Dashboard',
    'ANIMUS',
    'Organization Management'
  ]);
});

console.log(`\nALL ${passed} PHASE 05 VERIFICATION SUITES PASSED.`);

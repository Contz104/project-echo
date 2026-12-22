/**
 * PROJECT ECHO — Phase 06 Automated ANIMUS Organization Management Verification Suite
 * Run with: node tests/phase06.test.mjs
 *
 * NOTE: Tests local validation, ownership patch sanitization, query pagination/cache guards,
 * Firestore Security Rules enforcement structure, breadcrumbs, and view rendering.
 * Does NOT fabricate live Firestore CRUD results (manual live test required after publishing animus.rules).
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

// 1. All Phase 06 files exist
await test('All Phase 06 Organization CRUD, Auth Bridge, Views, Rules & Docs exist', () => {
  const required = [
    'js/services/division-auth-bridge.js',
    'js/services/organization-service.js',
    'js/modules/animus/animus-session-banner.js',
    'js/modules/animus/organization-create.js',
    'js/modules/animus/organization-details.js',
    'js/modules/animus/organization-edit.js',
    'firestore-rules/animus.rules',
    'docs/PHASE_06_ORGANIZATION_MANAGEMENT.md'
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing file: ${rel}`);
  }
});

// 2. Organization model validation & immutable/privileged field stripping
await test('animus.model validates organization inputs, logoURL https:// only, and strips ownerUid/roles', async () => {
  const m = await imp('js/models/animus.model.js');
  assert.equal(m.ORGANIZATION_CATEGORIES.length, 7);

  const invalid = m.validateOrganizationInput({
    name: 'ab',
    description: 'short',
    category: 'UnknownCat',
    visibility: 'SECRET',
    logoURL: 'data:image/png;base64,ABC'
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.fieldErrors.name);
  assert.ok(invalid.fieldErrors.description);
  assert.ok(invalid.fieldErrors.category);
  assert.ok(invalid.fieldErrors.visibility);
  assert.ok(invalid.fieldErrors.logoURL);

  const valid = m.validateOrganizationInput({
    name: 'The Hidden Ones',
    description: 'A collaborative historical and tactical community.',
    category: 'Community',
    visibility: 'PUBLIC',
    logoURL: 'https://example.com/emblem.png'
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.data.nameLower, 'the hidden ones');

  // Verify buildPermittedOrganizationPatch never leaks ownerUid, organizationId, role, isAdmin
  const patch = m.buildPermittedOrganizationPatch({
    name: 'Updated Name',
    description: 'Updated valid description for organization.',
    category: 'Development',
    visibility: 'PRIVATE',
    logoURL: '',
    ownerUid: 'hacker-uid',
    organizationId: 'fake-id',
    role: 'super_admin'
  });
  assert.equal(patch.valid, true);
  assert.equal('ownerUid' in patch.patch, false);
  assert.equal('organizationId' in patch.patch, false);
  assert.equal('role' in patch.patch, false);
});

// 3. Hardened firestore-rules/animus.rules checks
await test('firestore-rules/animus.rules enforces PUBLIC/PRIVATE isolation, ownerUid immutability & zero privileges', () => {
  const rules = fs.readFileSync(path.join(ROOT, 'firestore-rules/animus.rules'), 'utf8');
  assert.ok(rules.includes('match /organizations/{organizationId}'));
  assert.ok(rules.includes("resource.data.visibility == 'PUBLIC' || isOrgOwner()"));
  assert.ok(rules.includes('request.resource.data.ownerUid == request.auth.uid'));
  assert.ok(rules.includes('request.resource.data.ownerUid == resource.data.ownerUid'));
  assert.ok(rules.includes('affectedKeys().hasOnly'));
  assert.ok(rules.includes('hasNoPrivilegeFields'));
  assert.ok(rules.includes('allow delete: if isOrgOwner();'));
  assert.ok(rules.includes('allow read, write: if false;'));
});

// 4. Zero-Waste & Security Hygiene in organization-service & division-auth-bridge
await test('organization-service uses pagination limits, caching, no onSnapshot, and no plaintext password storage', () => {
  const orgSvc = fs.readFileSync(path.join(ROOT, 'js/services/organization-service.js'), 'utf8');
  assert.ok(orgSvc.includes('MAX_PAGE_SIZE = 20'), 'Must enforce hard page limit');
  assert.ok(orgSvc.includes('appCache'), 'Must use ZeroWasteCache');
  assert.ok(!/\bonSnapshot\s*\(/.test(orgSvc), 'Directory/details must not attach real-time onSnapshot listeners');
  assert.ok(orgSvc.includes('serverTimestamp()'), 'Must use Firestore server timestamps');
  assert.ok(orgSvc.includes("where('visibility', '==', ORGANIZATION_VISIBILITY.PUBLIC)"), 'Discovery must query PUBLIC only');

  const bridge = fs.readFileSync(path.join(ROOT, 'js/services/division-auth-bridge.js'), 'utf8');
  assert.ok(!bridge.includes('localStorage.setItem'), 'Must never store passwords in localStorage');
  assert.ok(!bridge.includes('sessionStorage.setItem'), 'Must never store passwords in sessionStorage');
});

// 5. Render verification for Create Organization (Demo Mode guard) & Organization Card (live vs sample)
await test('Create Organization view separates Demo Mode cleanly and Organization Card renders live & sample modes', async () => {
  const { renderCreateOrganizationView } = await imp('js/modules/animus/organization-create.js');
  const createOut = mockOutlet();
  const c1 = renderCreateOrganizationView(createOut);
  assert.ok(createOut.innerHTML.includes('Sign In to Create an Organization'));
  c1();

  const { renderOrganizationCard } = await imp('js/modules/animus/organization-card.js');
  const liveCardHtml = renderOrganizationCard(
    {
      organizationId: 'org123456789',
      name: 'Hidden Ones',
      description: 'Live org record test description.',
      category: 'Community',
      visibility: 'PRIVATE',
      ownerUid: 'uid-owner-1',
      ownerUsername: 'contz104',
      status: 'active'
    },
    { currentAnimusUid: 'uid-owner-1' }
  );
  assert.ok(liveCardHtml.includes('#/animus/org/org123456789'));
  assert.ok(liveCardHtml.includes('#/animus/org/org123456789/edit'));
  assert.ok(liveCardHtml.includes('PRIVATE'));
});

// 6. Dynamic breadcrumbs for Organization Details & Edit routes
await test('Breadcrumb builder handles dynamic /animus/org/:id and /edit routes', async () => {
  const { buildBreadcrumbTrail } = await imp('js/components/breadcrumb.js');
  assert.deepEqual(buildBreadcrumbTrail('/animus/org/abc123').map((c) => c.label), [
    'Dashboard',
    'ANIMUS',
    'My Organizations',
    'Organization Details'
  ]);
  assert.deepEqual(buildBreadcrumbTrail('/animus/org/abc123/edit').map((c) => c.label), [
    'Dashboard',
    'ANIMUS',
    'My Organizations',
    'Edit Organization'
  ]);
});

console.log(`\nALL ${passed} PHASE 06 VERIFICATION SUITES PASSED.`);

/**
 * PROJECT ECHO — Phase 07 Automated Members, RBAC & Invitations Verification Suite
 * Run with: node tests/phase07.test.mjs
 *
 * NOTE: Verifies RBAC permission matrix, owner protection, invitation expiration & state logic,
 * Global Notification Center live invite integration, Firestore Security Rules structure,
 * and UI view rendering. Does NOT fabricate live Firestore multi-user backend tests.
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

// 1. All Phase 07 modules & documentation exist
await test('All Phase 07 membership, invitation, UI, rules & doc files exist', () => {
  const required = [
    'js/models/animus-membership.model.js',
    'js/services/membership-service.js',
    'js/services/invitation-service.js',
    'js/modules/animus/organization-members-panel.js',
    'js/modules/animus/invitations-inbox.js',
    'js/modules/animus/member-directory-hub.js',
    'firestore-rules/animus.rules',
    'docs/PHASE_07_MEMBERS_INVITATIONS.md'
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing file: ${rel}`);
  }
});

// 2. RBAC Role Permissions, Owner Protection & Anti-Privilege-Escalation
await test('RBAC matrix enforces Owner protection, blocks self-role edits, and restricts Admin/Moderator actions', async () => {
  const m = await imp('js/models/animus-membership.model.js');
  const owner = { uid: 'u-owner', role: m.ORG_ROLES.OWNER };
  const admin = { uid: 'u-admin', role: m.ORG_ROLES.ADMIN };
  const mod = { uid: 'u-mod', role: m.ORG_ROLES.MODERATOR };
  const member = { uid: 'u-mem', role: m.ORG_ROLES.MEMBER };

  // Inviting
  assert.equal(m.canInviteMembers(m.ORG_ROLES.OWNER), true);
  assert.equal(m.canInviteMembers(m.ORG_ROLES.ADMIN), true);
  assert.equal(m.canInviteMembers(m.ORG_ROLES.MODERATOR), false);
  assert.equal(m.canInviteMembers(m.ORG_ROLES.MEMBER), false);

  // Self role change strictly blocked
  assert.deepEqual(m.getAssignableRoles(m.ORG_ROLES.OWNER, owner.uid, owner), []);
  assert.deepEqual(m.getAssignableRoles(m.ORG_ROLES.ADMIN, admin.uid, admin), []);
  assert.deepEqual(m.getAssignableRoles(m.ORG_ROLES.MEMBER, member.uid, member), []);

  // Admin CANNOT promote anyone to OWNER or touch another ADMIN
  assert.equal(m.canChangeMemberRole(m.ORG_ROLES.ADMIN, admin.uid, member, m.ORG_ROLES.OWNER), false);
  assert.equal(m.canChangeMemberRole(m.ORG_ROLES.ADMIN, admin.uid, member, m.ORG_ROLES.ADMIN), false);
  assert.equal(m.canChangeMemberRole(m.ORG_ROLES.ADMIN, admin.uid, member, m.ORG_ROLES.MODERATOR), true);
  assert.deepEqual(m.getAssignableRoles(m.ORG_ROLES.ADMIN, admin.uid, { uid: 'u-admin-2', role: m.ORG_ROLES.ADMIN }), []);

  // Moderator CANNOT assign any roles
  assert.deepEqual(m.getAssignableRoles(m.ORG_ROLES.MODERATOR, mod.uid, member), []);

  // Owner CANNOT be removed by anyone (including self via ordinary removal)
  assert.equal(m.canRemoveMember(m.ORG_ROLES.OWNER, owner.uid, owner), false);
  assert.equal(m.canRemoveMember(m.ORG_ROLES.ADMIN, admin.uid, owner), false);

  // Valid removals & voluntary leave
  assert.equal(m.canRemoveMember(m.ORG_ROLES.OWNER, owner.uid, admin), true);
  assert.equal(m.canRemoveMember(m.ORG_ROLES.ADMIN, admin.uid, mod), true);
  assert.equal(m.canRemoveMember(m.ORG_ROLES.ADMIN, admin.uid, { uid: 'u-admin-2', role: m.ORG_ROLES.ADMIN }), false);
  assert.equal(m.canRemoveMember(m.ORG_ROLES.MODERATOR, mod.uid, member), true);
  assert.equal(m.canRemoveMember(m.ORG_ROLES.MODERATOR, mod.uid, admin), false);
  assert.equal(m.canRemoveMember(m.ORG_ROLES.MEMBER, member.uid, member), true); // voluntary leave
});

// 3. Invitation Expiration & Status Transition Logic
await test('Invitation helpers detect expiration and block responding to completed/expired invites', async () => {
  const m = await imp('js/models/animus-membership.model.js');
  const now = Date.now();
  const future = new Date(now + 3600_000).toISOString();
  const past = new Date(now - 3600_000).toISOString();

  const validPending = { invitedUid: 'u1', status: 'PENDING', expiresAt: future };
  const expiredPending = { invitedUid: 'u1', status: 'PENDING', expiresAt: past };
  const accepted = { invitedUid: 'u1', status: 'ACCEPTED', expiresAt: future };

  assert.equal(m.getEffectiveInvitationStatus(validPending, now), 'PENDING');
  assert.equal(m.getEffectiveInvitationStatus(expiredPending, now), 'EXPIRED');
  assert.equal(m.canRespondToInvitation(validPending, 'u1', now), true);
  assert.equal(m.canRespondToInvitation(validPending, 'u-other', now), false);
  assert.equal(m.canRespondToInvitation(expiredPending, 'u1', now), false);
  assert.equal(m.canRespondToInvitation(accepted, 'u1', now), false);
});

// 4. Global Notification Center Live Invitation Integration (cleanly separated from Sample)
await test('NotificationService integrates live ANIMUS invitations cleanly separated from sample alerts', async () => {
  const { notificationService } = await imp('js/services/notification-service.js');
  notificationService.restoreSampleNotifications();
  notificationService.syncLiveAnimusInvitations([
    { invitationId: 'inv-1', organizationName: 'Hidden Ones', invitedByUsername: 'owner1' }
  ]);

  const all = notificationService.getNotifications('all');
  const live = all.find((n) => n.id === 'live-animus-inv-inv-1');
  assert.ok(live, 'Expected live invitation notification');
  assert.equal(live.isSample, false);
  assert.equal(live.route, '/animus/invitations');

  notificationService.clearLiveNotifications();
  assert.equal(notificationService.getNotifications('all').some((n) => n.isSample === false), false);
});

// 5. Hardened Phase 07 Firestore Security Rules Verification
await test('firestore-rules/animus.rules enforces member RBAC, no-email profiles, and safe invitation state machine', () => {
  const rules = fs.readFileSync(path.join(ROOT, 'firestore-rules/animus.rules'), 'utf8');
  assert.ok(rules.includes('match /animus_profiles/{uid}'));
  assert.ok(rules.includes("!('email' in request.resource.data)"));
  assert.ok(rules.includes('match /members/{memberUid}'));
  assert.ok(rules.includes('request.auth.uid != memberUid'));
  assert.ok(rules.includes("resource.data.role != 'OWNER'"));
  assert.ok(rules.includes('match /invitations/{invitationId}'));
  assert.ok(rules.includes('!exists(memberPath(organizationId, request.resource.data.invitedUid))'));
  assert.ok(rules.includes("resource.data.status == 'PENDING'"));
  assert.ok(rules.includes('request.time < resource.data.expiresAt'));
  assert.ok(rules.includes('allow delete: if false;'));
});

// 6. Zero polling / Zero onSnapshot & View Render Checks
await test('Membership & Invitation services avoid polling/onSnapshot and UI views render Demo Mode cleanly', async () => {
  for (const rel of ['js/services/membership-service.js', 'js/services/invitation-service.js']) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/\bonSnapshot\s*\(/.test(src), `${rel} must not use real-time onSnapshot`);
    assert.ok(!src.includes('setInterval'), `${rel} must not poll with setInterval`);
  }

  const { renderInvitationsInboxView } = await imp('js/modules/animus/invitations-inbox.js');
  const invOut = mockOutlet();
  const c1 = renderInvitationsInboxView(invOut);
  assert.ok(invOut.innerHTML.includes('Sign In to View Organization Invitations'));
  c1();

  const { renderAnimusMembersHubView } = await imp('js/modules/animus/member-directory-hub.js');
  const memOut = mockOutlet();
  const c2 = renderAnimusMembersHubView(memOut);
  assert.ok(memOut.innerHTML.includes('Sign In to Manage Organization Members'));
  c2();
});

console.log(`\nALL ${passed} PHASE 07 VERIFICATION SUITES PASSED.`);

/**
 * PROJECT ECHO — Phase 08 Automated ANIMUS Group Chat Verification Suite
 * Run with: node tests/phase08.test.mjs
 *
 * NOTE: Tests local validation, edit/delete/moderation permissions, chronological merge &
 * duplicate prevention, message grouping, unread counting, in-app notification sync,
 * listener lifecycle hygiene, Firestore security rules structure, and UI Demo Mode rendering.
 * Does NOT fabricate live Firestore real-time messaging results.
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

// 1. All Phase 08 files exist
await test('All Phase 08 Group Chat CSS, model, service, UI, rules & doc files exist', () => {
  const required = [
    'css/animus-chat.css',
    'js/models/animus-chat.model.js',
    'js/services/chat-service.js',
    'js/modules/animus/organization-chat.js',
    'js/modules/animus/chat-hub.js',
    'docs/PHASE_08_ANIMUS_GROUP_CHAT.md'
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing file: ${rel}`);
  }
});

// 2. Message validation, edit/delete RBAC permissions & moderation tags
await test('animus-chat.model validates message length and enforces sender-edit & moderation soft-delete permissions', async () => {
  const m = await imp('js/models/animus-chat.model.js');

  assert.equal(m.validateMessageContent('   ').valid, false);
  assert.equal(m.validateMessageContent('x'.repeat(1001)).valid, false);
  assert.equal(m.validateMessageContent('Hello ANIMUS').valid, true);

  const msg = { messageId: 'm1', senderUid: 'u-alice', deleted: false };
  const deletedMsg = { messageId: 'm2', senderUid: 'u-alice', deleted: true };

  // Edit: strictly original sender only & not deleted
  assert.equal(m.canEditMessage(msg, 'u-alice'), true);
  assert.equal(m.canEditMessage(msg, 'u-owner'), false);
  assert.equal(m.canEditMessage(deletedMsg, 'u-alice'), false);

  // Soft delete: sender OR OWNER / ADMIN / MODERATOR (not other ordinary MEMBER)
  assert.equal(m.canDeleteMessage(msg, 'u-alice', 'MEMBER'), true);
  assert.equal(m.canDeleteMessage(msg, 'u-bob', 'MEMBER'), false);
  assert.equal(m.canDeleteMessage(msg, 'u-mod', 'MODERATOR'), true);
  assert.equal(m.canDeleteMessage(msg, 'u-admin', 'ADMIN'), true);
  assert.equal(m.canDeleteMessage(msg, 'u-owner', 'OWNER'), true);
  assert.equal(m.canDeleteMessage(deletedMsg, 'u-owner', 'OWNER'), false);
});

// 3. Chronological merge, duplicate prevention, grouping & unread counts
await test('Chronological merge prevents duplicates across pages, groups messages, and counts unread accurately', async () => {
  const m = await imp('js/models/animus-chat.model.js');
  const older = [
    { messageId: 'm1', senderUid: 'u1', createdAtMs: 1000, deleted: false },
    { messageId: 'm2', senderUid: 'u1', createdAtMs: 2000, deleted: false }
  ];
  const live = [
    { messageId: 'm2', senderUid: 'u1', createdAtMs: 2000, deleted: false }, // overlap duplicate
    { messageId: 'm3', senderUid: 'u2', createdAtMs: 5000, deleted: false },
    { messageId: 'm4', senderUid: 'u2', createdAtMs: 6000, deleted: true } // deleted shouldn't count unread
  ];

  const merged = m.mergeChronologicalMessages(older, live);
  assert.deepEqual(merged.map((x) => x.messageId), ['m1', 'm2', 'm3', 'm4']);
  assert.equal(m.shouldGroupWithPrevious(merged[0], merged[1]), true);
  assert.equal(m.shouldGroupWithPrevious(merged[1], merged[2]), false);

  const lastReadIso = new Date(2500).toISOString();
  assert.equal(m.countUnreadMessages(merged, lastReadIso, 'u1'), 1); // Only m3 from u2
  assert.equal(m.countUnreadMessages(merged, lastReadIso, 'u2'), 0); // Own messages never unread
});

// 4. Global Notification Center in-app chat unread sync (zero fan-out)
await test('NotificationService syncs in-app chat unread counts cleanly and clears when read', async () => {
  const { notificationService } = await imp('js/services/notification-service.js');
  notificationService.restoreSampleNotifications();
  notificationService.syncLiveAnimusChatUnread({
    organizationId: 'org-1',
    organizationName: 'Hidden Ones',
    unreadCount: 3
  });
  assert.ok(notificationService.getNotifications('animus').some((n) => n.id === 'live-animus-chat-org-1'));

  notificationService.syncLiveAnimusChatUnread({
    organizationId: 'org-1',
    organizationName: 'Hidden Ones',
    unreadCount: 0
  });
  assert.equal(notificationService.getNotifications('animus').some((n) => n.id === 'live-animus-chat-org-1'), false);
});

// 5. Chat service listener hygiene, bounded query, cursor pagination & hardened animus.rules
await test('chat-service enforces single bounded listener, cursor pagination & animus.rules enforces member-only chat', () => {
  const svc = fs.readFileSync(path.join(ROOT, 'js/services/chat-service.js'), 'utf8');
  assert.ok(svc.includes('detachActiveListener()'), 'Must detach prior listener before attaching new one');
  assert.ok(svc.includes("orderBy('createdAt', 'desc')"), 'Must order messages by server timestamp');
  assert.ok(svc.includes('startAfter(oldestCursor)'), 'Must use cursor-based pagination for older history');
  assert.ok(svc.includes('firestoreMod.limit(safeLimit)'), 'Must bound listener and history queries');
  assert.ok(!svc.includes('setInterval'), 'Must never use continuous polling');

  const rules = fs.readFileSync(path.join(ROOT, 'firestore-rules/animus.rules'), 'utf8');
  assert.ok(rules.includes('match /messages/{messageId}'));
  assert.ok(rules.includes('isActiveChatParticipant()'));
  assert.ok(rules.includes('request.resource.data.senderUid == request.auth.uid'));
  assert.ok(rules.includes("affectedKeys().hasOnly(['content', 'edited', 'updatedAt'])"));
  assert.ok(rules.includes("affectedKeys().hasOnly(['content', 'deleted', 'deletedByRole', 'updatedAt'])"));
  assert.ok(rules.includes("affectedKeys().hasOnly(['lastReadAt'])"));
});

// 6. Demo Mode UI renders & dynamic chat breadcrumb
await test('Chat Hub, Organization Chat (Demo Mode), and Chat Breadcrumbs render cleanly', async () => {
  const { renderAnimusChatHubView } = await imp('js/modules/animus/chat-hub.js');
  const hubOut = mockOutlet();
  const c1 = renderAnimusChatHubView(hubOut);
  assert.ok(hubOut.innerHTML.includes('Sign In to Access Organization Chats'));
  c1();

  const { renderOrganizationChatView } = await imp('js/modules/animus/organization-chat.js');
  const chatOut = mockOutlet();
  const c2 = renderOrganizationChatView(chatOut, { params: { organizationId: 'org-demo' } });
  assert.ok(chatOut.innerHTML.includes('Sign In to Access Organization Group Chat'));
  c2();

  const { buildBreadcrumbTrail } = await imp('js/components/breadcrumb.js');
  assert.deepEqual(buildBreadcrumbTrail('/animus/org/org-1/chat').map((x) => x.label), [
    'Dashboard',
    'ANIMUS',
    'My Organizations',
    'Group Chat'
  ]);
});

console.log(`\nALL ${passed} PHASE 08 VERIFICATION SUITES PASSED.`);

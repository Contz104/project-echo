/**
 * PROJECT ECHO — Phase 04 Automated Global Navigation & Profile Verification Suite
 * Run with: node tests/phase04.test.mjs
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

// 1. Required Phase 04 files & persistent shell structure in index.html
await test('Phase 04 global layout, sidebar, breadcrumb, notification & doc files exist', () => {
  const files = [
    'css/layout.css',
    'js/components/sidebar.js',
    'js/components/breadcrumb.js',
    'js/components/ui-components.js',
    'js/services/notification-service.js',
    'js/services/ui-preferences.service.js',
    'js/modules/notifications/notifications.js',
    'js/views/settings-placeholder.view.js',
    'docs/PHASE_04_GLOBAL_NAVIGATION.md'
  ];
  for (const rel of files) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing file: ${rel}`);
  }

  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(html.includes('./css/layout.css'), 'index.html must link css/layout.css');
  assert.ok(html.includes('id="app-sidebar"'), 'index.html must include #app-sidebar');
  assert.ok(html.includes('id="app-breadcrumb"'), 'index.html must include #app-breadcrumb');
  assert.ok(html.includes('id="app-main"'), 'index.html must preserve #app-main');
});

// 2. Breadcrumb navigation trails
await test('Breadcrumb builder generates accurate trails for dashboard, divisions, profile & notifications', async () => {
  const { buildBreadcrumbTrail } = await imp('js/components/breadcrumb.js');

  const home = buildBreadcrumbTrail('/');
  assert.equal(home.length, 1);
  assert.equal(home[0].label, 'Dashboard');

  const animus = buildBreadcrumbTrail('/animus');
  assert.deepEqual(animus.map((c) => c.label), ['Dashboard', 'ANIMUS']);

  const profile = buildBreadcrumbTrail('/profile');
  assert.deepEqual(profile.map((c) => c.label), ['Dashboard', 'My Profile']);

  const notifs = buildBreadcrumbTrail('/notifications');
  assert.deepEqual(notifs.map((c) => c.label), ['Dashboard', 'Notifications']);

  const missing = buildBreadcrumbTrail('/unknown-xyz');
  assert.deepEqual(missing.map((c) => c.label), ['Dashboard', 'Not Found']);
});

// 3. Modular Notification Service (filtering, read/unread, mark all, clear, restore, zero polling)
await test('NotificationService manages sample alerts across divisions with zero Firestore polling', async () => {
  const raw = fs.readFileSync(path.join(ROOT, 'js/services/notification-service.js'), 'utf8');
  assert.ok(!raw.includes('setInterval'), 'Notification service must not poll with setInterval');
  assert.ok(!raw.includes('getFirebaseProject'), 'Phase 04 sample notification service must not make Firestore reads');

  const { notificationService } = await imp('js/services/notification-service.js');
  notificationService.restoreSampleNotifications();

  const initialAll = notificationService.getNotifications('all');
  assert.ok(initialAll.length >= 4);
  assert.ok(initialAll.every((n) => n.isSample === true));
  assert.equal(notificationService.getNotifications('animus').length, 1);

  const initialUnread = notificationService.getUnreadCount();
  assert.ok(initialUnread > 0);

  notificationService.markAllAsRead();
  assert.equal(notificationService.getUnreadCount(), 0);

  notificationService.clearAllNotifications();
  assert.equal(notificationService.getNotifications('all').length, 0);

  notificationService.restoreSampleNotifications();
  assert.equal(notificationService.getUnreadCount(), initialUnread);
});

// 4. Local UI Preferences Service (strictly non-sensitive UI prefs, 0 Firestore writes)
await test('UiPreferencesService manages sidebar/compact/theme prefs locally without touching Firebase', async () => {
  const { uiPreferencesService } = await imp('js/services/ui-preferences.service.js');
  const updated = uiPreferencesService.updateLocalUiPreferences({
    sidebarCollapsed: true,
    compactDensity: true,
    themeBehavior: 'echo-core-only'
  });
  assert.equal(updated.sidebarCollapsed, true);
  assert.equal(updated.compactDensity, true);
  assert.equal(updated.themeBehavior, 'echo-core-only');

  // Reset to defaults
  const reset = uiPreferencesService.updateLocalUiPreferences({
    sidebarCollapsed: false,
    compactDensity: false,
    themeBehavior: 'division-auto'
  });
  assert.equal(reset.sidebarCollapsed, false);
});

// 5. Shared UI Components render valid accessible HTML
await test('Shared UI components render avatars, badges, buttons, cards, nav items & form fields safely', async () => {
  const ui = await imp('js/components/ui-components.js');
  assert.ok(ui.renderAvatar({ displayName: 'Ezio Auditore' }).includes('EA'));
  assert.ok(ui.renderBadge({ label: 'Active', variant: 'success' }).includes('badge-success'));
  assert.ok(ui.renderNotificationBadge(3).includes('>3<'));
  assert.ok(ui.renderNotificationBadge(0).includes('hidden'));
  assert.ok(ui.renderButton({ label: 'Enter', href: '#/animus' }).includes('href="#/animus"'));
  assert.ok(ui.renderCard({ title: 'Test <script>' }).includes('&lt;script&gt;'));
  assert.ok(ui.renderNavItem({ route: '/animus', label: 'ANIMUS', active: true }).includes('aria-current="page"'));
  assert.ok(ui.renderFormField({ id: 'f1', label: 'Display Name', value: 'Altair' }).includes('id="f1"'));
});

// 6. Notifications View & Settings Placeholder View render cleanly
await test('Notifications View and Settings Placeholder View render with clear sample/placeholder labels', async () => {
  const mockOutlet = () => ({
    innerHTML: '',
    addEventListener() {},
    removeEventListener() {},
    querySelector: () => null,
    querySelectorAll: () => []
  });

  const { renderNotificationsView } = await imp('js/modules/notifications/notifications.js');
  const notifOut = mockOutlet();
  const cleanup1 = renderNotificationsView(notifOut);
  assert.ok(notifOut.innerHTML.includes('Sample Notification Feed'));
  assert.ok(notifOut.innerHTML.includes('ANIMUS'));
  assert.ok(notifOut.innerHTML.includes('THE BROTHERHOOD'));
  assert.ok(notifOut.innerHTML.includes('Mark All as Read'));
  cleanup1();

  const { renderSettingsPlaceholderView } = await imp('js/views/settings-placeholder.view.js');
  const setOut = mockOutlet();
  const cleanup2 = renderSettingsPlaceholderView(setOut);
  assert.ok(setOut.innerHTML.includes('Local Interface Preferences'));
  assert.ok(setOut.innerHTML.includes('0 Firestore Writes'));
  assert.ok(setOut.innerHTML.includes('Coming Soon'));
  cleanup2();
});

// 7. Profile Management Page upgraded sections check (source & render safety)
await test('Profile page clearly separates Account Information, Firebase Settings, Local Preferences & Edit/Cancel/Logout', () => {
  const src = fs.readFileSync(path.join(ROOT, 'js/modules/profile/profile.js'), 'utf8');
  assert.ok(src.includes('Account Information'));
  assert.ok(src.includes('Firebase Profile Settings'));
  assert.ok(src.includes('Local Interface Preferences'));
  assert.ok(src.includes('Save Changes'));
  assert.ok(src.includes('Cancel Changes'));
  assert.ok(src.includes('Edit Profile'));
  assert.ok(src.includes('Log Out'));
});

console.log(`\nALL ${passed} PHASE 04 VERIFICATION SUITES PASSED.`);

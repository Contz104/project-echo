/**
 * PROJECT ECHO — Phase 03 Automated Authentication & Identity Verification Suite
 * Run with: node tests/phase03.test.mjs
 *
 * NOTE: Tests local validation, auth-guard logic, error mapping, profile patch sanitization,
 * view rendering, and Firestore security rules structure. Does NOT fake live Firebase Auth.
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

// 1. Modular architecture files exist
await test('Modular Phase 03 Auth, Identity, Session, Guard & UI modules exist', () => {
  const required = [
    'css/auth.css',
    'js/services/auth-service.js',
    'js/services/identity-service.js',
    'js/services/session-service.js',
    'js/services/auth-guard.js',
    'js/modules/auth/login.js',
    'js/modules/auth/register.js',
    'js/modules/auth/forgot-password.js',
    'js/modules/profile/profile.js',
    'docs/PHASE_03_AUTHENTICATION.md',
    'docs/IDENTITY_SYSTEM.md'
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing file: ${rel}`);
  }
});

// 2. Identity validation & privilege-field stripping
await test('Identity model validates registration inputs & strips privileged fields on profile patch', async () => {
  const m = await imp('js/models/identity.model.js');

  const badReg = m.validateRegistrationInput({
    username: '..bad..',
    displayName: 'A',
    email: 'not-an-email',
    password: 'short',
    confirmPassword: 'different'
  });
  assert.equal(badReg.valid, false);
  assert.ok(badReg.fieldErrors.username);
  assert.ok(badReg.fieldErrors.displayName);
  assert.ok(badReg.fieldErrors.email);
  assert.ok(badReg.fieldErrors.password);
  assert.ok(badReg.fieldErrors.confirmPassword);

  const goodReg = m.validateRegistrationInput({
    username: 'Ezio_104',
    displayName: 'Ezio Auditore',
    email: 'Ezio@Example.com',
    password: 'Password123',
    confirmPassword: 'Password123'
  });
  assert.equal(goodReg.valid, true);
  assert.equal(goodReg.data.username, 'ezio_104');
  assert.equal(goodReg.data.email, 'ezio@example.com');

  // Verify avatar URL blocks data: base64 & javascript:
  assert.equal(m.validateAvatarUrl('data:image/png;base64,AAAA').valid, false);
  assert.equal(m.validateAvatarUrl('javascript:alert(1)').valid, false);
  assert.equal(m.validateAvatarUrl('https://example.com/avatar.png').valid, true);
  assert.equal(m.validateAvatarUrl('').valid, true);

  // Verify buildPermittedProfilePatch strips uid, role, isAdmin, accountStatus
  const patched = m.buildPermittedProfilePatch({
    displayName: 'Altair Ibn-LaAhad',
    avatarURL: 'https://example.com/a.png',
    preferences: { emailNotifications: false, compactMode: true },
    uid: 'forged-uid',
    role: 'super_admin',
    isAdmin: true,
    accountStatus: 'suspended'
  });
  assert.equal(patched.valid, true);
  assert.equal('uid' in patched.patch, false);
  assert.equal('role' in patched.patch, false);
  assert.equal('isAdmin' in patched.patch, false);
  assert.equal('accountStatus' in patched.patch, false);
});

// 3. Friendly auth error mapper never leaks raw Firebase error codes
await test('auth-service maps Firebase errors to user-friendly messages without raw codes', async () => {
  const { mapAuthError } = await imp('js/services/auth-service.js');
  const msg1 = mapAuthError({ code: 'auth/wrong-password' });
  const msg2 = mapAuthError({ code: 'auth/email-already-in-use' });
  const msg3 = mapAuthError({ code: 'auth/unknown-weird-code' });
  assert.ok(!msg1.includes('auth/'));
  assert.ok(!msg2.includes('auth/'));
  assert.ok(!msg3.includes('auth/'));
});

// 4. Auth guard route protection & open-redirect protection
await test('auth-guard protects #/profile, redirects logged-in users from #/login, and prevents open redirects', async () => {
  const { evaluateRouteAccess, getSafeRedirectTarget, GUARD_DECISION } = await imp('js/services/auth-guard.js');

  const guestState = { authenticated: false };
  const authState = { authenticated: true };

  // Unauthenticated accessing #/profile -> redirect to #/login?redirect=%2Fprofile
  const r1 = evaluateRouteAccess({ path: '/profile', access: 'auth-required' }, guestState, '/profile');
  assert.equal(r1.decision, GUARD_DECISION.REDIRECT);
  assert.equal(r1.redirect, '/login?redirect=%2Fprofile');

  // Authenticated accessing #/profile -> ALLOW
  const r2 = evaluateRouteAccess({ path: '/profile', access: 'auth-required' }, authState, '/profile');
  assert.equal(r2.decision, GUARD_DECISION.ALLOW);

  // Authenticated accessing #/login -> redirect to #/profile
  const r3 = evaluateRouteAccess({ path: '/login', access: 'guest-only' }, authState, '/login');
  assert.equal(r3.decision, GUARD_DECISION.REDIRECT);
  assert.equal(r3.redirect, '/profile');

  // Division protected route -> DEMO_PREVIEW for guest, ALLOW for authenticated
  const r4 = evaluateRouteAccess({ path: '/animus', access: 'division-protected' }, guestState, '/animus');
  assert.equal(r4.decision, GUARD_DECISION.DEMO_PREVIEW);
  const r5 = evaluateRouteAccess({ path: '/animus', access: 'division-protected' }, authState, '/animus');
  assert.equal(r5.decision, GUARD_DECISION.ALLOW);

  // Open-redirect defense
  assert.equal(getSafeRedirectTarget('https://evil.com', '/profile'), '/profile');
  assert.equal(getSafeRedirectTarget('//evil.com', '/profile'), '/profile');
  assert.equal(getSafeRedirectTarget('/animus', '/profile'), '/animus');
});

// 5. Render tests for Login, Register, Forgot Password, and Profile views
await test('Login, Register, Forgot Password, and Profile views render required fields & controls', async () => {
  const mockOutlet = () => ({
    innerHTML: '',
    querySelector: () => null,
    querySelectorAll: () => []
  });

  const { renderLoginView } = await imp('js/modules/auth/login.js');
  const loginOut = mockOutlet();
  renderLoginView(loginOut, { query: new URLSearchParams('redirect=/profile') });
  assert.ok(loginOut.innerHTML.includes('id="login-email"'));
  assert.ok(loginOut.innerHTML.includes('id="login-password"'));
  assert.ok(loginOut.innerHTML.includes('id="login-toggle-password"'));
  assert.ok(loginOut.innerHTML.includes('id="login-remember"'));
  assert.ok(loginOut.innerHTML.includes('#/forgot-password'));
  assert.ok(loginOut.innerHTML.includes('#/register'));

  const { renderRegisterView } = await imp('js/modules/auth/register.js');
  const regOut = mockOutlet();
  renderRegisterView(regOut);
  assert.ok(regOut.innerHTML.includes('id="reg-username"'));
  assert.ok(regOut.innerHTML.includes('id="reg-display-name"'));
  assert.ok(regOut.innerHTML.includes('id="reg-email"'));
  assert.ok(regOut.innerHTML.includes('id="reg-password"'));
  assert.ok(regOut.innerHTML.includes('id="reg-confirm-password"'));

  const { renderForgotPasswordView } = await imp('js/modules/auth/forgot-password.js');
  const forgotOut = mockOutlet();
  renderForgotPasswordView(forgotOut);
  assert.ok(forgotOut.innerHTML.includes('id="forgot-email"'));
  assert.ok(forgotOut.innerHTML.includes('Send Password Reset Email'));

  const { renderProfileView } = await imp('js/modules/profile/profile.js');
  const profOut = mockOutlet();
  renderProfileView(profOut);
  assert.ok(profOut.innerHTML.includes('Sign In Required'));
});

// 6. Security hygiene: No plaintext password storage & hardened identity.rules
await test('No plaintext password storage in localStorage/sessionStorage and identity.rules enforces ownership', () => {
  const authFiles = [
    'js/services/auth-service.js',
    'js/services/identity-service.js',
    'js/services/session-service.js',
    'js/modules/auth/login.js',
    'js/modules/auth/register.js'
  ];
  for (const rel of authFiles) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!src.includes('localStorage.setItem'), `${rel} must not store session/passwords in localStorage`);
    assert.ok(!src.includes('sessionStorage.setItem'), `${rel} must not store session/passwords in sessionStorage`);
  }

  const rules = fs.readFileSync(path.join(ROOT, 'firestore-rules/identity.rules'), 'utf8');
  assert.ok(rules.includes('match /users/{userId}'));
  assert.ok(rules.includes('match /usernames/{username}'));
  assert.ok(rules.includes('hasNoPrivilegeFields'));
  assert.ok(rules.includes('affectedKeys().hasOnly'));
  assert.ok(rules.includes('allow list: if false;'));
  assert.ok(rules.includes('allow read, write: if false;'));
});

console.log(`\nALL ${passed} PHASE 03 VERIFICATION SUITES PASSED.`);

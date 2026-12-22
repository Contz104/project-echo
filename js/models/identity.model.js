/**
 * PROJECT ECHO — Central Identity Data Model & Validation
 * Belongs exclusively to Firebase Project: identity
 */

export const ACCOUNT_STATUS = Object.freeze({
  ACTIVE: 'active',
  RESTRICTED: 'restricted',
  SUSPENDED: 'suspended'
});

export function validateUsername(username) {
  const cleaned = String(username || '').trim();
  const valid = /^[a-zA-Z0-9_.-]{3,24}$/.test(cleaned);
  return {
    valid,
    value: cleaned,
    error: valid ? null : 'Username must be 3–24 characters using letters, numbers, _, ., or -.'
  };
}

export function createUserIdentityRecord({ uid, username, displayName, email, avatarRef = '' }) {
  return {
    uid: String(uid || ''),
    username: String(username || '').trim().toLowerCase(),
    displayName: String(displayName || '').trim().slice(0, 50),
    email: String(email || '').trim().toLowerCase(),
    avatarRef: String(avatarRef || '').trim().slice(0, 300), // External/static URL only; never base64
    accountStatus: ACCOUNT_STATUS.ACTIVE,
    createdAt: new Date().toISOString()
  };
}

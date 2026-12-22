/**
 * PROJECT ECHO — Central Identity Data Model & Validation (Phase 03 Upgraded)
 * Belongs exclusively to Firebase Project: identity (project-echo-identity)
 *
 * Security Policy:
 * - Never allow client-supplied privilege/admin fields (role, isAdmin).
 * - Never allow base64/data: URIs in avatarURL (Zero-Waste no-storage policy).
 */

export const ACCOUNT_STATUS = Object.freeze({
  ACTIVE: 'active',
  RESTRICTED: 'restricted',
  SUSPENDED: 'suspended'
});

export const DEFAULT_USER_PREFERENCES = Object.freeze({
  themeMode: 'division-auto',
  emailNotifications: true,
  compactMode: false
});

export const PERMITTED_PROFILE_UPDATE_FIELDS = Object.freeze([
  'displayName',
  'avatarURL',
  'preferences',
  'updatedAt'
]);

export function validateUsername(username) {
  const cleaned = String(username || '').trim();
  const normalized = cleaned.toLowerCase();
  const valid = /^[a-z0-9_.-]{3,24}$/.test(normalized)
    && !normalized.startsWith('.')
    && !normalized.endsWith('.')
    && !normalized.includes('..');

  return {
    valid,
    value: normalized,
    error: valid
      ? null
      : 'Username must be 3–24 characters using letters, numbers, _, ., or - (no leading/trailing/double dots).'
  };
}

export function validateDisplayName(displayName) {
  const cleaned = String(displayName || '').trim();
  const valid = cleaned.length >= 2 && cleaned.length <= 50;
  return {
    valid,
    value: cleaned,
    error: valid ? null : 'Display Name must be between 2 and 50 characters.'
  };
}

export function validateEmail(email) {
  const cleaned = String(email || '').trim().toLowerCase();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleaned) && cleaned.length <= 120;
  return {
    valid,
    value: cleaned,
    error: valid ? null : 'Please enter a valid email address.'
  };
}

export function validatePassword(password, confirmPassword = null) {
  const raw = String(password || '');
  const errors = [];

  if (raw.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }
  if (raw.length > 128) {
    errors.push('Password cannot exceed 128 characters.');
  }
  if (!/[A-Za-z]/.test(raw) || !/[0-9]/.test(raw)) {
    errors.push('Password must include at least one letter and one number.');
  }
  if (confirmPassword !== null && raw !== String(confirmPassword)) {
    errors.push('Confirm Password does not match Password.');
  }

  return {
    valid: errors.length === 0,
    errors,
    error: errors[0] || null
  };
}

export function validateAvatarUrl(url) {
  const cleaned = String(url || '').trim();
  if (!cleaned) {
    return { valid: true, value: '', error: null };
  }
  if (cleaned.length > 300) {
    return { valid: false, value: cleaned, error: 'Avatar URL must be 300 characters or fewer.' };
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:') {
      return {
        valid: false,
        value: cleaned,
        error: 'Avatar URL must use a secure https:// link (no data: or javascript: URLs).'
      };
    }
    return { valid: true, value: cleaned, error: null };
  } catch {
    return { valid: false, value: cleaned, error: 'Please enter a valid https:// image URL or leave it blank.' };
  }
}

export function validateRegistrationInput({ username, displayName, email, password, confirmPassword }) {
  const u = validateUsername(username);
  const d = validateDisplayName(displayName);
  const e = validateEmail(email);
  const p = validatePassword(password, confirmPassword);

  const fieldErrors = {};
  if (!u.valid) fieldErrors.username = u.error;
  if (!d.valid) fieldErrors.displayName = d.error;
  if (!e.valid) fieldErrors.email = e.error;
  if (!p.valid) fieldErrors.password = p.error;
  if (String(password || '') !== String(confirmPassword || '')) {
    fieldErrors.confirmPassword = 'Confirm Password must match Password.';
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
    data: {
      username: u.value,
      displayName: d.value,
      email: e.value,
      password: String(password || '')
    }
  };
}

export function createUserIdentityRecord({ uid, username, displayName, email, avatarURL = '', avatarRef = '' }) {
  const now = new Date().toISOString();
  const safeAvatar = validateAvatarUrl(avatarURL || avatarRef);

  return {
    uid: String(uid || ''),
    username: String(username || '').trim().toLowerCase(),
    displayName: String(displayName || '').trim().slice(0, 50),
    email: String(email || '').trim().toLowerCase(),
    avatarURL: safeAvatar.valid ? safeAvatar.value : '',
    accountStatus: ACCOUNT_STATUS.ACTIVE,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: now,
    preferences: { ...DEFAULT_USER_PREFERENCES }
  };
}

/**
 * Sanitizes a profile update request so ONLY permitted user-editable fields are included.
 * Blocks uid, username, email, accountStatus, createdAt, role, isAdmin.
 */
export function buildPermittedProfilePatch({ displayName, avatarURL, preferences }) {
  const d = validateDisplayName(displayName);
  const a = validateAvatarUrl(avatarURL);
  const errors = {};

  if (!d.valid) errors.displayName = d.error;
  if (!a.valid) errors.avatarURL = a.error;

  const safePreferences = {
    themeMode: preferences?.themeMode === 'echo-core-only' ? 'echo-core-only' : 'division-auto',
    emailNotifications: Boolean(preferences?.emailNotifications),
    compactMode: Boolean(preferences?.compactMode)
  };

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    patch: {
      displayName: d.value,
      avatarURL: a.value,
      preferences: safePreferences,
      updatedAt: new Date().toISOString()
    }
  };
}

export function getInitialsFromName(name = 'ECHO') {
  const parts = String(name || 'ECHO').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

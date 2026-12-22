/**
 * PROJECT ECHO — Division 01: ANIMUS Data Models & Validation (Phase 06 Upgraded)
 * Belongs exclusively to Firebase Project: animus (project-echo-animus)
 * Collection: organizations/{organizationId}
 */

export const ANIMUS_ROLES = Object.freeze({
  OWNER: 'owner',
  ADMIN: 'administrator',
  MODERATOR: 'moderator',
  MEMBER: 'member'
});

export const ORGANIZATION_CATEGORIES = Object.freeze([
  'Gaming',
  'Development',
  'Technology',
  'Community',
  'Education',
  'Creative',
  'Other'
]);

export const ORGANIZATION_VISIBILITY = Object.freeze({
  PUBLIC: 'PUBLIC',
  PRIVATE: 'PRIVATE'
});

export const ORGANIZATION_STATUS = Object.freeze({
  ACTIVE: 'active',
  ARCHIVED: 'archived'
});

export const PERMITTED_ORGANIZATION_EDIT_FIELDS = Object.freeze([
  'name',
  'nameLower',
  'description',
  'category',
  'visibility',
  'logoURL',
  'updatedAt'
]);

export function validateLogoUrl(url) {
  const cleaned = String(url || '').trim();
  if (!cleaned) return { valid: true, value: '', error: null };
  if (cleaned.length > 300) {
    return { valid: false, value: cleaned, error: 'Logo URL must be 300 characters or fewer.' };
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:') {
      return {
        valid: false,
        value: cleaned,
        error: 'Logo URL must use a secure https:// URL (no data: or javascript: URIs).'
      };
    }
    return { valid: true, value: cleaned, error: null };
  } catch {
    return { valid: false, value: cleaned, error: 'Please enter a valid https:// logo URL or leave blank.' };
  }
}

export function validateOrganizationInput({
  name,
  description = '',
  category = 'Community',
  visibility = ORGANIZATION_VISIBILITY.PUBLIC,
  logoURL = ''
}) {
  const cleanName = String(name || '').trim();
  const cleanDesc = String(description || '').trim();
  const cleanCat = String(category || '').trim();
  const cleanVis = String(visibility || '').trim().toUpperCase();
  const logoCheck = validateLogoUrl(logoURL);

  const fieldErrors = {};
  if (cleanName.length < 3 || cleanName.length > 60) {
    fieldErrors.name = 'Organization Name must be between 3 and 60 characters.';
  }
  if (cleanDesc.length < 10 || cleanDesc.length > 500) {
    fieldErrors.description = 'Description must be between 10 and 500 characters.';
  }
  if (!ORGANIZATION_CATEGORIES.includes(cleanCat)) {
    fieldErrors.category = `Category must be one of: ${ORGANIZATION_CATEGORIES.join(', ')}.`;
  }
  if (cleanVis !== ORGANIZATION_VISIBILITY.PUBLIC && cleanVis !== ORGANIZATION_VISIBILITY.PRIVATE) {
    fieldErrors.visibility = 'Visibility must be either PUBLIC or PRIVATE.';
  }
  if (!logoCheck.valid) {
    fieldErrors.logoURL = logoCheck.error;
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
    errors: Object.values(fieldErrors),
    data: {
      name: cleanName,
      nameLower: cleanName.toLowerCase(),
      description: cleanDesc,
      category: cleanCat,
      visibility: cleanVis,
      logoURL: logoCheck.value
    }
  };
}

/**
 * Strips any client-supplied immutable or privileged fields (organizationId, ownerUid, createdAt, status, roles).
 */
export function buildPermittedOrganizationPatch({ name, description, category, visibility, logoURL }) {
  const check = validateOrganizationInput({ name, description, category, visibility, logoURL });
  return {
    valid: check.valid,
    fieldErrors: check.fieldErrors,
    patch: check.valid ? { ...check.data } : null
  };
}

/**
 * Preserved Phase 01 validator export for backwards compatibility.
 */
export function validateGroupInput({ name, description = '' }) {
  const cleanName = String(name || '').trim();
  const cleanDesc = String(description || '').trim();
  const errors = [];

  if (cleanName.length < 3 || cleanName.length > 60) {
    errors.push('Group name must be between 3 and 60 characters.');
  }
  if (cleanDesc.length > 500) {
    errors.push('Group description cannot exceed 500 characters.');
  }

  return { valid: errors.length === 0, errors, data: { name: cleanName, description: cleanDesc } };
}

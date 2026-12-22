/**
 * PROJECT ECHO — Division 01: ANIMUS Data Models & Validation
 * Belongs exclusively to Firebase Project: animus
 */

export const ANIMUS_ROLES = Object.freeze({
  OWNER: 'owner',
  ADMIN: 'administrator',
  MODERATOR: 'moderator',
  MEMBER: 'member'
});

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

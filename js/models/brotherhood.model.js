/**
 * PROJECT ECHO — Division 02: THE BROTHERHOOD Data Models & Validation
 * Belongs exclusively to Firebase Project: brotherhood
 * Teams reference their parent ANIMUS organization via organizationId (no hardcoded team limit).
 */

export const BROTHERHOOD_ROLES = Object.freeze({
  LEADER: 'team_leader',
  CO_LEADER: 'co_leader',
  MEMBER: 'team_member'
});

export const TASK_STATUS = Object.freeze({
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  ARCHIVED: 'archived'
});

export function validateTeamInput({ organizationId, name, description = '', capacity = 20 }) {
  const cleanOrgId = String(organizationId || '').trim();
  const cleanName = String(name || '').trim();
  const cleanDesc = String(description || '').trim();
  const numericCapacity = Number(capacity);
  const errors = [];

  if (!cleanOrgId) errors.push('Parent ANIMUS organizationId is required.');
  if (cleanName.length < 2 || cleanName.length > 60) errors.push('Team name must be 2–60 characters.');
  if (cleanDesc.length > 500) errors.push('Team description cannot exceed 500 characters.');
  if (!Number.isInteger(numericCapacity) || numericCapacity < 1 || numericCapacity > 500) {
    errors.push('Team capacity must be an integer between 1 and 500.');
  }

  return {
    valid: errors.length === 0,
    errors,
    data: { organizationId: cleanOrgId, name: cleanName, description: cleanDesc, capacity: numericCapacity }
  };
}

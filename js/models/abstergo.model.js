/**
 * PROJECT ECHO — Division 05: ABSTERGO Data Models & Validation
 * Belongs exclusively to Firebase Project: abstergo
 * Access restricted to authorized platform administrators via Firestore Rules.
 */

export const PLATFORM_ADMIN_ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
  MODERATOR: 'platform_moderator',
  AUDITOR: 'system_auditor'
});

export const REPORT_STATUS = Object.freeze({
  PENDING: 'pending_review',
  INVESTIGATING: 'investigating',
  RESOLVED: 'resolved',
  DISMISSED: 'dismissed'
});

export function validateReportInput({ targetType, targetId, reason }) {
  const cleanReason = String(reason || '').trim();
  const errors = [];

  if (!targetType) errors.push('Report targetType is required.');
  if (!targetId) errors.push('Report targetId is required.');
  if (cleanReason.length < 10 || cleanReason.length > 1000) {
    errors.push('Report reason must be between 10 and 1000 characters.');
  }

  return { valid: errors.length === 0, errors };
}

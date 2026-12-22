/**
 * PROJECT ECHO — Division 04: INITIATES Data Models & Validation
 * Belongs exclusively to Firebase Project: initiates
 *
 * Content Classification Policy:
 * Every archive record MUST explicitly declare whether it represents
 * verified real-world history or fictional Assassin's Creed universe lore.
 */

export const CONTENT_CLASSIFICATION = Object.freeze({
  REAL_HISTORY: 'verified_real_world_history',
  FICTIONAL_LORE: 'fictional_universe_lore'
});

export const SUBMISSION_STATUS = Object.freeze({
  DRAFT: 'draft',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected'
});

export function validateArchiveEntry({ title, summary, classification }) {
  const cleanTitle = String(title || '').trim();
  const cleanSummary = String(summary || '').trim();
  const allowedClassifications = Object.values(CONTENT_CLASSIFICATION);
  const errors = [];

  if (cleanTitle.length < 3 || cleanTitle.length > 120) {
    errors.push('Title must be between 3 and 120 characters.');
  }
  if (cleanSummary.length < 10 || cleanSummary.length > 5000) {
    errors.push('Summary must be between 10 and 5000 characters.');
  }
  if (!allowedClassifications.includes(classification)) {
    errors.push('Content must be classified as either verified real-world history or fictional universe lore.');
  }

  return { valid: errors.length === 0, errors };
}

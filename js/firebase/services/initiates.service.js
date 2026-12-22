/**
 * PROJECT ECHO — Division 04: INITIATES Service Layer (Phase 01 Foundation Skeleton)
 * Isolated Firebase Project: initiates
 * Codex, historical archives, user submissions, and moderation scheduled for Phases 15–16.
 */

import { BaseFirebaseService } from './base.service.js';

export const INITIATES_COLLECTIONS = Object.freeze([
  'codex',
  'historical_events',
  'historical_figures',
  'artifacts',
  'submissions'
]);

class InitiatesService extends BaseFirebaseService {
  constructor() {
    super('initiates', INITIATES_COLLECTIONS);
  }
}

export const initiatesService = new InitiatesService();

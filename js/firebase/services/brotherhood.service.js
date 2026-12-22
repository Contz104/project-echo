/**
 * PROJECT ECHO — Division 02: THE BROTHERHOOD Service Layer (Phase 01 Foundation Skeleton)
 * Isolated Firebase Project: brotherhood
 * Team management, assignments, and private team chat logic scheduled for Phases 09–12.
 */

import { BaseFirebaseService } from './base.service.js';

export const BROTHERHOOD_COLLECTIONS = Object.freeze([
  'teams',
  'team_members',
  'assignments',
  'team_messages',
  'team_activity'
]);

class BrotherhoodService extends BaseFirebaseService {
  constructor() {
    super('brotherhood', BROTHERHOOD_COLLECTIONS);
  }
}

export const brotherhoodService = new BrotherhoodService();

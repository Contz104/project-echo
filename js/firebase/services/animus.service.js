/**
 * PROJECT ECHO — Division 01: ANIMUS Service Layer (Phase 01 Foundation Skeleton)
 * Isolated Firebase Project: animus
 * Organization, membership, invitation, and group chat logic scheduled for Phases 05–08.
 */

import { BaseFirebaseService } from './base.service.js';

export const ANIMUS_COLLECTIONS = Object.freeze([
  'organizations',
  'animus_profiles',
  'user_memberships',
  'user_invitations',
  'groups',
  'group_members',
  'invitations',
  'group_messages',
  'group_activity'
]);

class AnimusService extends BaseFirebaseService {
  constructor() {
    super('animus', ANIMUS_COLLECTIONS);
  }
}

export const animusService = new AnimusService();

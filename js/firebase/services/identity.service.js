/**
 * PROJECT ECHO — Central Identity Service Layer (Phase 01 Foundation Skeleton)
 * Isolated Firebase Project: identity
 * Full Auth & Profile logic will be implemented in Phases 03–04.
 */

import { BaseFirebaseService } from './base.service.js';

export const IDENTITY_COLLECTIONS = Object.freeze([
  'users',
  'usernames',
  'user_preferences',
  'notifications'
]);

class IdentityService extends BaseFirebaseService {
  constructor() {
    super('identity', IDENTITY_COLLECTIONS);
  }
}

export const identityService = new IdentityService();

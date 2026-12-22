/**
 * PROJECT ECHO — Division 05: ABSTERGO Service Layer (Phase 01 Foundation Skeleton)
 * Isolated Firebase Project: abstergo
 * Admin dashboard, reports, logs, and resource monitoring scheduled for Phase 17.
 */

import { BaseFirebaseService } from './base.service.js';

export const ABSTERGO_COLLECTIONS = Object.freeze([
  'reports',
  'administrative_logs',
  'moderation_records',
  'system_announcements',
  'monitoring_records'
]);

class AbstergoService extends BaseFirebaseService {
  constructor() {
    super('abstergo', ABSTERGO_COLLECTIONS);
  }
}

export const abstergoService = new AbstergoService();

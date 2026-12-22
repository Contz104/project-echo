/**
 * PROJECT ECHO — Division 03: EAGLE VISION Service Layer (Phase 01 Foundation Skeleton)
 * Isolated Firebase Project: eagle-vision
 * Historical locations, landmarks, discoveries, and bookmarks scheduled for Phases 13–14.
 */

import { BaseFirebaseService } from './base.service.js';

export const EAGLE_VISION_COLLECTIONS = Object.freeze([
  'locations',
  'landmarks',
  'discoveries',
  'bookmarks',
  'location_notes'
]);

class EagleVisionService extends BaseFirebaseService {
  constructor() {
    super('eagle-vision', EAGLE_VISION_COLLECTIONS);
  }
}

export const eagleVisionService = new EagleVisionService();

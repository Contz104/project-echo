/**
 * PROJECT ECHO — Independent Firebase Configuration
 * Project 03: EAGLE VISION (Exploration & Location Intelligence)
 * Plan: Firebase Spark Plan (RM0 — Free Tier)
 *
 * Manual Setup Guide: docs/FIREBASE_SETUP_GUIDE.md
 * Keep this configuration strictly isolated from all other divisions.
 * Firebase Storage is strictly disabled by Zero-Waste policy.
 */

export const EAGLE_VISION_FIREBASE_CONFIG = Object.freeze({
  projectKey: 'eagle-vision',
  projectLabel: 'DIVISION 03 — EAGLE VISION',
  plan: 'Spark (RM0)',
  storageDisabled: true,
  firebaseConfig: {
    apiKey: 'REPLACE_WITH_EAGLE_VISION_API_KEY',
    authDomain: 'REPLACE_WITH_EAGLE_VISION_PROJECT_ID.firebaseapp.com',
    projectId: 'REPLACE_WITH_EAGLE_VISION_PROJECT_ID',
    messagingSenderId: 'REPLACE_WITH_EAGLE_VISION_SENDER_ID',
    appId: 'REPLACE_WITH_EAGLE_VISION_APP_ID'
  }
});

/**
 * PROJECT ECHO — Independent Firebase Configuration
 * Project 04: INITIATES (Knowledge & Archives)
 * Plan: Firebase Spark Plan (RM0 — Free Tier)
 *
 * Manual Setup Guide: docs/FIREBASE_SETUP_GUIDE.md
 * Keep this configuration strictly isolated from all other divisions.
 * Firebase Storage is strictly disabled by Zero-Waste policy.
 */

export const INITIATES_FIREBASE_CONFIG = Object.freeze({
  projectKey: 'initiates',
  projectLabel: 'DIVISION 04 — INITIATES',
  plan: 'Spark (RM0)',
  storageDisabled: true,
  firebaseConfig: {
    apiKey: 'REPLACE_WITH_INITIATES_API_KEY',
    authDomain: 'REPLACE_WITH_INITIATES_PROJECT_ID.firebaseapp.com',
    projectId: 'REPLACE_WITH_INITIATES_PROJECT_ID',
    messagingSenderId: 'REPLACE_WITH_INITIATES_SENDER_ID',
    appId: 'REPLACE_WITH_INITIATES_APP_ID'
  }
});

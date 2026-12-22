/**
 * PROJECT ECHO — Independent Firebase Configuration
 * Project 01: ANIMUS (Organization Management)
 * Plan: Firebase Spark Plan (RM0 — Free Tier)
 *
 * Manual Setup Guide: docs/FIREBASE_SETUP_GUIDE.md
 * Keep this configuration strictly isolated from all other divisions.
 * Firebase Storage is strictly disabled by Zero-Waste policy.
 */

export const ANIMUS_FIREBASE_CONFIG = Object.freeze({
  projectKey: 'animus',
  projectLabel: 'DIVISION 01 — ANIMUS',
  plan: 'Spark (RM0)',
  storageDisabled: true,
  firebaseConfig: {
    apiKey: 'REPLACE_WITH_ANIMUS_API_KEY',
    authDomain: 'REPLACE_WITH_ANIMUS_PROJECT_ID.firebaseapp.com',
    projectId: 'REPLACE_WITH_ANIMUS_PROJECT_ID',
    messagingSenderId: 'REPLACE_WITH_ANIMUS_SENDER_ID',
    appId: 'REPLACE_WITH_ANIMUS_APP_ID'
  }
});

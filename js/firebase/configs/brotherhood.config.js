/**
 * PROJECT ECHO — Independent Firebase Configuration
 * Project 02: THE BROTHERHOOD (Team Management)
 * Plan: Firebase Spark Plan (RM0 — Free Tier)
 *
 * Manual Setup Guide: docs/FIREBASE_SETUP_GUIDE.md
 * Keep this configuration strictly isolated from all other divisions.
 * Firebase Storage is strictly disabled by Zero-Waste policy.
 */

export const BROTHERHOOD_FIREBASE_CONFIG = Object.freeze({
  projectKey: 'brotherhood',
  projectLabel: 'DIVISION 02 — THE BROTHERHOOD',
  plan: 'Spark (RM0)',
  storageDisabled: true,
  firebaseConfig: {
    apiKey: 'REPLACE_WITH_BROTHERHOOD_API_KEY',
    authDomain: 'REPLACE_WITH_BROTHERHOOD_PROJECT_ID.firebaseapp.com',
    projectId: 'REPLACE_WITH_BROTHERHOOD_PROJECT_ID',
    messagingSenderId: 'REPLACE_WITH_BROTHERHOOD_SENDER_ID',
    appId: 'REPLACE_WITH_BROTHERHOOD_APP_ID'
  }
});

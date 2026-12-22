/**
 * PROJECT ECHO — Independent Firebase Configuration
 * Project 05: ABSTERGO (Administration & Intelligence)
 * Plan: Firebase Spark Plan (RM0 — Free Tier)
 *
 * Manual Setup Guide: docs/FIREBASE_SETUP_GUIDE.md
 * Keep this configuration strictly isolated from all other divisions.
 * Firebase Storage is strictly disabled by Zero-Waste policy.
 */

export const ABSTERGO_FIREBASE_CONFIG = Object.freeze({
  projectKey: 'abstergo',
  projectLabel: 'DIVISION 05 — ABSTERGO',
  plan: 'Spark (RM0)',
  storageDisabled: true,
  firebaseConfig: {
    apiKey: 'REPLACE_WITH_ABSTERGO_API_KEY',
    authDomain: 'REPLACE_WITH_ABSTERGO_PROJECT_ID.firebaseapp.com',
    projectId: 'REPLACE_WITH_ABSTERGO_PROJECT_ID',
    messagingSenderId: 'REPLACE_WITH_ABSTERGO_SENDER_ID',
    appId: 'REPLACE_WITH_ABSTERGO_APP_ID'
  }
});

/**
 * PROJECT ECHO — Independent Firebase Configuration
 * Project: ECHO IDENTITY (Central Account & Identity Service)
 * Plan: Firebase Spark Plan (RM0 — Free Tier)
 *
 * Manual Setup Guide: docs/FIREBASE_SETUP_GUIDE.md
 * Replace the REPLACE_WITH_* placeholders with your actual Web App config
 * from Firebase Console -> Project Settings -> Your apps -> Web app.
 * Note: Firebase Storage is strictly disabled by Zero-Waste policy.
 */

export const IDENTITY_FIREBASE_CONFIG = Object.freeze({
  projectKey: 'identity',
  projectLabel: 'ECHO IDENTITY',
  plan: 'Spark (RM0)',
  storageDisabled: true,
  firebaseConfig: {
    apiKey: 'REPLACE_WITH_IDENTITY_API_KEY',
    authDomain: 'REPLACE_WITH_IDENTITY_PROJECT_ID.firebaseapp.com',
    projectId: 'REPLACE_WITH_IDENTITY_PROJECT_ID',
    messagingSenderId: 'REPLACE_WITH_IDENTITY_SENDER_ID',
    appId: 'REPLACE_WITH_IDENTITY_APP_ID'
  }
});

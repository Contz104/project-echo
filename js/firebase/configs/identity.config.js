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
    apiKey: 'AIzaSyDjdQbzaxrv5Nxg6mVYG1AiA10lgx-HRRg',
    authDomain: 'project-echo-identity.firebaseapp.com',
    projectId: 'project-echo-identity',
    messagingSenderId: '358931945909',
    appId: '1:358931945909:web:db52d1d8f117b8590161fc'
  }
});

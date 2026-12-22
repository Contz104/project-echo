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
    apiKey: 'AIzaSyBkROvgYwB0crAr0rpNsMm_yi9DqJneaT4',
    authDomain: 'project-echo-abstergo.firebaseapp.com',
    projectId: 'project-echo-abstergo',
    messagingSenderId: '242749834377',
    appId: '1:242749834377:web:b69f8a573db2245aceb258'
  }
});

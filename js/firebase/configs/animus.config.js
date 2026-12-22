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
    apiKey: 'AIzaSyAeUcpi5JKZ1uJgmBjQa6lUftDhkrImz08',
    authDomain: 'project-echo-animus.firebaseapp.com',
    projectId: 'project-echo-animus',
    messagingSenderId: '344291844063',
    appId: '1:344291844063:web:caa48b9376fc2997aeae6a'
  }
});

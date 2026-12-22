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
    apiKey: 'AIzaSyAJdJDToq0aLLYnAslK_790teQJnvezUGo',
    authDomain: 'project-echo-eagle-vision.firebaseapp.com',
    projectId: 'project-echo-eagle-vision',
    messagingSenderId: '659596115871',
    appId: '1:659596115871:web:737c8faae6567432d207aa'
  }
});

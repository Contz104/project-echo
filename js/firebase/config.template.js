/**
 * PROJECT ECHO — Independent Firebase Configuration Template
 *
 * RULE: NEVER mix Firebase configurations between divisions.
 * Each of the 6 projects (Identity + 5 Divisions) must be created manually
 * on the Firebase Spark Plan (RM0) following docs/FIREBASE_SETUP_GUIDE.md
 * and pasted into its own dedicated file inside js/firebase/configs/.
 *
 * ZERO-WASTE RULE:
 * Do NOT enable or use Firebase Storage (storageBucket is intentionally omitted/unused).
 */

export const FIREBASE_CONFIG_TEMPLATE = Object.freeze({
  projectKey: 'replace-with-project-key',
  projectLabel: 'PROJECT ECHO — Division Name',
  plan: 'Spark (RM0 Free Tier)',
  storageDisabled: true,
  firebaseConfig: {
    apiKey: 'REPLACE_WITH_API_KEY',
    authDomain: 'REPLACE_WITH_PROJECT_ID.firebaseapp.com',
    projectId: 'REPLACE_WITH_PROJECT_ID',
    messagingSenderId: 'REPLACE_WITH_MESSAGING_SENDER_ID',
    appId: 'REPLACE_WITH_APP_ID'
  }
});

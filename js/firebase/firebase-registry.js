/**
 * PROJECT ECHO — Independent Multi-Project Firebase Registry
 *
 * Architecture Guarantees:
 * 1. Each of the 6 projects (identity + 5 divisions) runs as an ISOLATED named FirebaseApp instance.
 * 2. Lazy Loading (Zero-Waste): The Firebase SDK and each project instance are loaded ONLY when
 *    actively needed by a user action or division route — never all 6 eagerly on page load.
 * 3. No Firebase Storage: firebase-storage.js is NEVER imported anywhere in PROJECT ECHO.
 * 4. Config Validation: Placeholder values are detected cleanly so the app works gracefully before
 *    manual Firebase setup is completed.
 */

import { IDENTITY_FIREBASE_CONFIG } from './configs/identity.config.js';
import { ANIMUS_FIREBASE_CONFIG } from './configs/animus.config.js';
import { BROTHERHOOD_FIREBASE_CONFIG } from './configs/brotherhood.config.js';
import { EAGLE_VISION_FIREBASE_CONFIG } from './configs/eagle-vision.config.js';
import { INITIATES_FIREBASE_CONFIG } from './configs/initiates.config.js';
import { ABSTERGO_FIREBASE_CONFIG } from './configs/abstergo.config.js';

const FIREBASE_SDK_VERSION = '13.5.1';
const FIREBASE_CDN_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;

const CONFIG_REGISTRY = Object.freeze({
  identity: IDENTITY_FIREBASE_CONFIG,
  animus: ANIMUS_FIREBASE_CONFIG,
  brotherhood: BROTHERHOOD_FIREBASE_CONFIG,
  'eagle-vision': EAGLE_VISION_FIREBASE_CONFIG,
  initiates: INITIATES_FIREBASE_CONFIG,
  abstergo: ABSTERGO_FIREBASE_CONFIG
});

const REQUIRED_FIELDS = ['apiKey', 'authDomain', 'projectId', 'messagingSenderId', 'appId'];

const initializedInstances = new Map();
let sdkPromise = null;

/**
 * Checks whether a project config has real user-provided values (not placeholders).
 */
export function isProjectConfigured(projectKey) {
  const entry = CONFIG_REGISTRY[projectKey];
  if (!entry || !entry.firebaseConfig) return false;

  return REQUIRED_FIELDS.every((field) => {
    const val = entry.firebaseConfig[field];
    return typeof val === 'string' && val.trim().length > 0 && !val.includes('REPLACE_WITH_');
  });
}

/**
 * Verifies that no two configured Firebase projects accidentally share the same projectId.
 */
export function detectDuplicateProjectIds() {
  const seen = new Map();
  const duplicates = [];

  for (const [key, entry] of Object.entries(CONFIG_REGISTRY)) {
    if (!isProjectConfigured(key)) continue;
    const pid = entry.firebaseConfig.projectId.trim();
    if (seen.has(pid)) {
      duplicates.push({ projectId: pid, projects: [seen.get(pid), key] });
    } else {
      seen.set(pid, key);
    }
  }

  return duplicates;
}

export function getProjectConfigStatus(projectKey) {
  const entry = CONFIG_REGISTRY[projectKey];
  if (!entry) {
    return { projectKey, exists: false, configured: false, initialized: false };
  }

  return {
    projectKey,
    label: entry.projectLabel,
    plan: entry.plan,
    storageDisabled: entry.storageDisabled === true,
    configured: isProjectConfigured(projectKey),
    initialized: initializedInstances.has(projectKey),
    projectIdPreview: isProjectConfigured(projectKey)
      ? entry.firebaseConfig.projectId
      : 'Not Configured (Awaiting Manual Setup)'
  };
}

export function getAllProjectConfigStatuses() {
  return Object.keys(CONFIG_REGISTRY).map((key) => getProjectConfigStatus(key));
}

async function loadFirebaseSdk() {
  if (!sdkPromise) {
    sdkPromise = Promise.all([
      import(`${FIREBASE_CDN_BASE}/firebase-app.js`),
      import(`${FIREBASE_CDN_BASE}/firebase-auth.js`),
      import(`${FIREBASE_CDN_BASE}/firebase-firestore.js`)
    ]).then(([appMod, authMod, firestoreMod]) => ({
      appMod,
      authMod,
      firestoreMod
    }));
  }
  return sdkPromise;
}

/**
 * Lazily initializes and returns an isolated { app, auth, db, firestoreMod, authMod } bundle
 * for a single independent Firebase project.
 */
export async function getFirebaseProject(projectKey) {
  const entry = CONFIG_REGISTRY[projectKey];
  if (!entry) {
    throw new Error(`[FirebaseRegistry] Unknown project key: "${projectKey}"`);
  }

  if (!isProjectConfigured(projectKey)) {
    throw new Error(
      `[FirebaseRegistry] Project "${projectKey}" is not configured yet. Follow docs/FIREBASE_SETUP_GUIDE.md to populate js/firebase/configs/${projectKey}.config.js.`
    );
  }

  const duplicates = detectDuplicateProjectIds();
  if (duplicates.length > 0) {
    throw new Error(
      `[FirebaseRegistry] Database isolation violation detected: duplicate projectId "${duplicates[0].projectId}" shared between ${duplicates[0].projects.join(' and ')}.`
    );
  }

  if (initializedInstances.has(projectKey)) {
    return initializedInstances.get(projectKey);
  }

  const { appMod, authMod, firestoreMod } = await loadFirebaseSdk();
  const appName = `project-echo-${projectKey}`;
  const existingApps = appMod.getApps();
  const app = existingApps.find((a) => a.name === appName)
    || appMod.initializeApp(entry.firebaseConfig, appName);

  const auth = authMod.getAuth(app);
  const db = firestoreMod.getFirestore(app);

  const bundle = Object.freeze({
    projectKey,
    app,
    auth,
    db,
    authMod,
    firestoreMod
  });

  initializedInstances.set(projectKey, bundle);
  return bundle;
}

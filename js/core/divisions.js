/**
 * PROJECT ECHO — Canonical Division & Project Metadata Registry
 * Single source of truth for routes, themes, database isolation keys, and roadmap phases.
 */

export const PLATFORM_INFO = Object.freeze({
  name: 'PROJECT ECHO',
  tagline: 'Every Memory Leaves an Echo.',
  developer: 'CONTZ104',
  studio: 'Starless Studio',
  phase: 'PHASE 07 — ANIMUS MEMBERS & INVITATIONS',
  phaseNumber: '07',
  version: '0.7.0-animus-members',
  budgetPolicy: 'RM0 (100% Free — GitHub Pages + Firebase Spark Plan)',
  storagePolicy: 'Firebase Storage Strictly Disabled'
});

export const FIREBASE_SPARK_LIMITS = Object.freeze({
  firestoreReadsPerDay: 50000,
  firestoreWritesPerDay: 20000,
  firestoreDeletesPerDay: 20000,
  firestoreStoredDataGiB: 1,
  firestoreEgressGiBPerMonth: 10,
  authMauLimit: 50000
});

export const DIVISIONS = Object.freeze([
  {
    id: 'animus',
    code: 'DIV-01',
    name: 'ANIMUS',
    purpose: 'Organization Management',
    route: '/animus',
    theme: 'animus',
    themeColor: '#ffffff',
    visualIdentity: 'Modern futuristic white, grey & red digital database',
    firebaseProjectKey: 'animus',
    collections: ['groups', 'group_members', 'invitations', 'group_messages', 'group_activity'],
    targetPhases: 'Phases 05–08',
    summary: 'Create and administer organizations, manage member roles and invitations, and communicate in secure member-only group chat.'
  },
  {
    id: 'brotherhood',
    code: 'DIV-02',
    name: 'THE BROTHERHOOD',
    purpose: 'Team Management',
    route: '/brotherhood',
    theme: 'brotherhood',
    themeColor: '#09090b',
    visualIdentity: 'Black, crimson red & burnished gold',
    firebaseProjectKey: 'brotherhood',
    collections: ['teams', 'team_members', 'assignments', 'team_messages', 'team_activity'],
    targetPhases: 'Phases 09–12',
    summary: 'Establish unlimited teams inside ANIMUS organizations, appoint team leaders, track assignments, and run isolated private team chat channels.'
  },
  {
    id: 'eagle-vision',
    code: 'DIV-03',
    name: 'EAGLE VISION',
    purpose: 'Exploration & Location Intelligence',
    route: '/eagle-vision',
    theme: 'eagle-vision',
    themeColor: '#121518',
    visualIdentity: 'Dark exploration interface, historical map grey, muted red & subtle gold',
    firebaseProjectKey: 'eagle-vision',
    collections: ['locations', 'landmarks', 'discoveries', 'bookmarks', 'location_notes'],
    targetPhases: 'Phases 13–14',
    summary: 'Explore historical locations such as Masyaf, Jerusalem, Florence, Rome, and Constantinople using free Leaflet + OpenStreetMap mapping.'
  },
  {
    id: 'initiates',
    code: 'DIV-04',
    name: 'INITIATES',
    purpose: 'Knowledge & Archives',
    route: '/initiates',
    theme: 'initiates',
    themeColor: '#efe5d1',
    visualIdentity: 'Historical parchment, warm brown & dark archival ink',
    firebaseProjectKey: 'initiates',
    collections: ['codex', 'historical_events', 'historical_figures', 'artifacts', 'submissions'],
    targetPhases: 'Phases 15–16',
    summary: 'Browse the Assassin Codex, Templar Codex, and Historical Archive with clear separation between real-world history and fictional universe lore.'
  },
  {
    id: 'abstergo',
    code: 'DIV-05',
    name: 'ABSTERGO',
    purpose: 'Administration & Intelligence',
    route: '/abstergo',
    theme: 'abstergo',
    themeColor: '#ffffff',
    visualIdentity: 'Minimalist corporate white, grey & sharp red accents',
    firebaseProjectKey: 'abstergo',
    collections: ['reports', 'administrative_logs', 'moderation_records', 'system_announcements', 'monitoring_records'],
    targetPhases: 'Phase 17',
    summary: 'Restricted administrative console for platform statistics, moderation, user reports, administrative audit logs, and Firebase Resource Monitoring.'
  }
]);

export const FIREBASE_PROJECTS_META = Object.freeze([
  {
    key: 'identity',
    label: 'ECHO IDENTITY (Central Account Service)',
    configFile: 'js/firebase/configs/identity.config.js',
    collections: ['users', 'user_preferences', 'notifications']
  },
  ...DIVISIONS.map((div) => ({
    key: div.firebaseProjectKey,
    label: `${div.code} — ${div.name}`,
    configFile: `js/firebase/configs/${div.firebaseProjectKey}.config.js`,
    collections: div.collections
  }))
]);

export function getDivisionById(id) {
  return DIVISIONS.find((d) => d.id === id) || null;
}

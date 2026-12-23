/**
 * PROJECT ECHO — Phase 02 Static & Demo Dashboard Data
 *
 * ZERO-WASTE / PHASE 02 POLICY:
 * All entries below are static local configuration or clearly labelled demo/development
 * samples. No Firebase SDK calls, no fabricated user statistics, and no live database reads.
 */

export const DEMO_PROFILE = Object.freeze({
  displayName: 'CONTZ104',
  initials: 'C1',
  accountStatus: 'Demo Mode',
  studioRole: 'Lead Developer (Preview)',
  disclaimer: 'Development / Demo Profile — Real Authentication & Identity arrive in Phase 03.'
});

export const INITIAL_DEMO_NOTIFICATIONS = Object.freeze([
  {
    id: 'demo-notif-1',
    title: 'Phase 01 completed.',
    description: 'Project foundation, SPA router, 5 division themes, and setup documentation are verified.',
    timestampLabel: 'Demo · Milestone 01',
    read: false,
    route: '/docs'
  },
  {
    id: 'demo-notif-2',
    title: 'Phase 02 started.',
    description: 'Main Dashboard interface, division gateway cards, and demo shell controls are active.',
    timestampLabel: 'Demo · Active Phase',
    read: false,
    route: '/'
  },
  {
    id: 'demo-notif-3',
    title: 'Five divisions registered.',
    description: 'ANIMUS, THE BROTHERHOOD, EAGLE VISION, INITIATES, and ABSTERGO routes are online.',
    timestampLabel: 'Demo · Architecture',
    read: true,
    route: '/animus'
  }
]);

export const SYSTEM_OVERVIEW_METRICS = Object.freeze([
  {
    label: 'Total Divisions',
    value: '5',
    note: 'Independent themed modules registered'
  },
  {
    label: 'Development Phase',
    value: '02',
    note: 'Main Dashboard (Active)'
  },
  {
    label: 'Firebase Projects',
    value: '5 Planned',
    note: '5 Division DBs + Central Identity (Zero live reads in Phase 02)'
  },
  {
    label: 'Platform Status',
    value: 'Development',
    note: 'RM0 Free Tier · GitHub Pages SPA'
  }
]);

export const DEMO_RECENT_ACTIVITIES = Object.freeze([
  {
    id: 'act-1',
    title: 'PROJECT ECHO foundation completed.',
    meta: 'Development Activity Example · Stage 01 / Phase 01'
  },
  {
    id: 'act-2',
    title: 'Main Dashboard development started.',
    meta: 'Development Activity Example · Stage 01 / Phase 02'
  },
  {
    id: 'act-3',
    title: 'Five divisions registered in project architecture.',
    meta: 'Development Activity Example · Hash SPA Router & Themes'
  },
  {
    id: 'act-4',
    title: 'Firebase architecture documentation prepared.',
    meta: 'Development Activity Example · Zero-Waste Spark Policy'
  }
]);

export const QUICK_NAV_SHORTCUTS = Object.freeze([
  { label: 'Main Dashboard', route: '/', tag: 'Hub' },
  { label: 'ANIMUS', route: '/animus', tag: 'DIV-01' },
  { label: 'THE BROTHERHOOD', route: '/brotherhood', tag: 'DIV-02' },
  { label: 'EAGLE VISION', route: '/eagle-vision', tag: 'DIV-03' },
  { label: 'INITIATES', route: '/initiates', tag: 'DIV-04' },
  { label: 'ABSTERGO', route: '/abstergo', tag: 'DIV-05' },
  { label: 'Project Documentation', route: '/docs', tag: 'Docs' }
]);

export const DIVISION_CARD_PROFILES = Object.freeze({
  animus: {
    shortDesc: 'Organization and group management.',
    functionalDesc: 'Create organizations, assign hierarchical roles, issue invite codes, and host member-only group chat.',
    statusLabel: 'UI Active · Phase 05',
    plannedFeatures: [
      'Organization directory, search, profiles & settings',
      'Member management with Owner, Administrator, Moderator & Member roles',
      'Invitation code workflow and member activity logs',
      'Secure member-only real-time Group Chat'
    ]
  },
  brotherhood: {
    shortDesc: 'Team management and team communication.',
    functionalDesc: 'Organize unlimited teams inside ANIMUS organizations, appoint team leaders, track assignments, and run private team chat.',
    statusLabel: 'Placeholder · Phases 09–12',
    plannedFeatures: [
      'Unlimited teams scoped to ANIMUS organizations',
      'Team Leader, Co-Leader & Team Member role assignments',
      'Mission/task assignments, status tracking & team performance overview',
      'Isolated private real-time Team Chat channels'
    ]
  },
  'eagle-vision': {
    shortDesc: 'Historical exploration and location intelligence.',
    functionalDesc: 'Navigate an interactive free OpenStreetMap view of Masyaf, Jerusalem, Florence, Rome, and Constantinople with discovery logs.',
    statusLabel: 'Placeholder · Phases 13–14',
    plannedFeatures: [
      'Interactive Leaflet + OpenStreetMap map with ODbL attribution',
      'Seeded historical cities (Masyaf, Jerusalem, Florence, Rome, Constantinople)',
      'Personal & group discovery records, notes, and bookmarks',
      'Historical location profiles with periods, events, and figures'
    ]
  },
  initiates: {
    shortDesc: 'Knowledge, historical records and archives.',
    functionalDesc: 'Explore the Assassin Codex, Templar Codex, and Historical Archive with strict separation between real history and fictional lore.',
    statusLabel: 'Placeholder · Phases 15–16',
    plannedFeatures: [
      'Assassin Codex, Templar Codex & Historical Archive browsing',
      'Explicit Verified Real-World History vs Fictional Universe Lore tags',
      'User article drafts, submissions & personal bookmarks',
      'Moderator review queue (Pending, Approved, Rejected)'
    ]
  },
  abstergo: {
    shortDesc: 'Administration, intelligence and platform monitoring.',
    functionalDesc: 'Restricted administrative console for platform oversight, moderation reports, audit logs, and honest Spark Resource Monitoring.',
    statusLabel: 'Placeholder · Phase 17',
    plannedFeatures: [
      'Restricted administrative overview & user/organization moderation',
      'Reporting & resolution workflow for user/content complaints',
      'Immutable administrative audit logs & system announcements',
      'Honest Firebase Resource Monitor (estimated session telemetry + Console links)'
    ]
  }
});

/**
 * Original geometric vector icons for each division (zero copyrighted Ubisoft assets).
 */
export const DIVISION_ICONS = Object.freeze({
  animus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
  brotherhood: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2L4 20l8-5 8 5L12 2z"/><circle cx="12" cy="11" r="2"/></svg>`,
  'eagle-vision': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  initiates: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="9" y1="7" x2="16" y2="7"/><line x1="9" y1="11" x2="15" y2="11"/></svg>`,
  abstergo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 3 21 19 3 19 12 3"/><line x1="12" y1="9" x2="12" y2="14"/><circle cx="12" cy="16.5" r="0.8" fill="currentColor"/></svg>`
});

export const PROJECT_DOCS_LIST = Object.freeze([
  {
    title: 'Project Architecture',
    file: 'docs/PROJECT_ARCHITECTURE.md',
    desc: 'Modular SPA structure, routing, theme engine, error handling & GitHub Pages design.'
  },
  {
    title: '20-Phase Development Roadmap',
    file: 'docs/DEVELOPMENT_ROADMAP.md',
    desc: 'All 20 development phases with objectives, deliverables, dependencies & completion criteria.'
  },
  {
    title: 'Phase 08 ANIMUS Group Chat',
    file: 'docs/PHASE_08_ANIMUS_GROUP_CHAT.md',
    desc: 'Bounded real-time group chat, cursor pagination, soft delete moderation & animus.rules.'
  },
  {
    title: 'Phase 07 Members & Invitations',
    file: 'docs/PHASE_07_MEMBERS_INVITATIONS.md',
    desc: 'Member directory, RBAC hierarchy, invitation workflow & hardened animus.rules.'
  },
  {
    title: 'Phase 06 Organization Management',
    file: 'docs/PHASE_06_ORGANIZATION_MANAGEMENT.md',
    desc: 'ANIMUS organizations/{id} CRUD, public discovery, Option A auth bridge & animus.rules.'
  },
  {
    title: 'Phase 05 ANIMUS Interface Spec',
    file: 'docs/PHASE_05_ANIMUS_INTERFACE.md',
    desc: 'Futuristic ANIMUS layout, internal sidebar, dashboard, discovery & management previews.'
  },
  {
    title: 'Phase 04 Global Navigation & Profile',
    file: 'docs/PHASE_04_GLOBAL_NAVIGATION.md',
    desc: 'Persistent app shell, collapsible sidebar, breadcrumbs, Notification Center & shared UI components.'
  },
  {
    title: 'Phase 03 Authentication & Identity',
    file: 'docs/PHASE_03_AUTHENTICATION.md',
    desc: 'Modular auth services, login/register/profile flows, route guards & manual rules guide.'
  },
  {
    title: 'Central Identity System',
    file: 'docs/IDENTITY_SYSTEM.md',
    desc: 'users/{uid} schema, atomic username uniqueness & Option A cross-project RM0 strategy.'
  },
  {
    title: 'Phase 02 Main Dashboard Spec',
    file: 'docs/PHASE_02_DASHBOARD.md',
    desc: 'Dashboard layout, demo state controls, division preview cards & responsive behavior.'
  },
  {
    title: 'Firebase Setup Guide (Bahasa Melayu)',
    file: 'docs/FIREBASE_SETUP_GUIDE.md',
    desc: '20-step beginner guide & checklists for configuring all 6 Spark Plan RM0 Firebase projects.'
  },
  {
    title: 'Firebase Resource Optimization',
    file: 'docs/FIREBASE_RESOURCE_OPTIMIZATION.md',
    desc: 'Zero-Waste strategy for Reads, Writes, Deletes, Egress & strict No-Firebase-Storage rule.'
  },
  {
    title: 'Database Architecture',
    file: 'docs/DATABASE_ARCHITECTURE.md',
    desc: 'Independent 6-project Firestore collections & Option A Federated Lazy Auth plan.'
  },
  {
    title: 'Security Guidelines',
    file: 'docs/SECURITY_GUIDELINES.md',
    desc: 'Authentication, RBAC, Firestore Security Rules, chat/admin protection & secret safety.'
  }
]);

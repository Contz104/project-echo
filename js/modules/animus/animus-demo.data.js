/**
 * PROJECT ECHO — ANIMUS Phase 05 Static Interface Preview Data
 *
 * STRICT PHASE 05 POLICY:
 * Zero Firestore reads or writes. All items below are explicitly labelled
 * sample/preview records illustrating future Phase 06–08 organization layouts.
 */

export const ANIMUS_NAV_SECTIONS = Object.freeze([
  {
    title: 'Overview',
    items: [
      { route: '/animus', label: 'ANIMUS Dashboard', icon: 'dashboard', badge: '' }
    ]
  },
  {
    title: 'Organization',
    items: [
      { route: '/animus/organizations', label: 'My Organizations', icon: 'org', badge: '' },
      { route: '/animus/chat', label: 'Group Chat', icon: 'chat', badge: 'Live' },
      { route: '/animus/discover', label: 'Discover Organizations', icon: 'discover', badge: '' },
      { route: '/animus/invitations', label: 'Invitations', icon: 'invite', badge: '' }
    ]
  },
  {
    title: 'Management',
    items: [
      { route: '/animus/activity', label: 'Organization Activity', icon: 'activity', badge: 'Demo' },
      { route: '/animus/members', label: 'Member Directory', icon: 'members', badge: 'Phase 07' },
      { route: '/animus/manage', label: 'Manage Preview', icon: 'manage', badge: 'Preview' }
    ]
  },
  {
    title: 'Account',
    items: [
      { route: '/profile', label: 'My Profile', icon: 'profile', badge: '' },
      { route: '/animus/settings', label: 'ANIMUS Settings', icon: 'settings', badge: 'Soon' }
    ]
  }
]);

export const ANIMUS_OVERVIEW_METRICS = Object.freeze([
  {
    key: 'total',
    label: 'Total Organizations',
    value: '0',
    note: 'Live data connects in Phase 06'
  },
  {
    key: 'owned',
    label: 'Organizations Owned',
    value: '0',
    note: 'No database queries in Phase 05'
  },
  {
    key: 'joined',
    label: 'Organizations Joined',
    value: '0',
    note: 'Membership sync arrives in Phase 07'
  },
  {
    key: 'invitations',
    label: 'Pending Invitations',
    value: '0',
    note: 'Invitation inbox arrives in Phase 07'
  }
]);

export const ANIMUS_QUICK_ACTIONS = Object.freeze([
  {
    title: 'Create Organization',
    desc: 'Preview organization creation blueprint (Phase 06).',
    route: '/animus/create',
    tag: 'Phase 06'
  },
  {
    title: 'Discover Organizations',
    desc: 'Browse the futuristic directory & filter preview.',
    route: '/animus/discover',
    tag: 'Preview'
  },
  {
    title: 'View Invitations',
    desc: 'Inspect upcoming invite code & inbox interface.',
    route: '/animus/invitations',
    tag: 'Phase 07'
  },
  {
    title: 'Manage Organizations',
    desc: 'Preview Details, Members, Activity & Settings tabs.',
    route: '/animus/manage',
    tag: 'Preview'
  }
]);

export const ANIMUS_DEMO_ACTIVITY = Object.freeze([
  {
    id: 'an-act-1',
    type: 'Organization Created',
    title: 'Example: "The Hidden Ones" organization record initialized.',
    meta: 'Demo Activity Entry · Phase 06 Event Blueprint'
  },
  {
    id: 'an-act-2',
    type: 'New Member Joined',
    title: 'Example: New initiate accepted invite code and joined directory.',
    meta: 'Demo Activity Entry · Phase 07 Event Blueprint'
  },
  {
    id: 'an-act-3',
    type: 'Invitation Received',
    title: 'Example: Organization invitation issued with Member role.',
    meta: 'Demo Activity Entry · Phase 07 Event Blueprint'
  },
  {
    id: 'an-act-4',
    type: 'Member Role Updated',
    title: 'Example: Role updated from Member to Moderator by Administrator.',
    meta: 'Demo Activity Entry · RBAC Event Blueprint'
  },
  {
    id: 'an-act-5',
    type: 'Organization Updated',
    title: 'Example: Organization description and visibility preferences updated.',
    meta: 'Demo Activity Entry · Phase 06 Event Blueprint'
  }
]);

export const ANIMUS_DISCOVERY_CATEGORIES = Object.freeze([
  'All Categories',
  'Community Hub',
  'Historical Research',
  'Tactical Teams',
  'Lore Archives'
]);

export const ANIMUS_SAMPLE_ORGANIZATIONS = Object.freeze([
  {
    id: 'sample-hidden-ones',
    initials: 'HO',
    name: 'The Hidden Ones (Sample)',
    category: 'Community Hub',
    description: 'Example organization blueprint for coordinating brotherhood chapters, multi-team operations, and member-only briefings.',
    memberCount: 24,
    userRole: 'Owner (Preview)',
    status: 'Sample Preview',
    isSample: true
  },
  {
    id: 'sample-florentine-guild',
    initials: 'FG',
    name: 'Florentine Cartographers (Sample)',
    category: 'Historical Research',
    description: 'Example community dedicated to documenting Renaissance landmarks, coordinates, and verified real-world history.',
    memberCount: 15,
    userRole: 'Visitor (Preview)',
    status: 'Sample Preview',
    isSample: true
  },
  {
    id: 'sample-masyaf-vanguard',
    initials: 'MV',
    name: 'Masyaf Vanguard (Sample)',
    category: 'Tactical Teams',
    description: 'Example organization hosting multiple specialized teams in THE BROTHERHOOD with structured mission tracking.',
    memberCount: 19,
    userRole: 'Member (Preview)',
    status: 'Sample Preview',
    isSample: true
  },
  {
    id: 'sample-codex-keepers',
    initials: 'CK',
    name: 'Codex Keepers Circle (Sample)',
    category: 'Lore Archives',
    description: 'Example archive collective reviewing historical submissions and maintaining clear lore-vs-history accuracy.',
    memberCount: 11,
    userRole: 'Visitor (Preview)',
    status: 'Sample Preview',
    isSample: true
  }
]);

export const ANIMUS_SAMPLE_MEMBERS = Object.freeze([
  { name: 'Example Owner', username: '@sample_owner', role: 'Owner', status: 'Sample Blueprint' },
  { name: 'Example Admin', username: '@sample_admin', role: 'Administrator', status: 'Sample Blueprint' },
  { name: 'Example Moderator', username: '@sample_mod', role: 'Moderator', status: 'Sample Blueprint' },
  { name: 'Example Member', username: '@sample_member', role: 'Member', status: 'Sample Blueprint' }
]);

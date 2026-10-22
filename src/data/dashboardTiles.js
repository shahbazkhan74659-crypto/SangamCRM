export const ACCENTS = {
  overdues: '#E74A3B',
  projects: '#AAB7B8',
  opportunities: '#319936',
  tickets: '#CA158A',
  bugs: '#EC7063',
  activities: '#4A90E2',
  attendances: '#4A90E2',
  messages: '#EB984E',
  contacts: '#AF7AC5',
  enquiries: '#71C3C3',
  companies: '#AF7AC5',
}

// Tile shape: { key, title, count, accent, badge: string|null, fullWidth?, tint? }

// ---- My Dashboard (single user) ----
const myOpenTiles = [
  { key: 'overdues', title: 'Overdues', count: 2, accent: ACCENTS.overdues, badge: '$ 27K', fullWidth: true, tint: true },
  { key: 'projects', title: 'Projects', count: 3, accent: ACCENTS.projects, badge: null },
  { key: 'opportunities', title: 'Opportunities', count: 5, accent: ACCENTS.opportunities, badge: '$ 42K' },
  { key: 'tickets', title: 'Tickets', count: 4, accent: ACCENTS.tickets, badge: null },
  { key: 'bugs', title: 'Bugs', count: 2, accent: ACCENTS.bugs, badge: null },
  { key: 'activities', title: 'Activities', count: 7, accent: ACCENTS.activities, badge: '$ 1.2K' },
  { key: 'attendances', title: 'Attendances', count: 1, accent: ACCENTS.attendances, badge: null },
  { key: 'messages', title: 'Messages', count: 6, accent: ACCENTS.messages, badge: null },
  { key: 'contacts', title: 'Contacts', count: 12, accent: ACCENTS.contacts, badge: null },
  { key: 'enquiries', title: 'Enquiries', count: 3, accent: ACCENTS.enquiries, badge: null },
  { key: 'companies', title: 'Companies', count: 8, accent: ACCENTS.companies, badge: null },
]

const myPeriodicTiles = [
  { key: 'projects', title: 'Projects', count: 1, accent: ACCENTS.projects, badge: null },
  { key: 'opportunities', title: 'Opportunities', count: 2, accent: ACCENTS.opportunities, badge: '$ 8K' },
  { key: 'tickets', title: 'Tickets', count: 3, accent: ACCENTS.tickets, badge: null },
  { key: 'bugs', title: 'Bugs', count: 1, accent: ACCENTS.bugs, badge: '$ 0' },
  { key: 'activities', title: 'Activities', count: 4, accent: ACCENTS.activities, badge: '$ 0' },
  { key: 'attendances', title: 'Attendances', count: 1, accent: ACCENTS.attendances, badge: null },
  { key: 'messages', title: 'Messages', count: 2, accent: ACCENTS.messages, badge: null },
  { key: 'contacts', title: 'Contacts', count: 3, accent: ACCENTS.contacts, badge: null },
  { key: 'enquiries', title: 'Enquiries', count: 1, accent: ACCENTS.enquiries, badge: null },
  { key: 'companies', title: 'Companies', count: 2, accent: ACCENTS.companies, badge: null },
]

const myResult = {
  tickets: {
    count: 4,
    items: [
      { label: 'High', value: 1, dot: '#f43f5e' },
      { label: 'Medium', value: 2, dot: '#f59e0b' },
      { label: 'Low', value: 1, dot: '#94a3b8' },
    ],
  },
  completedActivities: 9,
  opportunities: {
    count: 5,
    items: [
      { label: 'Negotiation/Review', value: '$12K', pill: true, pillColor: '#10b981' },
      { label: 'On Hold', value: '$3K', pill: true, pillColor: '#f43f5e' },
      { label: 'Closed Won', value: '$27K', pill: true, pillColor: '#10b981' },
      { label: 'Closed Lost', value: '$4K', pill: true, pillColor: '#f43f5e' },
    ],
  },
}

// ---- My Team Dashboard (aggregated across the team) ----
const teamOpenTiles = [
  { key: 'overdues', title: 'Overdues', count: 14, accent: ACCENTS.overdues, badge: '$ 186K', fullWidth: true, tint: true },
  { key: 'projects', title: 'Projects', count: 21, accent: ACCENTS.projects, badge: null },
  { key: 'opportunities', title: 'Opportunities', count: 32, accent: ACCENTS.opportunities, badge: '$ 418K' },
  { key: 'tickets', title: 'Tickets', count: 27, accent: ACCENTS.tickets, badge: null },
  { key: 'bugs', title: 'Bugs', count: 15, accent: ACCENTS.bugs, badge: null },
  { key: 'activities', title: 'Activities', count: 42, accent: ACCENTS.activities, badge: '$ 12K' },
  { key: 'attendances', title: 'Attendances', count: 18, accent: ACCENTS.attendances, badge: null },
  { key: 'messages', title: 'Messages', count: 36, accent: ACCENTS.messages, badge: null },
  { key: 'contacts', title: 'Contacts', count: 84, accent: ACCENTS.contacts, badge: null },
  { key: 'enquiries', title: 'Enquiries', count: 19, accent: ACCENTS.enquiries, badge: null },
  { key: 'companies', title: 'Companies', count: 47, accent: ACCENTS.companies, badge: null },
]

const teamPeriodicTiles = [
  { key: 'projects', title: 'Projects', count: 6, accent: ACCENTS.projects, badge: null },
  { key: 'opportunities', title: 'Opportunities', count: 11, accent: ACCENTS.opportunities, badge: '$ 54K' },
  { key: 'tickets', title: 'Tickets', count: 17, accent: ACCENTS.tickets, badge: null },
  { key: 'bugs', title: 'Bugs', count: 8, accent: ACCENTS.bugs, badge: '$ 3K' },
  { key: 'activities', title: 'Activities', count: 23, accent: ACCENTS.activities, badge: '$ 5K' },
  { key: 'attendances', title: 'Attendances', count: 9, accent: ACCENTS.attendances, badge: null },
  { key: 'messages', title: 'Messages', count: 14, accent: ACCENTS.messages, badge: null },
  { key: 'contacts', title: 'Contacts', count: 22, accent: ACCENTS.contacts, badge: null },
  { key: 'enquiries', title: 'Enquiries', count: 7, accent: ACCENTS.enquiries, badge: null },
  { key: 'companies', title: 'Companies', count: 13, accent: ACCENTS.companies, badge: null },
]

const teamResult = {
  tickets: {
    count: 27,
    items: [
      { label: 'High', value: 6, dot: '#f43f5e' },
      { label: 'Medium', value: 11, dot: '#f59e0b' },
      { label: 'Low', value: 10, dot: '#94a3b8' },
    ],
  },
  completedActivities: 58,
  opportunities: {
    count: 32,
    items: [
      { label: 'Negotiation/Review', value: '$62K', pill: true, pillColor: '#10b981' },
      { label: 'On Hold', value: '$18K', pill: true, pillColor: '#f43f5e' },
      { label: 'Closed Won', value: '$186K', pill: true, pillColor: '#10b981' },
      { label: 'Closed Lost', value: '$24K', pill: true, pillColor: '#f43f5e' },
    ],
  },
}

export const DASHBOARD_DATASETS = {
  mine: {
    openTiles: myOpenTiles,
    periodicTiles: myPeriodicTiles,
    result: myResult,
  },
  team: {
    openTiles: teamOpenTiles,
    periodicTiles: teamPeriodicTiles,
    result: teamResult,
  },
}

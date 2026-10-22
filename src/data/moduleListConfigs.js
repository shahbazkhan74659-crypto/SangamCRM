// Per-module config + mock data for the shared ModuleListPage component.
// Leads gets the real columns/statuses captured from the live CRM
// (see RedesignSangam.md "Deep-dive pass"); every other module reuses one
// generic column set + generic 4-status scorecard with generated mock rows.

export function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function getModulePath(groupLabel, moduleName) {
  return `/${slugify(groupLabel)}/${slugify(moduleName)}`
}

// Accent-color palettes, pulled from the real scorecard colors captured
// from the live CRM's Leads page.
export const PALETTES = {
  neutral: { bg: '#F2F2F2', border: '#1C1C1C', label: '#1C1C1C', badgeText: '#1C1C1C', badgeBorder: '#454545', badgeBg: '#F2F2F2' },
  gold: { bg: '#FEFCF3', border: '#F4D03F', label: '#7D6608', badgeText: '#7D6608', badgeBorder: '#F4D03F', badgeBg: '#FEF9E7' },
  teal: { bg: '#F3FAFA', border: '#71C3C3', label: '#266362', badgeText: '#117A7A', badgeBorder: '#71C3C3', badgeBg: '#E8F6F6' },
  purple: { bg: '#FAF8FB', border: '#AF7AC5', label: '#594B6D', badgeText: '#6C3483', badgeBorder: '#AF7AC5', badgeBg: '#F4ECF7' },
  pink: { bg: '#FAF7FB', border: '#D7A8DF', label: '#594B6D', badgeText: '#6C3483', badgeBorder: '#D7A8DF', badgeBg: '#F5EEF8' },
  coral: { bg: '#FEF6F5', border: '#F1948A', label: '#613434', badgeText: '#7B241C', badgeBorder: '#F1948A', badgeBg: '#FDEDEC' },
  grey: { bg: '#FAFBFB', border: '#99A3A4', label: '#414848', badgeText: '#424949', badgeBorder: '#99A3A4', badgeBg: '#F4F6F6' },
}

// Deterministic seeded RNG (mulberry32-ish) so each module's mock data
// stays stable across reloads instead of reshuffling every render.
export function seededRandom(seedStr) {
  let h = 1779033703 ^ seedStr.length
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return function rand() {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h ^= h >>> 16
    return (h >>> 0) / 4294967296
  }
}

export const pick = (rand, arr) => arr[Math.floor(rand() * arr.length)]
export const int = (rand, min, max) => Math.floor(min + rand() * (max - min + 1))

const FIRST_NAMES = ['Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Krishna', 'Ishaan', 'Rohan', 'Priya', 'Ananya', 'Diya', 'Isha', 'Kavya', 'Meera', 'Neha', 'Pooja', 'Riya', 'Sneha']
const LAST_NAMES = ['Sharma', 'Verma', 'Patel', 'Gupta', 'Khan', 'Mehta', 'Nair', 'Iyer', 'Reddy', 'Chonkar', 'Joshi', 'Kapoor', 'Singh', 'Das', 'Rao']
export const OWNERS = ['Shahbaz Khan', 'Dayavanti Chonkar', 'Ritesh Paswan', 'Asmita Thorat', 'Sharad Patel', 'Rehmat Kaur', 'Amit Jain']
export const COMMENT_SNIPPETS = [
  'Follow up scheduled for next week.',
  'Customer requested a callback.',
  'Awaiting approval from manager.',
  'Documents received, under review.',
  'No response after multiple attempts.',
  'Positive discussion, moving forward.',
  'Rescheduled for next available slot.',
  'Pending budget confirmation.',
  'Great potential, high priority.',
  'Needs additional information.',
]

const REFERENCE_DATE = new Date(2026, 9, 10) // 10 Oct 2026, matches today's date
export function randomDate(rand, maxDaysAgo = 90) {
  const d = new Date(REFERENCE_DATE)
  d.setDate(d.getDate() - int(rand, 0, maxDaysAgo))
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function fullName(rand) {
  return `${pick(rand, FIRST_NAMES)} ${pick(rand, LAST_NAMES)}`
}

function buildScorecardTabs(rows, statusDefs) {
  const total = rows.length
  const all = {
    key: 'all',
    label: 'All',
    count: total,
    pct: 100,
    amount: rows.reduce((s, r) => s + (r.amount || 0), 0),
    palette: PALETTES.neutral,
  }
  const tabs = statusDefs.map((def) => {
    const matched = rows.filter((r) => r.statusKey === def.key)
    const amount = matched.reduce((s, r) => s + (r.amount || 0), 0)
    return {
      key: def.key,
      label: def.label,
      count: matched.length,
      pct: total ? (matched.length / total) * 100 : 0,
      amount,
      palette: def.palette,
    }
  })
  return [all, ...tabs]
}

const LEADS_FIELDS = [
  { field: 'leadName', headerName: 'Lead Name', type: 'link', pinned: 'left', width: 160 },
  { field: 'totalLeadCost', headerName: 'Total Lead Cost', type: 'currency', width: 150 },
  { field: 'opportunity', headerName: 'Opportunity', type: 'dash', width: 120 },
  { field: 'paidAmount', headerName: 'Paid Amount', type: 'currency', width: 130 },
  { field: 'firstName', headerName: 'First Name', type: 'text', width: 120 },
  { field: 'leadNumber', headerName: 'Lead Number', type: 'number', width: 130 },
  { field: 'testingMultiselect', headerName: 'Testing For Multiselect', type: 'text', width: 180 },
  { field: 'comments', headerName: 'Comments / Notes', type: 'comment', flex: 1, minWidth: 220 },
]

const LEAD_STATUS_DEFS = [
  { key: 'empty', label: 'Empty', palette: PALETTES.gold },
  { key: 'call', label: 'Call', palette: PALETTES.teal },
  { key: 'demo', label: 'Demo', palette: PALETTES.purple },
  { key: 'email', label: 'Email', palette: PALETTES.pink },
  { key: 'meeting', label: 'Meeting', palette: PALETTES.coral },
  { key: 'task', label: 'Task', palette: PALETTES.grey },
  { key: 'dash', label: '-', palette: PALETTES.gold },
]
// Weighted so "Empty" dominates, matching the real captured ~98.8% skew.
const LEAD_STATUS_WEIGHTS = ['empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'empty', 'call', 'call', 'demo', 'email', 'meeting', 'task', 'dash']

function buildLeadsConfig() {
  const rand = seededRandom('leads')
  const rows = Array.from({ length: 22 }, (_, i) => {
    const name = fullName(rand)
    const statusKey = pick(rand, LEAD_STATUS_WEIGHTS)
    return {
      id: `lead-${i}`,
      leadName: name,
      totalLeadCost: rand() < 0.75 ? 0 : int(rand, 500, 95000),
      opportunity: null,
      paidAmount: rand() < 0.85 ? 0 : int(rand, 500, 50000),
      firstName: name.split(' ')[0],
      leadNumber: int(rand, 60000, 81000),
      testingMultiselect: '',
      comments: pick(rand, COMMENT_SNIPPETS),
      commentsBy: pick(rand, OWNERS),
      statusKey,
      amount: 0,
    }
  })
  return {
    isLeads: true,
    breadcrumbLabel: 'Enquiries',
    fields: LEADS_FIELDS,
    rows,
    scorecardTabs: buildScorecardTabs(rows, LEAD_STATUS_DEFS),
  }
}

const GENERIC_FIELDS = (moduleName) => [
  { field: 'name', headerName: `${moduleName} Name`, type: 'link', pinned: 'left', width: 180 },
  { field: 'owner', headerName: 'Owner', type: 'text', width: 150 },
  { field: 'statusLabel', headerName: 'Status', type: 'text', width: 120 },
  { field: 'createdOn', headerName: 'Created On', type: 'text', width: 130 },
  { field: 'updatedOn', headerName: 'Updated On', type: 'text', width: 130 },
  { field: 'amount', headerName: 'Amount', type: 'currency', width: 130 },
  { field: 'comments', headerName: 'Comments', type: 'comment', flex: 1, minWidth: 220 },
]

const GENERIC_STATUS_DEFS = [
  { key: 'new', label: 'New', palette: PALETTES.gold },
  { key: 'inprogress', label: 'In Progress', palette: PALETTES.teal },
  { key: 'review', label: 'Review', palette: PALETTES.purple },
  { key: 'closed', label: 'Closed', palette: PALETTES.coral },
]

function buildGenericConfig(groupLabel, moduleName) {
  const rand = seededRandom(`${groupLabel}/${moduleName}`)
  const rowCount = int(rand, 14, 24)
  const rows = Array.from({ length: rowCount }, (_, i) => {
    const statusDef = pick(rand, GENERIC_STATUS_DEFS)
    const created = randomDate(rand, 90)
    return {
      id: `${slugify(moduleName)}-${i}`,
      name: `${moduleName} ${fullName(rand)}`,
      owner: pick(rand, OWNERS),
      statusKey: statusDef.key,
      statusLabel: statusDef.label,
      createdOn: created,
      updatedOn: randomDate(rand, 30),
      amount: int(rand, 1000, 85000),
      comments: pick(rand, COMMENT_SNIPPETS),
      commentsBy: pick(rand, OWNERS),
    }
  })
  return {
    isLeads: false,
    breadcrumbLabel: moduleName,
    fields: GENERIC_FIELDS(moduleName),
    rows,
    scorecardTabs: buildScorecardTabs(rows, GENERIC_STATUS_DEFS),
  }
}

export function getModuleConfig(groupLabel, moduleName) {
  if (slugify(moduleName) === 'leads') return buildLeadsConfig()
  return buildGenericConfig(groupLabel, moduleName)
}

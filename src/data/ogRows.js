// Mock rows for the live-CRM list view (OgListPage).
// Column layout, filter kinds, scorecard tabs and toolbar come from ogModules.json (captured from the live CRM,
// one entry per sidebar module). Row values are generated deterministically, so every reload shows the same data.
import { seededRandom, pick, int, fullName, OWNERS, getModuleConfig, slugify } from './moduleListConfigs'

const MAX_ROWS = 100
const CITIES = ['Mumbai', 'Pune', 'Surat', 'Valsad', 'Vapi', 'Nashik', 'Ahmedabad', 'Thane', 'Nagpur', 'Indore']
const AREAS = ['West Railway Colony', 'Andheri East', 'Camp', 'Station Road', 'Ring Road', 'MIDC', 'Civil Lines', 'Sector 5']
const WORDS = ['Follow up', 'Quotation sent', 'Demo scheduled', 'Pending approval', 'Requirement call', 'Budget confirmed', 'Site visit', 'Renewal']
const COMPANIES = ['Enjay Traders', 'Sangam Industries', 'Mehta Exports', 'Patel Logistics', 'Nair Foods', 'Iyer Systems', 'Reddy Textiles']

const pad = (n) => String(n).padStart(2, '0')

export function formatMoney(n) {
  return `₹ ${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}
export function formatDateTime(d) {
  if (!(d instanceof Date)) return ''
  const h = d.getHours()
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(h % 12 || 12)}:${pad(d.getMinutes())} ${h >= 12 ? 'PM' : 'AM'}`
}
export function formatDate(d) {
  return d instanceof Date ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : ''
}

const REF = new Date(2026, 10, 4, 12, 0) // "today" in the app: 04/11/2026
const dateBack = (rand, maxDays) => {
  const d = new Date(REF)
  d.setDate(d.getDate() - int(rand, 0, maxDays))
  d.setHours(int(rand, 8, 19), int(rand, 0, 59), 0, 0)
  return d
}

// Values copied from the live page can be personal data (phones, e-mails, long ids); only short, plain labels are reused.
const plainValues = (col) => (col.values || []).filter((v) => !/@|^\+?[\d\s()-]{7,}$/.test(v) && v.length <= 32)

function cellValue(col, rand, i, ctx) {
  if (col.empty) return col.dash ? null : ''
  const id = col.id.toLowerCase()
  const nm = col.name.toLowerCase()
  const vals = plainValues(col)
  const type = col.type
  if (type === 'datetime') return dateBack(rand, 120)
  if (type === 'date') return dateBack(rand, 120)
  if (type === 'currency') return rand() < 0.35 ? 0 : int(rand, 1, 95) * 100
  if (type === 'number') {
    if (/number|no$|^id$/.test(id) || /number/.test(nm)) return 10000 + i * 7 + int(rand, 0, 6)
    return int(rand, 0, 500)
  }
  if (type === 'email') return `${fullName(rand).toLowerCase().replace(/[^a-z]+/g, '.')}@example.com`
  if (type === 'phone') return `+91 ${int(rand, 70000, 99999)} ${int(rand, 10000, 99999)}`
  if (/created.?by|updated.?by|modified.?by|assigned|owner|user/.test(id + nm)) return pick(rand, OWNERS)
  if (/first.?name/.test(id + nm)) return fullName(rand).split(' ')[0]
  if (/last.?name/.test(id + nm)) return fullName(rand).split(' ').slice(-1)[0]
  if (/^city$/.test(id)) return pick(rand, CITIES)
  if (/^area$/.test(id)) return rand() < 0.5 ? '' : pick(rand, AREAS)
  if (/status/.test(id + nm) && vals.length) return pick(rand, vals)
  if (type === 'link') return col.pinned ? ctx.primaryName : fullName(rand)
  if (vals.length) return rand() < 0.2 ? '' : pick(rand, vals)
  if (/company|account|vendor|firm|organi[sz]ation/.test(id + nm)) return pick(rand, COMPANIES)
  if (/comment|description|note|remark|subject|title/.test(id + nm)) return pick(rand, WORDS)
  if (col.sampleLen) return pick(rand, WORDS)
  return ''
}

export function buildOgRows(def, groupLabel, moduleName) {
  const rand = seededRandom(`og/${def.key}`)
  const n = Math.min(def.total ?? 20, MAX_ROWS)
  const legacy = getModuleConfig(groupLabel, moduleName).rows
  const primaryCol = def.columns.find((c) => c.pinned && c.type === 'link') || def.columns.find((c) => c.type === 'link') || def.columns[0]
  const tabs = (def.scorecard || []).filter((t) => t.label !== 'All')
  const weights = tabs.map((t) => Math.max(Math.pow(parseFloat(t.pct) || 0, 0.4), 0.3))
  const weightSum = weights.reduce((a, b) => a + b, 0) || 1

  const rows = []
  for (let i = 0; i < n; i++) {
    // the first rows reuse the ids/names of the detail-page records so a name link always opens a matching record
    const lr = legacy[i]
    const primaryName = lr ? lr.leadName || lr.name : `${moduleName.replace(/s$/, '')} ${fullName(rand)}`
    const row = { id: lr ? lr.id : `${slugify(moduleName)}-${i}` }
    for (const col of def.columns) row[col.id] = cellValue(col, rand, i, { primaryName })
    if (primaryCol) row[primaryCol.id] = primaryName
    if (tabs.length) {
      let r = rand() * weightSum
      let k = 0
      while (k < tabs.length - 1 && r > weights[k]) { r -= weights[k]; k++ }
      row.__tab = tabs[k].label
    }
    rows.push(row)
  }
  return rows
}

// Scorecard tabs: the live CRM's own label / % / count / amount badge and colours; clicking a tab filters the mock rows.
export function buildScorecard(def) {
  return (def.scorecard || []).map((t) => ({
    label: t.label,
    theme: t.theme,
    minWidth: t.minWidth,
    pct: `${t.pct}%`,
    count: t.count,
    amount: t.amount,
    isAll: t.label === 'All',
  }))
}

// Mock dashboard data, mirroring the shape of the real CRM's `GET /dashboard-data` response
// (data.open / data.periodic / data.result) captured from the live dashboard.

// Open / Periodic tile order and colours exactly as rendered by the real dashboard.
// `module` is the CRM module key used in the dashlet ids (`color-dashlet-o-<module>`).
export const DASHLETS = [
  { module: 'Project', label: 'Projects', color: 'aab7b8' },
  { module: 'Opportunity', label: 'Opportunities', color: '319936' },
  { module: 'Ticket', label: 'Tickets', color: 'ca158a' },
  { module: 'Bug', label: 'Bugs', color: 'ec7063' },
  { module: 'Activity', label: 'Activities', color: '4a90e2' },
  { module: 'Message', label: 'Messages', color: 'eb984e' },
  { module: 'Company', label: 'Companies', color: 'af7ac5' },
  { module: 'Attendance', label: 'Attendances', color: '4a90e2' },
  { module: 'Quotation', label: 'Quotations', color: '99a3a4' },
  { module: 'Enquiry', label: 'Enquiries', color: '71c3c3' },
  { module: 'Call', label: 'Calls', color: 'af7ac5' },
  { module: 'Contact', label: 'Contacts', color: 'af7ac5' },
]

// Each entry: [count, amount badge or null]
const entry = (count, amount = null) => ({ count, amount })

// ---- My Dashboard (values taken from the live CRM capture) ----
const myData = {
  open: {
    overdue: { count: 8, amount: '227K', title: 'Amount: $ 227,000.00' },
    today: { count: 3, amount: null, title: '' },
    Project: entry(0),
    Opportunity: { count: 2, amount: '227K', title: 'Expected Amount: $ 227,000.00' },
    Ticket: entry(0),
    Bug: entry(0),
    Activity: entry(8, '0'),
    Message: entry(0),
    Company: entry(1),
    Attendance: entry(3),
    Quotation: entry(0),
    Enquiry: entry(0),
    Call: entry(4),
    Contact: entry(1),
  },
  periodic: {
    Project: entry(0),
    Opportunity: { count: 0, amount: '0', title: 'Expected Amount: $ 0' },
    Ticket: entry(0),
    Bug: entry(0),
    Activity: entry(2, '0'),
    Message: entry(0),
    Company: entry(0),
    Attendance: entry(1),
    Quotation: entry(0),
    Enquiry: entry(0),
    Call: entry(4),
    Contact: entry(0),
  },
  result: {
    quotation: { count: 0, lost: 0, cancelled: 0 },
    ticket: { count: 0, high: 0, medium: 0, low: 0 },
    activity: { completed: 0, amount: '0' },
    bug: { new: 0 },
    opportunity: { count: 0, negotiation: 0, won: 0, onHold: 0, lost: 0 },
  },
}

// ---- My Team Dashboard (aggregated across the team; invented mock numbers) ----
const teamData = {
  open: {
    overdue: { count: 41, amount: '1.4M', title: 'Amount: $ 1,402,000.00' },
    today: { count: 17, amount: null, title: '' },
    Project: entry(6),
    Opportunity: { count: 19, amount: '1.4M', title: 'Expected Amount: $ 1,402,000.00' },
    Ticket: entry(12),
    Bug: entry(5),
    Activity: entry(64, '38K'),
    Message: entry(9),
    Company: entry(22),
    Attendance: entry(14),
    Quotation: entry(7),
    Enquiry: entry(31),
    Call: entry(26),
    Contact: entry(18),
  },
  periodic: {
    Project: entry(2),
    Opportunity: { count: 5, amount: '212K', title: 'Expected Amount: $ 212,000.00' },
    Ticket: entry(4),
    Bug: entry(1),
    Activity: entry(23, '9K'),
    Message: entry(3),
    Company: entry(6),
    Attendance: entry(11),
    Quotation: entry(2),
    Enquiry: entry(8),
    Call: entry(21),
    Contact: entry(5),
  },
  result: {
    quotation: { count: 4, lost: 1, cancelled: 3 },
    ticket: { count: 9, high: 2, medium: 4, low: 3 },
    activity: { completed: 37, amount: '12K' },
    bug: { new: 3 },
    opportunity: { count: 6, negotiation: 2, won: 1, onHold: 2, lost: 1 },
  },
}

export const DASHBOARD_DATASETS = { mine: myData, team: teamData }

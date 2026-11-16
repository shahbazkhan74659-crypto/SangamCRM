import { OPERATOR_NAMES, EMPTY_OPERATORS, BETWEEN_OPERATORS } from '../utils/operators'

// Mock rows for Admin > Approval Managements, matching the live CRM list (17 records).
const d = (day, month, year, h, min) => new Date(year, month - 1, day, h, min)

export const APPROVAL_MODULES = [
  'Company', 'Opportunity', 'Quotation', 'Activity', 'Ticket', 'Message', 'Contract', 'Bug', 'Product Master',
  'Product', 'Leave Application', 'Payment Detail', 'Email', 'Attendance', 'Travel Expense', 'Tour Planning',
  'Price Book', 'Enquiry', 'Call', 'Contact',
]
export const APPROVAL_STATUSES = ['Active', 'Inactive']

export const APPROVAL_ROWS = [
  { id: 'ap-1', name: 'Opportunity amount greater than 10lakh', module: 'Opportunity', status: 'Active', createdAt: d(10, 9, 2026, 11, 3), updatedAt: d(4, 11, 2026, 11, 21), createdBy: 'Sayli Kawathankar', updatedBy: 'Shahbaz Khan' },
  { id: 'ap-2', name: 'Leave application', module: 'Leave Application', status: 'Active', createdAt: d(9, 9, 2025, 16, 12), updatedAt: d(31, 10, 2026, 17, 15), createdBy: 'Automation Test', updatedBy: 'Harshit Joshi' },
  { id: 'ap-3', name: 'Test QA', module: 'Leave Application', status: 'Active', createdAt: d(29, 10, 2026, 14, 44), updatedAt: d(29, 10, 2026, 14, 44), createdBy: 'Siddhi Thakura', updatedBy: 'Siddhi Thakura' },
  { id: 'ap-4', name: 'Lead approval for testing workflow', module: 'Enquiry', status: 'Inactive', createdAt: d(29, 9, 2026, 16, 19), updatedAt: d(26, 10, 2026, 14, 20), createdBy: 'Mayuri Raut- Admin', updatedBy: 'Rehmat Admin' },
  { id: 'ap-5', name: 'Bug', module: 'Bug', status: 'Active', createdAt: d(29, 1, 2026, 15, 16), updatedAt: d(5, 10, 2026, 10, 17), createdBy: 'Rehmat Admin', updatedBy: 'Ritesh R' },
  { id: 'ap-6', name: 'Testing Approval from Setting Admin Config', module: 'Enquiry', status: 'Active', createdAt: d(7, 9, 2026, 10, 19), updatedAt: d(7, 9, 2026, 10, 19), createdBy: 'A K', updatedBy: 'A K' },
  { id: 'ap-7', name: 'Lead testing', module: 'Enquiry', status: 'Inactive', createdAt: d(22, 1, 2026, 12, 50), updatedAt: d(7, 7, 2026, 15, 18), createdBy: 'System Administrator', updatedBy: 'Rehmat Admin' },
  { id: 'ap-8', name: 'Quote approval', module: 'Quotation', status: 'Inactive', createdAt: d(23, 1, 2026, 10, 29), updatedAt: d(4, 7, 2026, 12, 20), createdBy: 'Rehmat Admin', updatedBy: 'Mayuri Raut- Admin' },
  { id: 'ap-9', name: 'Lead status approval test', module: 'Enquiry', status: 'Inactive', createdAt: d(17, 3, 2026, 10, 12), updatedAt: d(10, 6, 2026, 20, 15), createdBy: 'Harshit Joshi', updatedBy: 'A K' },
  { id: 'b8fc9fc8-691f-4033-99e2-bf506065f6b3', name: 'Lead approval', module: 'Enquiry', status: 'Inactive', createdAt: d(17, 4, 2026, 16, 20), updatedAt: d(10, 6, 2026, 20, 15), createdBy: 'Rehmat Admin', updatedBy: 'A K' },
  { id: 'ap-11', name: 'Testp', module: 'Enquiry', status: 'Inactive', createdAt: d(20, 3, 2026, 17, 24), updatedAt: d(10, 6, 2026, 20, 15), createdBy: 'Tabassum Ansari', updatedBy: 'A K' },
  { id: 'ap-12', name: 'Lead automation', module: 'Enquiry', status: 'Inactive', createdAt: d(3, 4, 2026, 18, 58), updatedAt: d(10, 6, 2026, 20, 15), createdBy: 'A K', updatedBy: 'A K' },
  { id: 'ap-13', name: 'Ticket escalation approval', module: 'Ticket', status: 'Inactive', createdAt: d(12, 2, 2026, 11, 40), updatedAt: d(9, 6, 2026, 9, 5), createdBy: 'Rehmat Admin', updatedBy: 'Rehmat Admin' },
  { id: 'ap-14', name: 'Contract renewal approval', module: 'Contract', status: 'Inactive', createdAt: d(5, 2, 2026, 14, 8), updatedAt: d(2, 6, 2026, 13, 30), createdBy: 'Sayli Kawathankar', updatedBy: 'Harshit Joshi' },
  { id: 'ap-15', name: 'Travel expense approval', module: 'Travel Expense', status: 'Inactive', createdAt: d(14, 11, 2025, 10, 2), updatedAt: d(21, 5, 2026, 16, 45), createdBy: 'System Administrator', updatedBy: 'Ritesh R' },
  { id: 'ap-16', name: 'Price book change approval', module: 'Price Book', status: 'Inactive', createdAt: d(30, 10, 2025, 9, 55), updatedAt: d(18, 5, 2026, 11, 10), createdBy: 'Tabassum Ansari', updatedBy: 'Tabassum Ansari' },
  { id: 'ap-17', name: 'Company discount approval', module: 'Company', status: 'Inactive', createdAt: d(2, 10, 2025, 15, 33), updatedAt: d(12, 5, 2026, 10, 48), createdBy: 'Mayuri Raut- Admin', updatedBy: 'A K' },
]

// Detail view data. The "Lead approval" record (id b8fc9fc8-…) is the one captured from the live CRM
// (/admin/approval-managements/b8fc9fc8-691f-4033-99e2-bf506065f6b3); other records reuse the same layout.
const MODULE_LABELS = { Enquiry: 'Enquiries', Company: 'Companies', Opportunity: 'Opportunities', Quotation: 'Quotations', Activity: 'Activities', Ticket: 'Tickets', Message: 'Messages', Contract: 'Contracts', Bug: 'Bugs', Call: 'Calls', Contact: 'Contacts' }

// `updateField` is either '-' (nothing set) or { field, value }. `reportsTo`, `rules` (several rule rows, each with its own
// `repeat`), `repeatApproval` (for the single default rule), `lineItemApproval` and `pendingRequests` are optional
// (default: not set / one rule / off / 0).
export const APPROVAL_DETAILS = {
  // "Opportunity amount greater than 10lakh": values captured from the UAT CRM (Approval Management > Details).
  'ap-1': {
    description: 'Routes every high-value opportunity (expected amount above 10 lakh) for managerial sign-off before it can move to the Negotiation/Review stage. The approver is notified by email, requests are handled sequentially up to level 2 in the reporting chain, and an alternate approver steps in when the primary approver is unavailable. Rejected or cancelled requests return the opportunity to the Quotation Given stage.',
    // Repeat Approval is per rule row: rule 1 repeats, rule 2 (added for the design) does not.
    rules: [
      { field: 'Expected Amount', operator: 'Greater Than', value: '1000000.00', repeat: true },
      { field: 'Probability', operator: 'Greater Or Equal', value: '50', repeat: false },
    ],
    pendingRequests: 3,
    approver: { alertOn: 'Email', template: 'Test', method: 'Everyone', order: 'Sequential', reportsTo: 'Up to level 2', user: 'Shahbaz Khan', alternateUser: 'Sayli Kawathankar' },
    actions: {
      approve: { alertOn: 'Email', template: 'Test', updateField: { field: 'Sales Stage', value: 'Negotiation/Review' } },
      reject: { alertOn: 'Email', template: 'Test', updateField: { field: 'Sales Stage', value: 'Quotation Given' } },
      cancel: { alertOn: 'Email', template: 'Test', updateField: { field: 'Sales Stage', value: 'Quotation Given' } },
    },
  },
  'b8fc9fc8-691f-4033-99e2-bf506065f6b3': {
    description: '',
    approver: { alertOn: '-', template: '-', method: '-', order: '-', user: 'Hardik Patel', alternateUser: 'Ashwini Damre' },
    actions: {
      approve: { alertOn: 'Email', template: 'All in one template for 11', updateField: '-' },
      reject: { alertOn: '-', template: '-', updateField: '-' },
      cancel: { alertOn: '-', template: '-', updateField: '-' },
    },
  },
}

// Approval rule per record: [field, operator, value]. Rows 1-12 are the live CRM's rules (operators seen there:
// Is, Greater Than, Less Than, Is Not Empty). The CRM's operator picker offers 17 in total (Is, Is Not, Is Empty,
// Is Not Empty, Is One Of, Is Not One Of, Contains, Less Than, Less Or Equal, Greater Than, Greater Or Equal,
// Between, Not Between, Begins With, Not Begins With, Ends With, Not Ends With); rows 13-17 are samples using more of them.
const RULES = {
  'ap-1': ['Expected Amount', 'Greater Than', '1000000.00'],
  'ap-2': ['Status', 'Is', 'Request'],
  'ap-3': ['Leave Type', 'Is', 'Work From Home'],
  'ap-4': ['Status', 'Is', 'Assigned'],
  'ap-5': ['Status', 'Is', 'Assigned'],
  'ap-6': ['Lead Source', 'Is', 'Campaign'],
  'ap-7': ['Percentage Field', 'Less Than', '45'],
  'ap-8': ['Quote Stage', 'Is', 'Draft'],
  'ap-9': ['Status', 'Is', 'Recycled'],
  'b8fc9fc8-691f-4033-99e2-bf506065f6b3': ['Status', 'Is', 'Assigned'],
  'ap-11': ['Status', 'Is', 'New'],
  'ap-12': ['Status', 'Is', 'Lost'],
  'ap-13': ['Lost Reason', 'Is Not Empty', ''],
  'ap-14': ['Priority', 'Is One Of', 'High, Critical'],
  'ap-15': ['Claim Amount', 'Greater Or Equal', '5000'],
  'ap-16': ['Price', 'Between', '1000 - 5000'],
  'ap-17': ['Company Type', 'Is Not', 'Partner'],
}

const EMPTY_DETAIL = {
  description: '',
  approver: { alertOn: '-', template: '-', method: '-', order: '-', user: '-', alternateUser: '-' },
  actions: {
    approve: { alertOn: '-', template: '-', updateField: '-' },
    reject: { alertOn: '-', template: '-', updateField: '-' },
    cancel: { alertOn: '-', template: '-', updateField: '-' },
  },
}

export function getApprovalDetail(id) {
  const row = APPROVAL_ROWS.find((r) => r.id === id)
  if (!row) return null
  const [field, operator, value] = RULES[id] || ['Status', 'Is', 'Assigned']
  return {
    id,
    name: row.name,
    module: MODULE_LABELS[row.module] || row.module,
    moduleKey: row.module,
    status: row.status,
    rule: { field, operator, value },
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    createdBy: row.createdBy,
    updatedBy: row.updatedBy,
    repeatApproval: false,
    lineItemApproval: false,
    pendingRequests: 0,
    ...(APPROVAL_DETAILS[id] || EMPTY_DETAIL),
  }
}

// ---- Create / Edit wizard (/admin/approval-managements/create, /:id/edit) ----
// Defined once in utils/operators.js (names + how each is displayed: math = symbol only, others = text).
export const APPROVAL_OPERATORS = OPERATOR_NAMES
export const APPROVAL_NO_VALUE_OPERATORS = EMPTY_OPERATORS
export const APPROVAL_DEFAULT_FIELDS = ['Status', 'Name', 'Assigned To', 'Created By', 'Created Date', 'Priority', 'Description']
export const APPROVAL_MODULE_FIELDS = {
  Opportunity: ['Expected Amount', 'Stage', 'Probability', 'Close Date', 'Status', 'Assigned To'],
  Quotation: ['Quote Stage', 'Grand Total', 'Valid Until', 'Status', 'Assigned To'],
  // Enquiry: the 70 fields the live CRM offers in Add Rules > field dropdown (captured, in the live order).
  Enquiry: ['Ghtest Test Hours', 'Callcampaign', 'Lead Source', 'Lead_Type_List', 'Account Relationship', 'Ticket', 'Total Lead Cost', 'Financial Year Test Max Count', 'Restric Record Max Count', 'Tour Schedule', 'Auto Number Max Count', 'Created Records Hours', 'Resolution Sla Met', 'Last Communicated By', 'State List', 'Custom Select', 'Product', 'Lead Number', 'Lead Cost', 'Untouched Field Days', 'Testing 4', 'Paid Amount', 'Decimal Field', 'Contact Name', 'Event Management Name', 'How Old Is This Hours', 'Number Test', 'Bug', 'How Old Days', 'Decimal Test', 'Product Category', 'Response Sla Met', 'Industry', 'Event Id', 'Sub Source', 'Currency Field', 'Followup Type', 'WA Verification', 'Testing 5', 'City Name', 'Select Test Field', 'Tat In Process', 'Final T Max Count', 'Opportunity Name', 'Test2 Hours Decimal', 'Task Type', 'City List', 'Vendor Test', 'L_Number', 'Salutation', 'Source Of Lead', 'Lost Reason', 'Custom Relate Field', 'Restrict Record Max Count', 'Campaign Name', 'Pricebook', 'Created Date Hour Hours', 'Untouched Since Days', 'Test Untouch Field Days', 'Untoched_ Since Days', 'Issue Progress', 'Hierarchy', 'Percentage Field', 'Number Field', 'Opportunity', 'Status', 'Finacial Test Max Count', 'Assigned To', 'Finance Apr Max Count'],
  'Leave Application': ['Leave Type', 'Status', 'From Date', 'To Date', 'Assigned To'],
  Ticket: ['Priority', 'Status', 'Lost Reason', 'Category', 'Assigned To'],
  Contract: ['Priority', 'Status', 'Contract Value', 'End Date', 'Assigned To'],
  'Travel Expense': ['Claim Amount', 'Status', 'Travel Date', 'Assigned To'],
  'Price Book': ['Price', 'Status', 'Valid From', 'Assigned To'],
  Company: ['Company Type', 'Industry', 'Status', 'Assigned To'],
  Bug: ['Status', 'Severity', 'Priority', 'Assigned To'],
}
export const APPROVAL_USERS = [
  'Hardik Patel', 'Ashwini Damre', 'Shahbaz Khan', 'Rehmat Admin', 'Mayuri Raut- Admin', 'Harshit Joshi', 'Sayli Kawathankar',
  'Siddhi Thakura', 'Tabassum Ansari', 'Ritesh R', 'A K', 'System Administrator',
]
export const APPROVAL_TEMPLATES = ['All in one template for 11', 'Approval Request', 'Approval Granted', 'Approval Rejected', 'Request Cancelled']

const dash = (v) => (v === '-' ? '' : v)

// Wizard form state for a record. Only the "Lead approval" record has captured approver / action details;
// the rest start from empty approver and action sections.
export function getApprovalFormData(id) {
  const row = APPROVAL_ROWS.find((r) => r.id === id)
  if (!row) return null
  const detail = APPROVAL_DETAILS[id] || EMPTY_DETAIL
  const [field, operator, value] = RULES[id] || ['Status', 'Is', 'Assigned']
  const between = BETWEEN_OPERATORS.includes(operator)
  const [v1, v2] = between ? value.split(' - ') : [value, '']
  const alertValue = (v) => (dash(v).toLowerCase() === 'email' ? 'email' : '') // the wizard's select stores 'email'
  const act = (a) => ({
    alertOn: alertValue(a.alertOn),
    template: dash(a.template),
    // an update field is stored as { field, value } on the detail record; the wizard wants one row per field
    updates: a.updateField && typeof a.updateField === 'object' ? [{ field: a.updateField.field, value: a.updateField.value, valueId: '' }] : [{ field: '', value: '', valueId: '' }],
  })
  // approver rows: "Up to level N" becomes a Reports To row (level = N), the named user becomes a User row
  const approvers = []
  const level = /(\d+)/.exec(dash(detail.approver.reportsTo || ''))?.[1]
  if (level) approvers.push({ type: 'reports-to', user: '', userId: '', level })
  if (dash(detail.approver.user)) approvers.push({ type: 'user', user: dash(detail.approver.user), userId: 'us-approver', level: '' })
  if (!approvers.length) approvers.push({ type: 'user', user: '', userId: '', level: '' })
  const wizardModule = APPROVAL_WIZARD_MODULES.find((m) => m.label === row.module)
  return {
    name: row.name,
    module: wizardModule ? wizardModule.value : row.module, // the wizard's select stores the option value (Enquiry -> 'Lead')
    description: detail.description,
    status: row.status,
    rules: detail.rules
      ? detail.rules.map((r) => ({ field: r.field, operator: r.operator, value: r.value, value2: '', valueId: '', values: [], repeat: !!r.repeat }))
      : [{ field, operator, value: v1, value2: v2 || '', valueId: '', values: [], repeat: !!detail.repeatApproval }],
    approver: {
      alertOn: alertValue(detail.approver.alertOn),
      template: dash(detail.approver.template),
      method: dash(detail.approver.method),
      order: dash(detail.approver.order),
      approvers,
      alternateUser: dash(detail.approver.alternateUser),
      alternateUserId: dash(detail.approver.alternateUser) ? 'us-alternate' : '',
    },
    actions: { approve: act(detail.actions.approve), reject: act(detail.actions.reject), cancel: act(detail.actions.cancel) },
  }
}

// Options of the live wizard's "Select Module" dropdown (#module_name), captured from the CRM: value -> label.
export const APPROVAL_WIZARD_MODULES = [
  { value: '', label: 'Select Modules' },
  { value: 'Lead', label: 'Enquiry' },
  { value: 'LeaveApplication', label: 'Leave Application' },
  { value: 'Opportunity', label: 'Opportunity' },
  { value: 'Quotation', label: 'Quotation' },
  { value: 'QuotationLineItem', label: 'Quotation Line Item' },
  { value: 'Ticket', label: 'Ticket' },
]
export const APPROVAL_STATUS_OPTIONS = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
]

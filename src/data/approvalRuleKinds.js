// Step 2 (Add Rules): which kind of value cell + operator list each field gets.
// Operator lists were captured from the live CRM (get-operator-list-for-approval-managements) for a picklist (Lead Source),
// a percentage and a decimal number field, and a relate field (Contact Name). Text fields were not captured: the list below
// for `text` is an assumption until a text field is swept.
const IS = ['Is', 'Is Not', 'Is Empty', 'Is Not Empty']
export const OPERATORS_BY_KIND = {
  picklist: [...IS, 'Is One Of', 'Is Not One Of'],
  number: [...IS, 'Less Than', 'Less Or Equal', 'Greater Than', 'Greater Or Equal', 'Between', 'Not Between'],
  relate: [...IS, 'Is One Of', 'Is Not One Of', 'Contains'],
  text: [...IS, 'Contains', 'Begins With', 'Ends With'], // assumed
}
// The behaviour groups are defined once in utils/operators.js (which also owns how each operator is displayed).
export { EMPTY_OPERATORS, MULTI_OPERATORS, BETWEEN_OPERATORS } from '../utils/operators'

// Enquiry relate fields (label -> related module shown in the "Select <Module>" popup).
export const RELATE_FIELDS = {
  'Contact Name': 'Contact',
  'Opportunity Name': 'Opportunity',
  'Campaign Name': 'Campaign',
  Product: 'Product',
  Ticket: 'Ticket',
  Callcampaign: 'Call Campaign',
  Bug: 'Bug',
  Pricebook: 'Price Book',
  'Event Management Name': 'Event Management',
  'Tour Schedule': 'Tour Planning',
}

// Picklist fields with the options the live value <select> returned.
export const PICKLIST_OPTIONS = {
  'Lead Source': ['Campaign', 'Cold Call', 'Conference', 'Direct Mail', 'Email', 'Employee', 'Existing Customer', 'Justdial', 'News Paper', 'Partner', 'Public Relations', 'Self Generated', 'Trade Show', 'Web Site', 'What App Chatbot', 'IndiaMART', 'Word of mouth', 'Other', 'Mumbai', 'Website', 'Master', 'Synapse IVR', 'Event'],
  'Account Relationship': ['Analyst', 'Competitor', 'Customer', 'Integrator', 'Investor', 'Partner', 'Press', 'Prospect', 'Reseller', 'Other'],
  Status: ['New', 'Assigned', 'In Process', 'Converted', 'Recycled', 'Lost', 'Request', 'Approved', 'Rejected', 'Draft'],
  Priority: ['Low', 'Medium', 'High', 'Critical'],
}

const NUMBER_LABEL = /(Hours?|Days|Count|Cost|Decimal|Number|Amount|Percentage|Currency|Paid|Total|Probability|Price|Value)\b/i

// -> { kind, relateModule?, options?, icon?, step? }
export function getFieldKind(label) {
  if (!label) return { kind: 'text' }
  if (RELATE_FIELDS[label]) return { kind: 'relate', relateModule: RELATE_FIELDS[label] }
  if (PICKLIST_OPTIONS[label]) return { kind: 'picklist', options: PICKLIST_OPTIONS[label] }
  if (/Percentage/i.test(label)) return { kind: 'number', icon: 'fa-percent', step: '0.01' }
  if (NUMBER_LABEL.test(label)) return { kind: 'number', step: 'any' }
  return { kind: 'text' }
}

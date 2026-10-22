// Where each global-header icon is allowed to appear.
// 'everywhere' -> every page; 'dashboard' -> dashboard only;
// a module list -> only while one of those sidebar modules is open.

// Sidebar module names (see SIDEBAR_MODULES in App.jsx) that the live CRM
// offers in the Call Script "Select Module" list, plus the call modules.
const CALL_SCRIPT_MODULES = [
  'Leads',
  'Companies',
  'Contacts',
  'Opportunities',
  'Quotations',
  'Tickets',
  'Activities',
  'Contracts',
  'Products',
  'Vendors',
  'Payment Details',
  'Event Management',
  'Event Members',
  'Tour Planning',
  'Tour Schedules',
  'Group Notices',
  'Celebrations',
  'Call Check List',
  'Call Scripts',
  'Call Campaign',
]

const RULES = {
  notifications: 'everywhere',
  mentions: 'everywhere',
  calendar: 'everywhere',
  callScript: { modules: CALL_SCRIPT_MODULES },
  callCampaign: 'everywhere',
  clock: 'dashboard',
  samparkSetu: 'dashboard',
  duplicateRules: 'dashboard',
  usersAvailability: 'everywhere',
}

export function isHeaderIconVisible(icon, { isDashboard, moduleName }) {
  const rule = RULES[icon]
  if (rule === 'everywhere') return true
  if (rule === 'dashboard') return isDashboard
  return Boolean(moduleName) && rule.modules.includes(moduleName)
}

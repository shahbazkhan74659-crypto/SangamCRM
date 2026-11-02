// Sidebar structure: parent groups and their child modules (with quick-action flyouts).

const CI = ['Create', 'Import']
const C = ['Create']
const CI_MR = ['Create', 'Import', 'Merge Record']
const NONE = []

const child = (name, actions = NONE) => ({ name, actions })

export const SIDEBAR_MODULES = [
  {
    label: 'HR',
    initials: 'HR',
    color: '#6f42c1',
    children: [
      child('Attendance'),
      child('Leave Application', CI),
      child('Holidays', CI),
      child('Travel Expenses', CI),
      child('Payment Details', CI),
      child('User Activities'),
      child('User Attachments', C),
    ],
  },
  {
    label: 'Scheduling',
    initials: 'Sc',
    color: '#17a2b8',
    children: [
      child('Activities', CI),
      child('Recurring Activities'),
      child('Project Tasks', CI),
      child('Tour Planning', C),
      child('Tour Schedules'),
      child('Event Management', C),
      child('Event Members', CI),
      child('Checklists'),
      child('Approval Requests'),
    ],
  },
  {
    label: 'Sales',
    initials: 'Sa',
    color: '#1cc88a',
    children: [
      child('Leads', CI),
      child('Opportunities', CI),
      child('Contacts', CI_MR),
      child('Companies', CI_MR),
      child('Quotations', CI),
      child('Contracts', CI),
      child('Vendors', CI),
    ],
  },
  {
    label: 'Products',
    initials: 'Pr',
    color: '#e67e22',
    children: [child('Products', CI), child('Product Masters', CI)],
  },
  {
    label: 'Support',
    initials: 'Su',
    color: '#e74a3b',
    children: [
      child('Tickets', CI),
      child('Bugs', CI),
      child('RMAs', C),
      child('Project Tasks', CI),
    ],
  },
  {
    label: 'Communication',
    initials: 'Co',
    color: '#4e73df',
    children: [
      child('Messages'),
      child('Emails', ['Compose Email']),
      child('WhatsApps'),
      child('Templates', C),
      child('Campaigns', C),
      child('Call Scripts', C),
      child('Call Check List'),
      child('Call Campaign', C),
      child('Group Notices', C),
      child('Celebrations'),
    ],
  },
  {
    label: 'Analytics',
    initials: 'An',
    color: '#3a5199',
    children: [
      child('Reports', ['Create', 'Power BI Reports']),
      child('Price Books', C),
    ],
  },
  {
    label: 'More',
    initials: 'Mo',
    color: '#858796',
    children: [
      child('Calls', C),
      child('Tags', C),
      child('Rule Engines', CI),
      child('Feature Statistics'),
      child('My Firms / Branches'),
      child('Tally Ledgers'),
      child('Tally Item Masters'),
      child('Feature Lists', CI),
      child('CRM Users'),
      child('Saaransh Configuration'),
    ],
  },
]

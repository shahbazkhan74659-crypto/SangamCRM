// Per-record detail config for the shared DetailPage component.
// Leads gets the real researched layout (see RedesignSangam.md "Lead Detail
// page" + "Detail page deep-dive pass"); every other module reuses one
// generic detail layout, mirroring the same precedent already established
// for ModuleListPage's column sets.

import {
  getModuleConfig,
  seededRandom,
  pick,
  int,
  randomDate,
  OWNERS,
} from './moduleListConfigs'

const STATUS_LABELS = {
  empty: 'Empty',
  call: 'Call',
  demo: 'Demo',
  email: 'Email',
  meeting: 'Meeting',
  task: 'Task',
  dash: '-',
  new: 'New',
  inprogress: 'In Progress',
  review: 'Review',
  closed: 'Closed',
}

function initialsOf(name) {
  return (name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
}

function formatCurrency(value) {
  const n = Number(value) || 0
  return `₹ ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function buildLeadDetail(groupLabel, moduleName, row) {
  const rand = seededRandom(`${groupLabel}/${moduleName}/${row.id}/detail`)

  return {
    isLeads: true,
    breadcrumbLabel: 'Enquiries',
    recordTitle: row.leadName,
    initials: initialsOf(row.leadName),
    checkInEnabled: true,
    summaryFields: [
      { label: 'Lead Name', value: row.leadName },
      { label: 'Status', value: STATUS_LABELS[row.statusKey] || '-' },
      { label: 'My Mobile', value: `+91 ${int(rand, 7000000000, 9999999999)}` },
      { label: 'Account Name', value: '-' },
      { label: 'Email', value: `${row.leadName.toLowerCase().replace(/\s+/g, '.')}@example.com` },
      { label: 'Lost Reason', value: '-' },
    ],
    tabs: [
      {
        key: 'overview',
        label: 'Overview',
        sections: [
          {
            fields: [
              { label: 'Lead Number', value: String(row.leadNumber) },
              { label: 'First Name', value: row.firstName },
              { label: 'Total Lead Cost', value: formatCurrency(row.totalLeadCost) },
              { label: 'Paid Amount', value: formatCurrency(row.paidAmount) },
              { label: 'Testing For Multiselect', value: row.testingMultiselect || '-' },
              { label: 'Comments', value: row.comments },
              { label: 'Updated By', value: row.commentsBy },
            ],
          },
          {
            dividerLabel: 'Custom Field Panel',
            fields: [
              { label: 'Custom Multiselect', value: '-' },
              { label: 'How Old', value: `${int(rand, 0, 9)} Days, ${int(rand, 0, 23)} Hours` },
              { label: 'Vendor Test', value: '-' },
              { label: 'Pricebook', value: '-' },
              { label: 'New Integer Field', value: '-' },
              { label: 'Department', value: '-' },
            ],
          },
        ],
      },
      {
        key: 'address',
        label: 'Address Information',
        sections: [
          {
            fields: [
              { label: 'Address Line 1', value: '-' },
              { label: 'City', value: pick(rand, ['Mumbai', 'Pune', 'Surat', 'Vapi', 'Ahmedabad']) },
              { label: 'State', value: 'Maharashtra' },
              { label: 'Country', value: 'India' },
              { label: 'Pincode', value: String(int(rand, 100000, 999999)) },
            ],
          },
        ],
      },
      {
        key: 'escalation',
        label: 'Escalation Detail',
        sections: [
          {
            fields: [
              { label: 'Escalation Level', value: '-' },
              { label: 'Escalated On', value: '-' },
            ],
          },
        ],
      },
      {
        key: 'lastInteraction',
        label: 'Last Interaction',
        sections: [
          {
            fields: [
              { label: 'Last Interaction Date', value: randomDate(rand, 30) },
              { label: 'Last Interaction Type', value: pick(rand, ['Call', 'Email', 'Meeting']) },
            ],
          },
        ],
      },
    ],
    historyPanel: {
      subTabs: [
        { key: 'activities', label: 'Activities', columns: ['Subject', 'Type', 'Status', 'Date'], rows: [] },
        { key: 'approvals', label: 'Approval Requests', columns: ['Subject', 'Status', 'Date'], rows: [] },
        { key: 'messages', label: 'Messages', columns: ['Subject', 'From', 'Date'], rows: [] },
        { key: 'emails', label: 'Emails', columns: ['Subject', 'To', 'Date'], rows: [] },
        { key: 'checklist', label: 'CheckList', columns: ['Item', 'Status'], rows: [] },
        { key: 'whatsapp', label: 'WhatsApp', columns: ['Message', 'Date'], rows: [] },
      ],
    },
    accordions: [
      { key: 'user-attachments', label: 'User Attachments', count: 0, links: ['Create'] },
      { key: 'product', label: 'Product', count: 0, links: ['Create', 'Select'] },
      { key: 'subpnlopportunity', label: 'Subpnlopportunity Opportunity', count: 0, links: ['Create', 'Select'] },
      { key: 'tat-details', label: 'TAT Details', count: 0, links: [] },
      { key: 'escalation-details', label: 'Escalation Details', count: 0, links: [] },
      { key: 'travel-expense', label: 'Travel Expense', count: 0, links: ['Create', 'Select'] },
      { key: 'event-member', label: 'EventMember', count: 0, links: ['Create', 'Select'] },
      { key: 'quotations', label: 'Quotations', count: 0, links: ['Create', 'Select'] },
    ],
  }
}

function buildGenericDetail(groupLabel, moduleName, row) {
  const rand = seededRandom(`${groupLabel}/${moduleName}/${row.id}/detail`)

  return {
    isLeads: false,
    breadcrumbLabel: moduleName,
    recordTitle: row.name,
    initials: initialsOf(row.name),
    checkInEnabled: true,
    summaryFields: [
      { label: `${moduleName} Name`, value: row.name },
      { label: 'Status', value: row.statusLabel },
      { label: 'Owner', value: row.owner },
      { label: 'Created On', value: row.createdOn },
      { label: 'Amount', value: formatCurrency(row.amount) },
    ],
    tabs: [
      {
        key: 'overview',
        label: 'Overview',
        sections: [
          {
            fields: [
              { label: 'Updated On', value: row.updatedOn },
              { label: 'Comments', value: row.comments },
              { label: 'Comments By', value: row.commentsBy },
              { label: 'Assigned Team', value: pick(rand, OWNERS) },
              { label: 'Priority', value: pick(rand, ['Low', 'Medium', 'High']) },
              { label: 'Source', value: pick(rand, ['Web', 'Referral', 'Phone', 'Email']) },
            ],
          },
        ],
      },
    ],
    historyPanel: {
      subTabs: [
        { key: 'activities', label: 'Activities', columns: ['Subject', 'Type', 'Status', 'Date'], rows: [] },
        { key: 'notes', label: 'Notes', columns: ['Note', 'By', 'Date'], rows: [] },
      ],
    },
    accordions: [
      { key: 'attachments', label: 'Attachments', count: 0, links: ['Create'] },
      { key: 'related-records', label: 'Related Records', count: 0, links: ['Create', 'Select'] },
      { key: 'notes', label: 'Notes', count: 0, links: ['Create'] },
    ],
  }
}

export function getDetailConfig(groupLabel, moduleName, recordId) {
  const listConfig = getModuleConfig(groupLabel, moduleName)
  let row = listConfig.rows.find((r) => r.id === recordId)
  if (!row) {
    // list rows beyond the sample set (…-37) reuse a sample record, picked by the number in the id
    const n = Number(/-(\d+)$/.exec(String(recordId))?.[1])
    if (Number.isNaN(n) || listConfig.rows.length === 0) return null
    row = listConfig.rows[n % listConfig.rows.length]
  }
  return listConfig.isLeads
    ? buildLeadDetail(groupLabel, moduleName, row)
    : buildGenericDetail(groupLabel, moduleName, row)
}

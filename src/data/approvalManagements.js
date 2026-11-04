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
  { id: 'ap-10', name: 'Lead approval', module: 'Enquiry', status: 'Inactive', createdAt: d(17, 4, 2026, 16, 20), updatedAt: d(10, 6, 2026, 20, 15), createdBy: 'Rehmat Admin', updatedBy: 'A K' },
  { id: 'ap-11', name: 'Testp', module: 'Enquiry', status: 'Inactive', createdAt: d(20, 3, 2026, 17, 24), updatedAt: d(10, 6, 2026, 20, 15), createdBy: 'Tabassum Ansari', updatedBy: 'A K' },
  { id: 'ap-12', name: 'Lead automation', module: 'Enquiry', status: 'Inactive', createdAt: d(3, 4, 2026, 18, 58), updatedAt: d(10, 6, 2026, 20, 15), createdBy: 'A K', updatedBy: 'A K' },
  { id: 'ap-13', name: 'Ticket escalation approval', module: 'Ticket', status: 'Inactive', createdAt: d(12, 2, 2026, 11, 40), updatedAt: d(9, 6, 2026, 9, 5), createdBy: 'Rehmat Admin', updatedBy: 'Rehmat Admin' },
  { id: 'ap-14', name: 'Contract renewal approval', module: 'Contract', status: 'Inactive', createdAt: d(5, 2, 2026, 14, 8), updatedAt: d(2, 6, 2026, 13, 30), createdBy: 'Sayli Kawathankar', updatedBy: 'Harshit Joshi' },
  { id: 'ap-15', name: 'Travel expense approval', module: 'Travel Expense', status: 'Inactive', createdAt: d(14, 11, 2025, 10, 2), updatedAt: d(21, 5, 2026, 16, 45), createdBy: 'System Administrator', updatedBy: 'Ritesh R' },
  { id: 'ap-16', name: 'Price book change approval', module: 'Price Book', status: 'Inactive', createdAt: d(30, 10, 2025, 9, 55), updatedAt: d(18, 5, 2026, 11, 10), createdBy: 'Tabassum Ansari', updatedBy: 'Tabassum Ansari' },
  { id: 'ap-17', name: 'Company discount approval', module: 'Company', status: 'Inactive', createdAt: d(2, 10, 2025, 15, 33), updatedAt: d(12, 5, 2026, 10, 48), createdBy: 'Mayuri Raut- Admin', updatedBy: 'A K' },
]

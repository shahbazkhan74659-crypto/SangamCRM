// Mock rows for the "Select <Module>" relate popup (live: #relate-list). Contact columns and the first rows were
// captured from the live CRM (821 records there); everything else here is generated mock data.
const pick = (arr, i) => arr[i % arr.length]
const NAMES = ['Ahmed Shaikh', 'Test1 234567890123', 'Ayyaj Test', 'Workflow Person', 'Test Qa 1', 'Testing Qa', 'Salman Khan 0111', 'Siddhi Thakur Qa',
  'Rohit Sharma', 'Priya Nair', 'Amit Verma', 'Neha Kulkarni', 'Karan Mehta', 'Sneha Joshi', 'Vikram Rao', 'Anita Desai', 'Rahul Gupta', 'Pooja Patil',
  'Sanjay Iyer', 'Meera Menon', 'Arjun Reddy', 'Divya Singh', 'Manish Tiwari', 'Kavita Shah', 'Nitin Bhatt', 'Swati Kapoor', 'Deepak Jain', 'Ritu Malhotra']
const STATES = ['Rajasthan', 'Maharashtra', 'Gujarat', 'Karnataka', 'Delhi', 'Tamil Nadu']
const REL = ['Analyst', 'Competitor', 'Customer', 'Integrator', 'Investor', 'Partner', 'Press', 'Prospect', 'Reseller', 'Other']
const STATUS = ['Active', 'Inactive']

const contactRows = NAMES.map((name, i) => {
  const full = i === 3 // "Workflow Person" is the live row with data
  return { id: `ct-${i + 1}`, Name: name, Designation: full || i > 7 ? pick(['QA', 'Manager', 'Director', 'Engineer'], i) : '', 'Account Name': full ? 'Siddh' : i > 7 ? pick(['Acme Corp', 'Globex', 'Initech', 'Umbrella'], i) : '',
    'Account Relationship': full ? 'Prospect' : i > 7 ? pick(REL, i) : '', Department: full ? 'QA' : i > 7 ? pick(['Sales', 'Support', 'Finance'], i) : '', 'Con State': full ? 'Rajasthan' : i > 7 ? pick(STATES, i) : '',
    'Pincode Con': i > 7 ? String(400001 + i * 37) : '', 'Con City': i > 7 ? pick(['Mumbai', 'Pune', 'Jaipur', 'Delhi'], i) : '' }
})

const generic = (prefix, label) => Array.from({ length: 24 }, (_, i) => ({ id: `${prefix}-${i + 1}`, Name: `${label} ${i + 1}`, Status: pick(STATUS, i), 'Assigned To': pick(['Shahbaz Khan', 'Rehmat Admin', 'Harshit Joshi', 'A K'], i) }))

const genericCols = [{ key: 'Name' }, { key: 'Status', options: STATUS }, { key: 'Assigned To' }]
export const RELATE_MODULES = {
  Contact: {
    columns: [{ key: 'Name' }, { key: 'Designation' }, { key: 'Account Name' }, { key: 'Account Relationship', options: REL }, { key: 'Department' }, { key: 'Con State', options: STATES }, { key: 'Pincode Con' }, { key: 'Con City' }],
    rows: contactRows,
  },
}
for (const m of ['Opportunity', 'Campaign', 'Product', 'Ticket', 'Bug', 'Price Book', 'Event Management', 'Tour Planning', 'Call Campaign', 'Account']) {
  RELATE_MODULES[m] = { columns: genericCols, rows: generic(m.slice(0, 3).toLowerCase(), m) }
}

// "Select User" popup (Alternate User / approver User). Columns are a guess: the live User popup was not opened.
const USERS = [['Shahbaz Khan', 'Administrator'], ['Rehmat Admin', 'Administrator'], ['Hardik Patel', 'Sales'], ['Ashwini Damre', 'Support'], ['Mayuri Raut- Admin', 'Administrator'], ['Harshit Joshi', 'QA'],
  ['Sayli Kawathankar', 'Sales'], ['Siddhi Thakura', 'QA'], ['Tabassum Ansari', 'Support'], ['Ritesh R', 'Sales'], ['A K', 'Sales'], ['System Administrator', 'Administrator']]
RELATE_MODULES.User = {
  columns: [{ key: 'Name' }, { key: 'Email' }, { key: 'Role', options: ['Administrator', 'Sales', 'Support', 'QA'] }, { key: 'Status', options: STATUS }],
  rows: USERS.map(([Name, Role], i) => ({ id: `us-${i + 1}`, Name, Email: Name.toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com', Role, Status: 'Active' })),
}

// Mock celebration records (Birthdays / Work Anniversaries).
// In the real CRM these come from Date fields on modules (/get-today-data etc.).
// Dates are generated relative to today so the demo always has upcoming items.

const addDays = (n) => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + n)
  return d
}

export const CELEBRATIONS = [
  { id: 'c-101', name: 'Aman Verma', kind: 'Birthday', source: 'Contact', date: addDays(2), color: '#8e44ad' },
  { id: 'c-102', name: 'Priya Nair', kind: 'Work Anniversary', source: 'Team', years: 3, date: addDays(1), color: '#009c1a' },
  { id: 'c-103', name: 'Rohit Sharma', kind: 'Birthday', source: 'Customer', date: addDays(0), color: '#e67e22' },
  // Outside the 2-day window, so it never shows in the pop-up.
  { id: 'c-104', name: 'Neha Kapoor', kind: 'Birthday', source: 'Contact', date: addDays(6), color: '#2980b9' },
]

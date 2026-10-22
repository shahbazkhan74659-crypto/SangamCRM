// Content + icons captured verbatim from the live CRM's Admin Panel
// (see ../../../AdminPanel-Analysis.md for the full measurement/DOM analysis).
// Tints match the Stitch "Admin Panel Modern" reference design.

export const ADMIN_PANEL_TINTS = {
  indigo: { bg: '#EEF2FF', border: '#E0E7FF', icon: '#4F46E5' },
  sky: { bg: '#F0F9FF', border: '#E0F2FE', icon: '#0284C7' },
  amber: { bg: '#FFFBEB', border: '#FEF3C7', icon: '#D97706' },
  rose: { bg: '#FFF1F2', border: '#FFE4E6', icon: '#E11D48' },
  emerald: { bg: '#ECFDF5', border: '#D1FAE5', icon: '#059669' },
  purple: { bg: '#FAF5FF', border: '#F3E8FF', icon: '#9333EA' },
  teal: { bg: '#F0FDFA', border: '#CCFBF1', icon: '#0D9488' },
  blue: { bg: '#EFF6FF', border: '#DBEAFE', icon: '#2563EB' },
}

export const ADMIN_PANEL_GROUPS = [
  {
    label: 'Users and Controls',
    icon: 'fa-users',
    tint: 'indigo',
    sections: [
      {
        title: 'User Management',
        bullets: [
          'Manage CRM users: Create, Active, Inactive & Reassign Users',
          'Set role restrictions and team visibility for users',
        ],
      },
      {
        title: 'Role Management',
        bullets: [
          'Set & apply role & restrictions for users',
          'Manage module wise and field wise role & restrictions',
          'View role & restrictions applied for users',
        ],
      },
      {
        title: 'Team Management',
        bullets: [
          'View the team members of a specific team',
          'Create custom teams for region wise or department wise analysis',
        ],
      },
      {
        title: 'Employee Cost',
        bullets: [
          'Set per hour cost of users for effort based cost analysis',
          'Employee cost gets calculated based on time spent by user for activities',
        ],
      },
    ],
  },
  {
    label: 'Channels',
    icon: 'fa-code-branch',
    tint: 'sky',
    sections: [
      {
        title: 'Email',
        bullets: [
          'Set up outgoing email configuration for automated emails',
          'Can be used for workflow alerts, scheduled reports & password reset links',
        ],
      },
      {
        title: 'SMS',
        bullets: [
          'Integrate SMS API with CRM for sending SMS from CRM',
          'Can be used for workflow alerts',
        ],
      },
      {
        title: 'Email Suppression',
        bullets: [
          'Used when you have sendgrid integration for outgoing email from CRM',
          'Get email recipient list who unsubscribed, bounced, dropped or marked your mail id as spam',
        ],
      },
    ],
  },
  {
    label: 'General',
    icon: 'fa-cogs',
    tint: 'amber',
    sections: [
      {
        title: 'General Settings',
        bullets: ['Set the CRM Name and logo for login screen and PDF'],
      },
      {
        title: 'Currency',
        bullets: ['Set default currency format of CRM', 'Add new currency formats'],
      },
      {
        title: 'Date & Time',
        bullets: ['Set date & time format and time zone of CRM'],
      },
      {
        title: 'Business Hours',
        bullets: [
          'You can configure business hours from here for auto-record distribution',
          'This will use in a rule creation',
        ],
      },
    ],
  },
  {
    label: 'Security',
    icon: 'fa-user-shield',
    tint: 'rose',
    sections: [
      {
        title: 'IP Restriction Management',
        bullets: ['Restrict users to access CRM only on allowed IPs'],
      },
      {
        title: 'Password Management',
        bullets: [
          'Define password pattern',
          'Enable Reset Password and Forgot Password',
          'Disable login if no activity by users',
        ],
      },
      {
        title: 'Phone And Email Masking',
        bullets: [
          'Mask phone or email in CRM to avoid sharing this information with selected CRM users',
        ],
      },
      {
        title: 'Single Sign On',
        bullets: [
          'Enhance user productivity and security by implementing a Single Sign-On feature in your CRM',
          'Eliminate the need for multiple login credentials and simplify CRM access with Single Sign-On',
        ],
      },
      {
        title: 'Two Factor Authentication',
        bullets: [
          'To Activate/Deactivate Two Factor Authentication in CRM',
          'You can get User Wise Recovery Code to login',
          'To Reset QR Code For Multiple Users',
        ],
      },
      {
        title: 'Working Hours Restriction',
        bullets: ['You can prevent users from working outside of their designated hours'],
      },
      {
        title: 'Screen Capture Prevention',
        bullets: ['Prevent users from taking screenshots on the mobile CRM app'],
      },
    ],
  },
  {
    label: 'Developer Space',
    icon: 'fa-code',
    tint: 'emerald',
    sections: [
      {
        title: 'Studio',
        bullets: [
          'Rename modules and module field labels',
          'Enable & disable modules for web & mobile CRM',
          'Activate module wise notifications, global search, features and field dependencies',
          'Set create, detail and list view layouts, manage fields on all layouts and set field properties',
        ],
      },
      {
        title: 'Dropdown Editor',
        bullets: ['Modify, add or remove drop down field options', 'Re-arrange values in dropdown list'],
      },
      {
        title: 'Label Editor',
        bullets: ['Change label for any field or layout in CRM'],
      },
    ],
  },
  {
    label: 'Automation',
    icon: 'fa-sitemap',
    tint: 'purple',
    sections: [
      {
        title: 'Workflow',
        bullets: [
          'Set up actions and send alerts when a condition is satisfied',
          'Example - Send email to customer when a lead is created or set close date when ticket is closed',
        ],
      },
      {
        title: 'Scheduler',
        bullets: [
          'Schedulers ensure CRM default jobs are performed on timely basis',
          'Example - Ageing of tickets, leads or opportunities. Send reports scheduled from CRM',
        ],
      },
      {
        title: 'Contract Automation',
        bullets: [
          'On opportunity closure, set automated contracts for renewal',
          'Auto generate feedback tickets for renewal followups',
          'Auto schedule PMS (Maintenance Visits) for renewed contract',
        ],
      },
      {
        title: 'TAT Configuration',
        bullets: [
          'Set Turn Around Time for module in CRM',
          'Turnaround time can be a key performance indicator for evaluating process efficiency',
          'Regular monitoring of TAT metrics enables businesses to identify trends, areas for improvement, and opportunities for enhancing customer interactions',
        ],
      },
      {
        title: 'SLA Configuration',
        bullets: [
          'Set response and resolution SLA for module in CRM',
          'Configure email escalation matrix to send emails to reporting managers or escalation team based on SLA response/resolution set',
        ],
      },
      {
        title: 'Auto Product Creation Configuration',
        bullets: [
          'Auto product will be created as per your configuration in the Quotation and Opportunity modules.',
        ],
      },
    ],
  },
  {
    label: 'Features',
    icon: 'fa-tasks',
    tint: 'teal',
    sections: [
      {
        title: 'OPR Configuration',
        bullets: [
          'Enable modules and amount analysis for OPR dashboard',
          'Set date field for Period and Result dashboard analysis',
          'Open and Result dashboard status mapping',
        ],
      },
      {
        title: 'Scorecard',
        bullets: [
          'Set up scorecard on any dropdown field to analysed through list view',
          'Scorecard will be available only for modules with Scorecard feature enabled',
        ],
      },
      {
        title: 'Auto Number Generate',
        bullets: [
          'Set up custom number formats for modules such as Leads or Tickets to uniquely identify in CRM or share it with clients',
        ],
      },
      {
        title: 'Find Duplicate Setting',
        bullets: ['Enable modules for de-duplication and set up fields to check duplicates on'],
      },
      {
        title: 'OTP Authentication',
        bullets: [
          'Activate One-Time Password (OTP) authentication when the status of certain fields changes.',
          'Note: OTP will be sent via SMS, WhatsApp, or Email. Appropriate gateways must be configured.',
        ],
      },
      {
        title: 'Inbound Email',
        bullets: [
          'Convert incoming emails into Leads or Tickets',
          'Auto distribute these leads or tickets to a group or users based on least busy or round robin algorithms',
        ],
      },
      {
        title: 'Approval Management',
        bullets: [
          'Restrict users to proceed further on any record for specific Condition/Criteria',
          'For example, if an executive wants to give discount & if they need approval from his/her seniors',
          'Note: Make sure to activate the Approval Management feature for the necessary modules in the Studio.',
        ],
      },
      {
        title: 'Auto Distributions',
        bullets: [
          'This feature is used to automate record assignments based on various conditions like currently logged-in users, business hours, round-robin, least-busy, holiday, attendance, etc...',
          'You have to create a rule and select the allocation type in the configuration of Inbound Email, MarketPlace, Website API',
        ],
      },
      {
        title: 'Break Management',
        bullets: ['Manage Agent Breaks and Schedules', 'Set Up Break Limit', 'Configure Break Options'],
      },
      {
        title: 'Livedashboardconfiguration',
        bullets: ['Live agent & call status', 'Queue Management', 'Real-time Call Summary'],
      },
      {
        title: 'Celebration Wishes',
        bullets: [
          'Configure automated birthday and wedding anniversary messages based on date fields within modules.',
          'Ensure timely and personalized messages for team members and clients.',
          'Utilize an additional special option for sending messages on other important occasions.',
        ],
      },
      {
        title: 'Watcher Notification Settings',
        bullets: [
          'Track updates on your watched records in real time and never miss important changes.',
          'Stay updated instantly with record activity like status changes, assignments, and field updates in one place.',
        ],
      },
      {
        title: 'Lock Records',
        bullets: [
          'Customize record locking rules to fit your specific workflows and business requirements',
          'Control who can change records and related records based on user and rules i.e. Restrict/Lock editing permissions',
          'Eg. Keep leads safe after conversion',
        ],
      },
      {
        title: 'Duplicate Entry Prevention',
        bullets: [
          'Prevents creation of duplicate records within the module',
          'Ensures high data quality and consistency across the CRM',
          'Improves operational efficiency and reporting accuracy by eliminating redundant data',
        ],
      },
    ],
  },
  {
    label: 'Plugins',
    icon: 'fa-plug',
    tint: 'emerald',
    sections: [
      {
        title: 'Synapse Connector',
        bullets: [
          'Use if CRM is integrated with Enjay Synapse (Call Solution by Enjay)',
          'Setup synapse connector details to establish connectivity between Synapse server and CRM',
        ],
      },
      {
        title: 'Synapse Call Popup Configuration',
        bullets: [
          'Set up fields for display in CRM call pop-up and prioritize pop-up as per the module sequence shared',
        ],
      },
      {
        title: 'Market Place',
        bullets: [
          'Integrate marketplace with Sangam CRM to capture leads from Justdial, Indiamart, TradeIndia and many more such platforms',
        ],
      },
      {
        title: 'Sangam API Integration',
        bullets: ['Connect your website with Sangam CRM and auto capture your website leads in CRM'],
      },
      {
        title: 'IVR Connector',
        bullets: [
          'Integrate your Call Center/IVR solution with Sangam CRM',
          'Use the API key provided by IVR provider for connection',
        ],
      },
      {
        title: 'Tally Connector (Sugam Tally)',
        bullets: [
          'Connect Sugam Tally Cloud with Sangam CRM to sync Tally Ledgers in CRM as My Firms / Branches',
          'Automatically generate Sales Order from Quotations and sync tally outstanding to CRM for payment follow-ups',
          'Sync the Tally Item Master with the CRM Product Master',
        ],
      },
      {
        title: 'WhatsApp Integrations',
        bullets: ['Link Sangam CRM to your WhatsApp through API integration.'],
      },
      {
        title: 'Calendar Integration',
        bullets: [
          'Integrate calendars like Google Calendar and Microsoft 365 with your CRM to seamlessly sync events, manage schedules and analyze activities in CRM modules.',
        ],
      },
      {
        title: 'Autodesk Integration',
        bullets: ['Connecting Autodesk With CRM'],
      },
      {
        title: 'ETA Configuration',
        bullets: ['Enable Distance API'],
      },
      {
        title: 'Power BI Configuration',
        bullets: [
          'Seamlessly integrate your CRM with Power BI.',
          'Automatically sync data in real-time for up-to-date business insights with effortless integration.',
          'Manage everything in one place - safe, simple, and streamlined.',
        ],
      },
    ],
  },
  {
    label: 'Quotation Setting',
    icon: 'fa-file-pdf',
    tint: 'indigo',
    sections: [
      {
        title: 'Quotation Configuration',
        bullets: [
          'Set up custom format for Quotation numbers',
          'Choose Quotation PDF fields to display',
          'Setup tax & discount applicable on quotes',
        ],
      },
      {
        title: 'Tax',
        bullets: ['Set Tax and Tax Groups for your Products', 'Use this Taxes in Quotations'],
      },
      {
        title: 'Payment Term',
        bullets: ['Set different payment terms as per products and services'],
      },
      {
        title: 'Terms And Condition',
        bullets: ['Set different terms and conditions as per products and services'],
      },
      {
        title: 'Bank Detail',
        bullets: ['Setup default Bank Details for your Quotations'],
      },
      {
        title: 'PDF',
        bullets: [
          'Add headers, footers and page setup for quotations PDF',
          'Setup branch wise PDF settings for different Addresses',
        ],
      },
    ],
  },
  {
    label: 'Mobile App Configuration',
    icon: 'fa-mobile-alt',
    tint: 'blue',
    sections: [
      {
        title: 'Attendance Configuration',
        bullets: [
          'Use when Attendance feature is enabled in CRM',
          'Setup attendance time limits for full day, half day and setup week offs',
        ],
      },
      {
        title: 'Check In and Check out Distance Calculation',
        bullets: [
          'Configure the calculation of the distance between check-in and check-out locations',
          'Know all the instances where the distance exceeds the defined limits.',
        ],
      },
      {
        title: 'Geofencing',
        bullets: [
          "Prevent users from checking in and out if they are located outside the defined radius from the client's registered address on Google.",
        ],
      },
      {
        title: 'Sangam Mobile App Statistics',
        bullets: [
          "Gain insight into your users' Sangam App settings",
          'Know the version of the app installed on their phones',
          'Check Sangam app permissions they have enabled/disabled',
        ],
      },
      {
        title: 'Mobile Layout Configuration',
        bullets: ['Setup field limits for display on Edit, Detail and List view of Sangam mobile application'],
      },
      {
        title: 'Calls Configuration',
        bullets: [
          'Log all incoming and outgoing calls from your mobile device for numbers that are available in CRM',
          'Applicable only if Sangam mobile application is installed',
        ],
      },
    ],
  },
]

// Copied verbatim from the live CRM's /admin/panel (developer11.sangamcrm.com): section headings, icons,
// entry titles, hrefs (origin stripped), descriptions, and the `adminContentKeywords` map the page's own
// client-side search matches against.
export const ADMIN_PANEL_SECTIONS = [
  {
    "title": "Users and Controls",
    "icon": "fas fa-users",
    "items": [
      {
        "id": "user_management",
        "href": "/users",
        "title": "User Management",
        "bullets": [
          "Manage CRM users: Create, Active, Inactive & Reassign Users",
          "Set role restrictions and team visibility for users"
        ]
      },
      {
        "id": "role_management",
        "href": "/admin/roles",
        "title": "Role Management",
        "bullets": [
          "Set & apply role & restrictions for users",
          "Manage module wise and field wise role & restrictions",
          "View role & restrictions applied for users"
        ]
      },
      {
        "id": "team_management",
        "href": "/admin/users/teams",
        "title": "Team Management",
        "bullets": [
          "View the team members of a specific team",
          "Create custom teams for region wise or department wise analysis"
        ]
      },
      {
        "id": "employee_cost",
        "href": "/employee-costs",
        "title": "Employee Cost",
        "bullets": [
          "Set per hour cost of users for effort based cost analysis",
          "Employee cost gets calculated based on time spent by user for activities"
        ]
      }
    ]
  },
  {
    "title": "Channels",
    "icon": "fas fa-code-branch",
    "items": [
      {
        "id": "email",
        "href": "/admin/email-settings",
        "title": "Email",
        "bullets": [
          "Set up outgoing email configuration for automated emails",
          "Can be used for workflow alerts, scheduled reports & password reset links"
        ]
      },
      {
        "id": "sms",
        "href": "/admin/sms-settings",
        "title": "SMS",
        "bullets": [
          "Integrate SMS API with CRM for sending SMS from CRM",
          "Can be used for workflow alerts"
        ]
      },
      {
        "id": "email_suppression",
        "href": "/email-suppressions/create",
        "title": "Email Suppression",
        "bullets": [
          "Used when you have sendgrid integration for outgoing email from CRM",
          "Get email recipient list who unsubscribed, bounced, dropped or marked your mail id as spam"
        ]
      }
    ]
  },
  {
    "title": "General",
    "icon": "fas fa-cogs",
    "items": [
      {
        "id": "general_settings",
        "href": "/admin/system-setting",
        "title": "General Settings",
        "bullets": [
          "Set the CRM Name and logo for login screen and PDF"
        ]
      },
      {
        "id": "currency",
        "href": "/admin/currency-setting",
        "title": "Currency",
        "bullets": [
          "Set default currency format of CRM",
          "Add new currency formats"
        ]
      },
      {
        "id": "date_time",
        "href": "/admin/datetime-setting",
        "title": "Date & Time",
        "bullets": [
          "Set date & time format and time zone of CRM"
        ]
      },
      {
        "id": "business_hours",
        "href": "/admin/business-hours",
        "title": "Business Hours",
        "bullets": [
          "You can configure business hours from here for auto-record distribution",
          "This will use in a rule creation"
        ]
      }
    ]
  },
  {
    "title": "Security",
    "icon": "fas fa-user-shield",
    "items": [
      {
        "id": "ip_restriction_management",
        "href": "/i-p-restrictions",
        "title": "IP Restriction Management",
        "bullets": [
          "Restrict users to access CRM only on allowed IPs"
        ]
      },
      {
        "id": "password_management",
        "href": "/admin/password-management",
        "title": "Password Management",
        "bullets": [
          "Define password pattern",
          "Enable Reset Password and Forgot Password",
          "Disable login if no activity by users"
        ]
      },
      {
        "id": "masking",
        "href": "/masking-create",
        "title": "Phone And  Email Masking",
        "bullets": [
          "Mask phone or email in CRM to avoid sharing this information with selected CRM users"
        ]
      },
      {
        "id": "sso",
        "href": "/sso-create",
        "title": "Single Sign On",
        "bullets": [
          "Enhance user productivity and security by implementing a Single Sign-On feature in your CRM",
          "Eliminate the need for multiple login credentials and simplify CRM access with Single Sign-On"
        ]
      },
      {
        "id": "two_factor_authentication",
        "href": "/admin/two-factor-authentication-configuration",
        "title": "Two Factor Authentication",
        "bullets": [
          "To Activate/Deactivate Two Factor Authentication in CRM",
          "You can get User Wise Recovery Code to login",
          "To Reset QR Code For Multiple Users"
        ]
      },
      {
        "id": "working_hours_restriction",
        "href": "/admin/crm-security-configurations",
        "title": "Working Hours Restriction",
        "bullets": [
          "You can prevent users from working outside of their designated hours"
        ]
      },
      {
        "id": "screen_capture_prevention",
        "href": "/admin/screen-prevention",
        "title": "Screen Capture Prevention",
        "bullets": [
          "Prevent users from taking screenshots on the mobile CRM app"
        ]
      }
    ]
  },
  {
    "title": "Developer Space",
    "icon": "fas fa-code",
    "items": [
      {
        "id": "studio",
        "href": "/admin/studio/modulelist",
        "title": "Studio",
        "bullets": [
          "Rename modules and module field labels",
          "Enable & disable modules for web & mobile CRM",
          "Activate module wise notifications, global search, features and field dependencies",
          "Set create, detail and list view layouts, manage fields on all layouts and set field properties"
        ]
      },
      {
        "id": "dropdown_editor",
        "href": "/admin/studio/dropdown-list",
        "title": "Dropdown Editor",
        "bullets": [
          "Modify, add or remove drop down field options",
          "Re-arrange values in dropdown list"
        ]
      },
      {
        "id": "label_editor",
        "href": "/admin/studio/labels?module_name=Dashboard",
        "title": "Label Editor",
        "bullets": [
          "Change label for any field or layout in CRM"
        ]
      }
    ]
  },
  {
    "title": "Automation",
    "icon": "fas fa-sitemap",
    "items": [
      {
        "id": "workflow",
        "href": "/admin/automation/workflows",
        "title": "Workflow",
        "bullets": [
          "Set up actions and send alerts when a condition is satisfied",
          "Example - Send email to customer when a lead is created or set close date when ticket is closed"
        ]
      },
      {
        "id": "scheduler",
        "href": "/admin/automation/schedulers",
        "title": "Scheduler",
        "bullets": [
          "Schedulers ensure CRM default jobs are performed on timely basis",
          "Example - Ageing of tickets, leads or opportunities. Send reports scheduled from CRM"
        ]
      },
      {
        "id": "contract_automation",
        "href": "/contract-automation",
        "title": "Contract Automation",
        "bullets": [
          "On opportunity closure, set automated contracts for renewal",
          "Auto generate feedback tickets for renewal followups",
          "Auto schedule PMS (Maintenance Visits) for renewed contract"
        ]
      },
      {
        "id": "tat",
        "href": "/admin/automation/tats",
        "title": "TAT Configuration",
        "bullets": [
          "Set Turn Around Time for module in CRM",
          "Turnaround time can be a key performance indicator for evaluating process efficiency",
          "Regular monitoring of TAT metrics enables businesses to identify trends, areas for improvement, and opportunities for enhancing customer interactions"
        ]
      },
      {
        "id": "sla",
        "href": "/admin/automation/slas",
        "title": "SLA Configuration",
        "bullets": [
          "Set response and resolution SLA for module in CRM",
          "Configure email escalation matrix to send emails to reporting managers or escalation team based on SLA response/resolution set"
        ]
      },
      {
        "id": "auto_product_configrations",
        "href": "/admin/auto-product-configurations",
        "title": "Auto Product Creation Configuration",
        "bullets": [
          "Auto product will be created as per your configuration in the Quotation and Opportunity modules."
        ]
      }
    ]
  },
  {
    "title": "Features",
    "icon": "fas fa-tasks",
    "items": [
      {
        "id": "opr_configuration",
        "href": "/admin/dashboard/setting",
        "title": "OPR Configuration",
        "bullets": [
          "Enable modules and amount analysis for OPR dashboard",
          "Set date field for Period and Result dashboard analysis",
          "Open and Result dashboard status mapping"
        ]
      },
      {
        "id": "scorecard",
        "href": "/admin/scorecard-settings",
        "title": "Scorecard",
        "bullets": [
          "Set up scorecard on any dropdown field to analysed through list view",
          "Scorecard will be available only for modules with Scorecard feature enabled"
        ]
      },
      {
        "id": "auto_number_generate",
        "href": "/admin/auto-numbers",
        "title": "Auto Number\n                            Generate",
        "bullets": [
          "Set up custom number formats for modules such as Leads or Tickets to uniquely identify in CRM or share it with clients"
        ]
      },
      {
        "id": "find_duplicate_setting",
        "href": "/admin/find-duplicate",
        "title": "Find Duplicate Setting",
        "bullets": [
          "Enable modules for de-duplication and set up fields to check duplicates on"
        ]
      },
      {
        "id": "otp_authentication",
        "href": "/admin/otp-authentication",
        "title": "OTP Authentication",
        "bullets": [
          "Activate One-Time Password (OTP) authentication when the status of certain fields changes.",
          "Note: OTP will be sent via SMS, WhatsApp, or Email. Appropriate gateways must be configured."
        ]
      },
      {
        "id": "inbound_email",
        "href": "/admin/inbound-emails",
        "title": "Inbound Email",
        "bullets": [
          "Convert incoming emails into Leads or Tickets",
          "Auto distribute these leads or tickets to a group or users based on least busy or round robin algorithms"
        ]
      },
      {
        "id": "approval_management",
        "href": "/admin/approval-managements",
        "title": "Approval Management",
        "bullets": [
          "Restrict users to proceed further on any record for specific Condition/Criteria",
          "For example, if an executive wants to give discount  &  if they need approval from his/her seniors",
          "Note: Make sure to activate the Approval Management feature for the necessary modules in the Studio."
        ]
      },
      {
        "id": "auto_distribution",
        "href": "/auto-distributions",
        "title": "Auto Distributions",
        "bullets": [
          "This feature is used to automate record assignments based on various conditions like currently logged-in users, business hours, round-robin, least-busy, holiday, attendance, etc...",
          "You have to create a rule and select the allocation type in the configuration of Inbound Email, MarketPlace, Website API"
        ]
      },
      {
        "id": "break_management",
        "href": "/admin/break-managements/create",
        "title": "Break Management",
        "bullets": [
          "Manage Agent Breaks and Schedules",
          "Set Up Break Limit",
          "Configure Break Options"
        ]
      },
      {
        "id": "live_dashboard_configuration",
        "href": "/admin/live-dashboard-configurations/create",
        "title": "Livedashboardconfiguration",
        "bullets": [
          "Live agent & call status",
          "Queue Management",
          "Real-time Call Summary"
        ]
      },
      {
        "id": "celebration",
        "href": "/admin/celebration-configurations",
        "title": "Celebration Wishes",
        "bullets": [
          "Configure automated birthday and wedding anniversary messages based on date fields within modules.",
          "Ensure timely and personalized messages for team members and clients.",
          "Utilize an additional special option for sending messages on other important occasions."
        ]
      },
      {
        "id": "watcher",
        "href": "/watcher-configurations",
        "title": "Watcher Notification Settings",
        "bullets": [
          "Track updates on your watched records in real time and never miss important changes.",
          "Stay updated instantly with record activity like status changes, assignments, and field updates in one place."
        ]
      },
      {
        "id": "lock_records",
        "href": "/admin/restrict-records",
        "title": "Lock Records",
        "bullets": [
          "Customize record locking rules to fit your specific workflows and business requirements",
          "Control who can change records and related records based on user and rules i.e. Restrict/Lock editing permissions",
          "Eg. Keep leads safe after conversion"
        ]
      }
    ]
  },
  {
    "title": "Plugins",
    "icon": "fas fa-plug",
    "items": [
      {
        "id": "synapse_connector",
        "href": "/admin/plugins/asteriskconnector/asterisk-connector/create",
        "title": "Synapse Connector",
        "bullets": [
          "Use if CRM is integrated with Enjay Synapse (Call Solution by Enjay)",
          "Setup synapse connector details to establish connectivity between Synapse server and CRM"
        ]
      },
      {
        "id": "synapse_call_popup_configuration",
        "href": "/admin/plugins/synapse-configurations",
        "title": "Synapse Call Popup Configuration",
        "bullets": [
          "Set up fields for display in CRM call pop-up and prioritize pop-up as per the module sequence shared"
        ]
      },
      {
        "id": "market_place",
        "href": "/admin/plugins/integrations",
        "title": "Market Place",
        "bullets": [
          "Integrate marketplace with Sangam CRM to capture leads from Justdial, Indiamart, TradeIndia and many more such platforms"
        ]
      },
      {
        "id": "sangam_api_integration",
        "href": "/admin/plugins/wpconnector",
        "title": "Sangam API Integration",
        "bullets": [
          "Connect your website with Sangam CRM and auto capture your website leads in CRM"
        ]
      },
      {
        "id": "ivr_connector",
        "href": "/admin/plugins/ivr-call-logs",
        "title": "IVR Connector",
        "bullets": [
          "Integrate your Call Center/IVR solution with Sangam CRM",
          "Use the API key provided by IVR provider for connection"
        ]
      },
      {
        "id": "tally_connector",
        "href": "/admin/addon/tally-configurations",
        "title": "Tally Connector (Sugam Tally)",
        "bullets": [
          "Connect Sugam Tally Cloud with Sangam CRM to sync Tally Ledgers in CRM as My Firms / Branches",
          "Automatically generate Sales Order from Quotations and sync tally outstanding to CRM for payment follow-ups",
          "Sync the Tally Item Master with the CRM Product Master"
        ]
      },
      {
        "id": "whatsapp_integration",
        "href": "/admin/addon/whatsapp-integration",
        "title": "WhatsApp Integrations",
        "bullets": [
          "Link Sangam CRM to your WhatsApp through API integration."
        ]
      },
      {
        "id": "calendar_integration",
        "href": "/admin/calendar-integration",
        "title": "Calendar Integration",
        "bullets": [
          "Integrate calendars like Google Calendar and Microsoft 365 with your CRM to seamlessly sync events, manage schedules and analyze activities in CRM modules."
        ]
      },
      {
        "id": "autodesk_integration",
        "href": "/admin/autodesk-integration",
        "title": "Autodesk Integration",
        "bullets": [
          "Connecting Autodesk With CRM"
        ]
      },
      {
        "id": "eta_configuration",
        "href": "/admin/eta-configurations/create",
        "title": "ETA Configuration",
        "bullets": [
          "Enable Distance API"
        ]
      },
      {
        "id": "pbi",
        "href": "/pbi/create",
        "title": "Power BI Configuration",
        "bullets": [
          "Seamlessly integrate your CRM with Power BI.",
          "Automatically sync data in real-time for up-to-date business insights with effortless integration.",
          "Manage everything in one place - safe, simple, and streamlined."
        ]
      }
    ]
  },
  {
    "title": "Quotation Setting",
    "icon": "fas fa-file-pdf",
    "items": [
      {
        "id": "quotation_configuration",
        "href": "/admin/sales/quotation/configuration-panel",
        "title": "Quotation Configuration",
        "bullets": [
          "Set up custom format for Quotation numbers",
          "Choose Quotation PDF fields to display",
          "Setup tax & discount applicable on quotes"
        ]
      },
      {
        "id": "tax",
        "href": "/taxes",
        "title": "Tax",
        "bullets": [
          "Set Tax and Tax Groups for your Products",
          "Use this Taxes in Quotations"
        ]
      },
      {
        "id": "payment_terms",
        "href": "/payment-terms",
        "title": "Payment Term",
        "bullets": [
          "Set different payment terms as per products and services"
        ]
      },
      {
        "id": "terms_and_conditions",
        "href": "/general-terms",
        "title": "Terms And Condition",
        "bullets": [
          "Set different terms and conditions as per products and services"
        ]
      },
      {
        "id": "bank_details",
        "href": "/bank-details",
        "title": "Bank Detail",
        "bullets": [
          "Setup default Bank Details for your Quotations"
        ]
      },
      {
        "id": "pdf",
        "href": "/admin/pdf-settings",
        "title": "PDF",
        "bullets": [
          "Add headers, footers and page setup for quotations PDF",
          "Setup branch wise PDF settings for different Addresses"
        ]
      }
    ]
  },
  {
    "title": "Mobile App Configuration",
    "icon": "fas fa-mobile-alt",
    "items": [
      {
        "id": "attendance_configuration",
        "href": "/admin/attendance-configurations",
        "title": "Attendance Configuration",
        "bullets": [
          "Use when Attendance feature is enabled in CRM",
          "Setup attendance time limits for full day, half day and setup week offs"
        ]
      },
      {
        "id": "distance_calculation",
        "href": "/admin/distance-calculation/create",
        "title": "Check In and Check out Distance Calculation",
        "bullets": [
          "Configure the calculation of the distance between check-in and check-out locations",
          "Know all the instances where the distance exceeds the defined limits."
        ]
      },
      {
        "id": "geofencing",
        "href": "/admin/geo-fence-radii/create",
        "title": "Geofencing",
        "bullets": [
          "Prevent users from checking in and out if they are located outside the defined radius from the client's registered address on Google."
        ]
      },
      {
        "id": "app_statistics",
        "href": "/mobile-app-statistics",
        "title": "Sangam Mobile App Statistics",
        "bullets": [
          "Gain insight into your users' Sangam App settings",
          "Know the version of the app installed on their phones",
          "Check Sangam app permissions they have enabled/disabled"
        ]
      },
      {
        "id": "layout_configuration",
        "href": "/admin/fields-setting",
        "title": "Mobile Layout Configuration",
        "bullets": [
          "Setup field limits for display on Edit, Detail and List view of Sangam mobile application"
        ]
      },
      {
        "id": "call_sms_configuration",
        "href": "/calls-sms-configuration",
        "title": "Calls Configuration",
        "bullets": [
          "Log all incoming and outgoing calls from your mobile device for numbers that are available in CRM",
          "Applicable only if Sangam mobile application is installed"
        ]
      }
    ]
  }
]

export const ADMIN_CONTENT_KEYWORDS = {
  "user_management": [
    "USERS AND CONTROLS",
    "User Management",
    "User creation",
    "User editing",
    "User import",
    "User export",
    "User batch management",
    "User data management",
    "User data import/export",
    "User account setup",
    "User account modification",
    "User data transfer",
    "User information update",
    "User account import/export",
    "User registration",
    "User profile update",
    "User bulk upload/download",
    "User data import/export",
    "User account setup and modification",
    "User information management",
    "User account synchronization",
    "User data import/update",
    "User creation and maintenance",
    "User account creation and management",
    "User profile editing",
    "User data import/export functionality.",
    "Role assignment",
    "Module restrictions",
    "Field restrictions",
    "Access control",
    "User permissions",
    "Record visibility",
    "Default team",
    "Team assignment",
    "Record level security",
    "User access rights",
    "Record sharing",
    "Team management",
    "Record access management",
    "Field level security",
    "Module level security",
    "Permission management",
    "Data access control",
    "Team-based access control",
    "Record level visibility",
    "Default team assignment.",
    "New User",
    "create user",
    "user create"
  ],
  "role_management": [
    "Role Management",
    "USERS AND CONTROLS",
    "Role definition",
    "Role editing",
    "Role management",
    "Module restrictions",
    "Field restrictions",
    "Role-based access control",
    "Action control",
    "User role assignment",
    "Role-based security",
    "Role customization",
    "Role-based permissions",
    "Role-based field restrictions",
    "Role-based module restrictions",
    "Action control for roles",
    "Role definition and management",
    "Role-based data access",
    "Role-based action management",
    "Role-based access rights",
    "Role-based record access",
    "Role-based security policies."
  ],
  "team_management": [
    "Team Management",
    "Team creation",
    "USERS AND CONTROLS",
    "Team management",
    "Team assignment",
    "User-team combination",
    "Team-based user management",
    "Record level restrictions",
    "Team-based security",
    "Team-based access control",
    "Record sharing",
    "Team-based data management",
    "Team-user association",
    "Team-based permission management",
    "Team-based record visibility",
    "Team-based data access",
    "Team-based data security",
    "Team-based action control",
    "Team-based record access management",
    "User-team relationship management",
    "Team-based data privacy",
    "Team-based record sharing management."
  ],
  "employee_cost": [
    "Employee Cost",
    "USERS AND CONTROLS",
    "Employee cost calculation",
    "Employee Hourly cost",
    "User-based cost calculation",
    "Activity cost calculation",
    "Employee hourly rate",
    "User cost management",
    "Activity-based cost management",
    "User-based hourly cost",
    "Employee cost management",
    "Hourly cost tracking",
    "User-based activity cost",
    "User time tracking",
    "Activity-based billing",
    "User cost allocation",
    "User expense management",
    "User cost analysis",
    "Employee expense tracking",
    "User productivity cost",
    "Activity cost analysis",
    "User cost reporting."
  ],
  "ip_restriction_management": [
    "IPRestrictionManagement",
    "IP Restriction Management",
    "SECURITY",
    "IP restriction",
    "CRM access control",
    "IP-based access control",
    "Whitelist IP management",
    "User IP restriction",
    "IP-based security",
    "IP-based user access control",
    "IP-based login management",
    "IP access management",
    "IP-based user authentication",
    "User IP-based access management",
    "IP-based user restriction",
    "IP-based login access control",
    "IP whitelist management",
    "User IP-based login control",
    "IP access security",
    "IP-based access policy",
    "IP-based user login management",
    "IP-based access rights",
    "User IP-based authentication."
  ],
  "google_sign_in": [
    "Enable Singing With Google",
    "Google Sign In",
    "SECURITY"
  ],
  "password_management": [
    "Password Management",
    "SECURITY",
    "Password policy",
    "Password Management",
    "User Password Management",
    "Password criteria",
    "User password security",
    "Password complexity",
    "Forgot Password Management",
    "User account management",
    "User deactivation",
    "Deactivation criteria",
    "User account security",
    "User password requirements",
    "Password reset management",
    "User account inactivation",
    "Inactivation criteria",
    "User password reset policy",
    "User password policy enforcement",
    "Forgotten password options",
    "User password reset options."
  ],
  "email": [
    "Email",
    "CHANNELS",
    "Email setup",
    "SMTP configuration",
    "SendGrid integration",
    "Workflow alerts",
    "Email configuration for Scheduled reports",
    "Email configuration for automation",
    "SMTP email setup",
    "SendGrid email configuration",
    "Alert email configuration",
    "SMTP integration",
    "SendGrid setup",
    "Email notifications",
    "SMTP email",
    "SendGrid email",
    "Workflow email management",
    "Email delivery management.",
    "Gmail",
    "Microsoft 365",
    "SMTP Relay"
  ],
  "sms": [
    "SMS",
    "CHANNELS",
    "SMS setup in CRM",
    "Send SMS notifications",
    "SMS campaigns",
    "SMS configuration",
    "SMS Configuration in CRM",
    "SMS alerts,",
    "SMS campaigns and notifications",
    "SMS settings configuration."
  ],
  "masking": [
    "Phone And Email Masking",
    "Activate Masking",
    "SECURITY",
    "Activate masking on Phones",
    "Activate masking on Emails",
    "Email Privacy",
    "Phone Privacy",
    "Email Masking",
    "Phone Masking",
    "Email Protection",
    "Email Obfuscation",
    "Email Address Hiding,",
    "Email Encryption",
    "Email Identity Masking",
    "Email Security Measures",
    "Phone number Protection",
    "Phone number Hiding,",
    "Phone number Encryption",
    "Phone number Masking",
    "Phone number security measures",
    "Email Security Measures"
  ],
  "email_suppression": [
    "Email Suppression",
    "CHANNELS",
    "Email Suppression",
    "Email Blacklisting",
    "Email Unsubscribe",
    "Email Opt-Out",
    "Bounced Email Management",
    "Email Exclusion List",
    "Email Inactivity Pruning",
    "Email Deregistration",
    "Email Remove Requests",
    "Invalid Email Suppression",
    "Non-Deliverable Email Handling",
    "Spammed Email list",
    "Email Suppression list",
    "Email Address Validation",
    "Invalid Emails",
    "Dead Email Purging",
    "Bounce email list"
  ],
  "general_settings": [
    "General Settings",
    "GENERAL",
    "System Configuration",
    "Global Settings",
    "General Options",
    "Default Settings",
    "Main Settings",
    "Master Configuration",
    "System Parameters",
    "System Properties",
    "Global Preferences",
    "Platform Setup",
    "Base Configuration",
    "System-Wide Settings",
    "System Defaults",
    "General Configuration",
    "System-Level Options",
    "Configuration",
    "CRM settings",
    "CRM customization",
    "CRM branding",
    "Change CRM name",
    "Upload logo",
    "Company branding",
    "Company name change",
    "Logo change",
    "Customize CRM",
    "Personalize CRM",
    "CRM identity",
    "Branding options",
    "Company identification",
    "Company image",
    "Update logo",
    "Change CRM appearance",
    "Update CRM details",
    "CRM details customization",
    "Personalize company image",
    "Update company identity",
    "Customize company details",
    "CRM visual identity",
    "CRM logo customization",
    "Update company logo",
    "Company visual identity",
    "Update company branding",
    "Customize CRM logo",
    "Change CRM visual identity",
    "CRM visual appearance",
    "Update CRM visual appearance",
    "Customize CRM appearance",
    "Personalize CRM visual identity",
    "Update CRM identity",
    "Customize company visual identity",
    "CRM identity customization",
    "Change company visual identity",
    "Personalize company branding",
    "Update company visual appearance",
    "Company visual appearance customization",
    "CRM image customization",
    "Change company image",
    "Update CRM branding"
  ],
  "currency": [
    "Currency",
    "GENERAL",
    "currency settings",
    "US Dollar",
    "Euro",
    "British Pound",
    "Japanese Yen",
    "Swiss Franc",
    "Canadian Dollar",
    "Australian Dollar",
    "New Zealand Dollar",
    "Hong Kong Dollar",
    "Chinese Yuan Renminbi",
    "Indian Rupee",
    "South Korean Won",
    "Mexican Peso",
    "Brazilian Real",
    "Singapore Dollar",
    "Thai Baht",
    "Malaysian Ringgit",
    "Indonesian Rupiah",
    "Philippine Peso",
    "South African Rand"
  ],
  "date_time": [
    "Date & Time",
    "GENERAL",
    "Date And Time",
    "Date settings",
    "Configure Date & Time format",
    "Set Date & Time format",
    "Configure Time zones",
    "Configure Time Zones"
  ],
  "studio": [
    "Studio",
    "CRM Customization Studio",
    "CRM Configuration Studio",
    "CRM Development Studio",
    "DEVELOPER SPACE",
    "CRM Customization Environment",
    "CRM Development Environment",
    "CRM Enhancement Studio",
    "CRM Customization Workbench",
    "CRM Personalization Studio",
    "CRM Modification Studio",
    "CRM Adaptation Studio",
    "Enable Modules",
    "Disable Modules",
    "Enable Module Relations",
    "Enable Module Relationships",
    "Disable Module Relations",
    "Disable Module Relationships",
    "Customize CRM fields",
    "Edit CRM Fields",
    "Add CRM Fields",
    "Delete CRM Fields",
    "Remove CRM fields",
    "Renaming CRM Fields ",
    "CRM Layout settings",
    "Activate Features",
    "Deactivate Features",
    "Activate Modules",
    "Deactivate Modules",
    "Edit Field Layouts",
    "Edit View",
    "Create view",
    "List View",
    "create field",
    "edit field",
    "Detail View",
    "Mobile layout view",
    "Check (In/Out) ",
    "Website Visibility ",
    "Recent View ",
    "Scorecard ",
    "Report ",
    "Synapse Call Popup ",
    "Untouched Since ",
    "Check Duplicate ",
    "Geofencing ",
    "Recurring Activity ",
    "Approval Management",
    "OTP Authentication",
    "Studio",
    "Modules",
    "Module Name",
    "Module Sequence",
    "Enable",
    "Disable",
    "Relationships",
    "Dependency",
    "Formula",
    "Field",
    "Edit Fields",
    "Create Fields",
    "Sequence of Fields",
    "Approval Process",
    "Recurring Activity",
    "Field Properties",
    "Required Fields",
    "Scorecard Feature",
    "Customization",
    "Configuration",
    "Module Management",
    "Feature Management",
    "Dependency Management",
    "Field Management",
    "Approval Management",
    "Activity Management",
    "Properties Management",
    "Scorecard Management",
    "User Customization",
    "Customizable Features",
    "Dynamic Configuration",
    "Dynamic Management",
    "Customizable Workflow",
    "Flexible Design",
    "Customizable Fields",
    "Dynamic Fields",
    "Dynamic Approval Process",
    "Customizable Activity Management",
    "Dynamic Properties Management",
    "Dynamic Scorecard Management",
    "User Friendly Design",
    "User Friendly Management",
    "User Friendly Customization",
    "User Friendly Configuration",
    "User Friendly Approval Process",
    "User Friendly Activity Management",
    "User Friendly Properties Management",
    "User Friendly Scorecard Management",
    "User-centric Management",
    "User-centric Customization",
    "Modules",
    "Module Management",
    "Module Sequencing",
    "Module Enable/Disable",
    "Relationship Management",
    "Feature Enable/Disable",
    "Dependency Management",
    "Formula Creation",
    "Field Management",
    "Field Sequencing",
    "Field Editing",
    "Field Creation",
    "Approval Process",
    "Recurring Activities",
    "Field Properties",
    "Required Fields",
    "Scorecard Feature",
    "Customization",
    "Configuration",
    "Data Management",
    "Data Modeling",
    "Business Logic",
    "Business Rules",
    "Process Automation",
    "Workflow",
    "Approvals",
    "Field Validation",
    "User Management",
    "Access Control",
    "Permissions",
    "User Roles",
    "User Groups",
    "User Profiles",
    "System Administration",
    "System Configuration",
    "System Management",
    "User Interface",
    "UI Customization",
    "UI Design",
    "UI Development",
    "Reporting",
    "Data Analytics",
    "Data Visualization",
    "Metrics",
    "KPIs",
    "Dashboards",
    "Charts",
    "Graphs",
    "Data Insights",
    "Performance Optimization",
    "Quotation",
    "Product Master",
    "Product",
    "Line Item",
    "Sla",
    "Tat Details",
    "Escalation Details",
    "Tat"
  ],
  "dropdown_editor": [
    "Dropdown Editor",
    "Dropdown List Editor",
    "Drop-Down List Customization",
    "Dropdown Menu Editor",
    "List Editor",
    "DEVELOPER SPACE",
    "Dropdown Menu Customizer",
    "Dropdown list Customizer",
    "Dropdown List Configuration",
    "Dropdown Menu Management",
    "Dropdown Option Editor",
    "Dropdown Select Editor"
  ],
  "opr_configuration": [
    "OPR Configuration",
    "FEATURES",
    "OPR Configuration",
    "Enable/Disable Modules for OPR Dashboard",
    "Determine Date criteria for periodic Dashboard",
    "Set Date Criteria criteria for periodic dashboard",
    "Periodic Dashboard configuration",
    "Open Dashboard configuration",
    "Result Dashboard configuration",
    "Specify Stages for Result dashboard",
    "Specify Stages for Open Dashboard"
  ],
  "scorecard": [
    "Scorecard",
    "FEATURES",
    "Performance Dashboard",
    "Scorecard configuration",
    "Edit Scorecard",
    "Scorecard Metrics",
    "Evaluation Report"
  ],
  "auto_number_generate": [
    "Auto Number Generate",
    "FEATURES",
    "Automatic Number Generation",
    "Sequential Numbering",
    "Automated Numeric Sequence",
    "Auto-Incrementing Numbers",
    "Numeric Auto Generation",
    "Auto-Generated Identification Numbers",
    "Automated Serial Numbering",
    "Dynamic Number Generation"
  ],
  "find_duplicate_setting": [
    "Find Duplicate Setting",
    "Duplicate Detection",
    "FEATURES",
    "Duplicate Record Finder",
    "Duplicate Data Management",
    "Duplicate Prevention, ",
    "Duplicate Record Prevention",
    "Duplicate Entry Identification",
    "Duplicate Search",
    "Duplicate Record Scanning",
    "Duplicate Data Analysis",
    "Duplicate Record Resolution"
  ],
  "otp_authentication": [
    "OTP Authentication",
    "OTP Authentication",
    "SMS Gateway",
    "SMS Configuration",
    "Mobile-Based Verification ",
    "SMS OTP Implementation ",
    "SMS Integration",
    "FEATURES"
  ],
  "inbound_email": [
    "Inbound Email",
    "Email to Ticket Integration",
    "CRM Email Automation, ",
    "Support Email Configuration,",
    "Incoming Email Processing",
    "Email Management in CRM",
    "Ticket Generation from Email,",
    "Customer Support Email Integration",
    "Efficient Email Handling",
    "email to ticket",
    "email to lead",
    "FEATURES"
  ],
  "approval_management": [
    "Approval Management",
    "Approval Management",
    "Workflow Approval",
    "Approval Process Management",
    "Approval Workflow",
    "Approval Chain Management",
    "Approval Routing",
    "Approval Cycle Management",
    "Approval Workflow Automation",
    "Approval Request Management",
    "Approval Sequence Management",
    "Approval Flow Management",
    "FEATURES"
  ],
  "synapse_connector": [
    "Synapse Connector",
    "Connect Synapse with Sangam CRM",
    "Connect IPBX Solution",
    "Connect Call center Solution",
    "Connect IVR SolutionConnect Synapse with Sangam CRM",
    "Connect IPBX Solution",
    "Connect Call center Solution",
    "Connect IVR Solution",
    "PLUGINS"
  ],
  "synapse_call_popup_configuration": [
    "Synapse Call Popup Configuration",
    "Synapse Call Popup Configuration",
    "Call Pop-Up Fields",
    "Call Pop-up Configuration",
    "Call Pop-up Customization",
    "Call Pop-up Information",
    "Call Pop-up Field Selection",
    "Call Pop- up Field Visibility",
    "Call Pop-up Details",
    "PLUGINS",
    "Call Pop-up Field Settings"
  ],
  "market_place": [
    "Market Place",
    "Multi-Platform Integration",
    "E-commerce Integration",
    "PLUGINS",
    "Platform Syncing",
    "Data Integration",
    "Marketplace Management",
    "Seamless Integration",
    "API Management",
    "CRM-Marketplace Connection",
    "Platform Integration Solution",
    "Platform Data Transfer",
    "Cross-Platform Communication",
    "Marketplace Data Synchronization",
    "API-based Marketplace Integration.",
    "Marketplace Platform Connectivity",
    "API-Based Integration",
    "API Key Management",
    "CRM-Marketplace Linking",
    "Platform Integration ",
    "Data Synchronization",
    "API Configuration & Access",
    "Seamless CRM-Marketplace Integration",
    "Automated Data Transfer",
    "Marketplace Data Access through CRM",
    "API-Enabled Platform Integration",
    "Indiamart",
    "Justdial",
    "Tradeindia",
    "99acres",
    "Magicbrics",
    "Freshdesk",
    "Facebook",
    "kaleyra",
    "My operater"
  ],
  "sangam_api_integration": [
    "Sangam API Integration",
    "Website Integration Connector",
    "Website-CRM Connector",
    "Website Data Connector",
    "Website-to-CRM Integration",
    "Website API Connector",
    "Website Data Transfer",
    "PLUGINS",
    "Website Data Synchronization",
    "Web-to-CRM Integration",
    "Website Integration Solution",
    "CRM-Website Connection",
    "Website-to-CRM Data Link"
  ],
  "ivr_connector": [
    "IVR Connector",
    "Interactive Voice Response Connection",
    "Interactive Voice Response Integration",
    "IVR Connection",
    "IVR Platform Integration",
    "Telephony Integration",
    "Integrate Telephony Solution",
    "Phone System Connectivity",
    "Call Center solution",
    "Call Center solution integration",
    "Call Center Solution Connection",
    "IVR Technology Integration",
    "PLUGINS"
  ],
  "tally_connector": [
    "Tally",
    "Tally Connector(Sugam Tally)",
    "Tally Connector (Sugam Tally)",
    "Tally Accounting Integration",
    "Tally ERP Connectivity",
    "Accounting Software Interface",
    "Tally Data Exchange",
    "Tally ERP Integration",
    "Financial Record Keeping",
    "PLUGINS",
    "Tally Data Synchronization",
    "Sync Tally Ledgers",
    "Sync Tally Outstandings",
    "Sync Tally Item Master"
  ],
  "whatsapp_integration": [
    "whatsappintegration(gallabox)",
    "Whatsapp Integration (Gallabox)",
    "Interakt Integration",
    "Interakt",
    "WhatsApp API integration",
    "Gallabox Integration",
    "PLUGINS",
    "WhatsApp Integration",
    "CRM-WhatsApp Integration"
  ],
  "workflow": [
    "Workflow",
    "AUTOMATION",
    "Automated Workflow",
    "Business Process Automation",
    "Workflow Management",
    "Process Management",
    "Task Automation",
    "Workflow System,",
    "Workflow Optimization",
    "Workflow Engine",
    "Workflow Design",
    "Workflow Rules",
    "Workflow Automation Tools",
    "Workflow Streamlining",
    "Workflow Mechanism",
    "Workflow Control",
    "Set Email Workflow",
    "Set Email Workflow automation",
    "Set Email Alerts",
    "Change Status through Workflow",
    "Action through workflow",
    "Create workflow rules"
  ],
  "scheduler": [
    "Scheduler",
    "AUTOMATION",
    "Automated Task",
    "Scheduler",
    "Scheduler Frequency",
    "Task Automation",
    "Task Scheduling",
    "Automation Configuration",
    "Task Frequency Setting",
    "Code-based Tasks",
    "Automated Processes",
    "Scheduling Algorithm",
    "Task Execution Plan",
    "Time-based Triggers",
    "Task Scheduler",
    "Job Scheduler",
    "Automated Task Management",
    "Task Planner",
    "Task Automation Tool",
    "Scheduling System",
    "Event Scheduler",
    "Task Coordinator",
    "Automated Task Scheduling",
    "Task Automation Software",
    "Automated Task Arranger,",
    "Job Planner",
    "Task Management System",
    "Scheduling Automation",
    "Task Management Tool"
  ],
  "contract_automation": [
    "Contract Automation",
    "Contract Automation",
    "AUTOMATION",
    "Contract renewal automation",
    "Contract renewal Criteria setting",
    "PMS ticket automation",
    "Maintenance ticket scheduling",
    "Feedback ticket automation",
    "Contract expiry trigger",
    "Automated renewal opportunity creation.",
    "Renewal process automation",
    "Contract renewal reminders automation",
    "Renewal notification automation",
    "Automated contract management",
    "Contract lifecycle automation."
  ],
  "attendance_configuration": [
    "Attendance Configuration",
    "Configure Attendance feature",
    "Set default Clock in time",
    "Set default Clock out time",
    "MOBILE APP CONFIGURATION",
    "Set Week offs",
    "Define Week offs"
  ],
  "distance_calculation": [
    "Check In and Check out Distance Calculation",
    "Check In",
    "Check Out",
    "Check In and Check out Distance Calculation",
    "Proximity Monitoring",
    "Distance Verification",
    "Location Based Access",
    "Proximity Authentication",
    "Distance-based Access Control",
    "Location Compliance Management",
    "Boundary Control",
    "Location Monitoring",
    "Geographical Restrictions",
    "Distance Management",
    "Proximity Enforcement.",
    "MOBILE APP CONFIGURATION"
  ],
  "geofencing": [
    "Geofencing",
    "Geofencing",
    "Prevent Users from Checking In and Out",
    "Located Outside the Defined Radius from the Clients Registered Address",
    "Google Geofencing",
    "Location Tracking",
    "Check-in Restrictions",
    "Out-of-Boundary Alerts",
    "Location Security",
    "Address Verification",
    "Geolocation Compliance",
    "Proximity Enforcement.",
    "Boundary Control",
    "Location Monitoring",
    "Geographical Restrictions",
    "MOBILE APP CONFIGURATION",
    "Distance Verification",
    "Address Authentication",
    "Location Based Access",
    "Proximity Authentication",
    "Geo-restriction Implementation",
    "Distance-based Access Control",
    "Location Compliance Management."
  ],
  "app_statistics": [
    "Sangam Mobile App Statistics",
    "Gain Insight into Users Sangam App Statistics",
    "Know the Version of the App Installed on their Phones",
    "Know all the App Permissions they have Enabled/Disabled",
    "App Usage",
    "User Behavior",
    "App Analysis",
    "MOBILE APP CONFIGURATION",
    "User Engagement",
    "App Tracking",
    "User Insights",
    "App Monitoring",
    "User Data."
  ],
  "layout_configuration": [
    "Mobile Layout Configuration",
    "View Customization",
    "CRM Configuration",
    "CRM Field Settings",
    "Field Options",
    "Field View Layout",
    "MOBILE APP CONFIGURATION",
    "Field View Management",
    "Field View Optimization"
  ],
  "call_sms_configuration": [
    "Calls/SMS Configuration",
    "Calls/SMS Configuration",
    "Call Log Configuration",
    "Call Details and Call Metadata",
    "Call Duration and Direction",
    "Call Date and Time",
    "Call Reporting and Filtering",
    "Call Log Management and Settings",
    "Call Log Customization",
    "Call Log Tracking",
    "Call Log Privacy and Security",
    "MOBILE APP CONFIGURATION"
  ],
  "quotation_configuration": [
    "QUOTATION SETTING",
    "Quotation Configuration",
    "Quotation Configuration",
    "Configure Automatic Numbering Format for Quotations",
    "Product Master Fields to be Displayed on Line Items",
    "Numbering Configuration",
    "Automated Numbering",
    "Quotation Formatting",
    "Line item details in quotation",
    "Quotation Generation",
    "Product Master Fields",
    "Product Master Display",
    "Quotation Line Item Display",
    "Quotation Setup",
    "Quotation Customization",
    "Product Data Display."
  ],
  "tax": [
    "Tax",
    "QUOTATION SETTING",
    "GST (Goods and Services Tax)",
    "Tax Rate and Bracket",
    "Standard Rate, Reduced Rate, and Zero Rate",
    "Exempt Supplies and GST Exemptions",
    "GST Slab and Calculation",
    "GST Collection and Revenue",
    "GST Implementation and Harmonization",
    "GST Compliance and Audit",
    "GST Return Filing",
    "GST Payment and Refund",
    "GST Identification Number and GST Registration",
    "GST Input Credit",
    "GST on Imports and Exports",
    "GST Turnover",
    "GST Rules and Legislation",
    "GST Classification and Codes",
    "GST Administration and Collection",
    "GST Threshold and GST Exemption",
    "GST Returns and Payment",
    "GST Audit and Compliance.",
    "IGST",
    "CGST",
    "SGST",
    "VAT"
  ],
  "payment_terms": [
    "Payment Terms",
    "Payment Method",
    "QUOTATION SETTING",
    "Invoice and Due Date",
    "Credit Card and Debit Card",
    "Electronic Transfer and Wire Transfer",
    "Online Payment",
    "Recurring Payment and Installment Payment",
    "Partial Payment",
    "Late Payment Fee",
    "Payment Grace Period",
    "Automatic Payment",
    "Payment Security",
    "Direct Deposit and ACH Transfer",
    "Cash Payment and Check Payment",
    "Payment Processing",
    "Payment Receipt and Confirmation",
    "Payment History",
    "Payment Reconciliation",
    "Payment Gateway",
    "Payment Security Measures",
    "Payment Disputes",
    "Payment Disputes Resolution."
  ],
  "terms_and_conditions": [
    "Terms and Conditions",
    "Legal Terms & Conditions",
    "QUOTATION SETTING",
    "Contractual Clauses",
    "User Agreement",
    "Usage Guidelines",
    "Restrictions and Limitations",
    "Liabilities and Indemnification",
    "Dispute Resolution",
    "Confidentiality and Data Protection",
    "Governing Law and Jurisdiction",
    "Modifications and Amendments",
    "Acceptance of Terms",
    "Obligations and Responsibilities",
    "Limitations of Permissions",
    "Warranty and Representations",
    "Intellectual Property",
    "Force Majeure",
    "Severability",
    "Termination and Waiver",
    "Binding Arbitration",
    "Notices",
    "Privacy Policy."
  ],
  "bank_details": [
    "Bank Detail",
    "bank information",
    "bank account details",
    "banking details",
    "QUOTATION SETTING",
    "Bank Detail"
  ],
  "pdf": [
    "pdf",
    "Header",
    "Footer",
    "Margins",
    "Page format",
    "QUOTATION SETTING",
    "Page orientation",
    "Quotation PDF",
    "PDF settings"
  ],
  "label_editor": [
    "Label Editor",
    "Label Editor",
    "change label",
    "edit label",
    "change keywords",
    "DEVELOPER SPACE",
    "change key",
    "change name",
    "change field name",
    "field name "
  ],
  "auto_distribution": [
    "AutoDistribution",
    "AutoDistribution",
    "Auto Distributions",
    "Auto Record Assign",
    "Record Assign",
    "FEATURES",
    "automatic Record Assign"
  ],
  "autodesk_integration": [
    "Autodesk Integration",
    "Autodesk",
    "CRM connect to autodesk",
    "connect crm to autodesk"
  ],
  "business_hours": [
    "Business Hours",
    "GENERAL",
    "BusinessHour",
    "set BusinessHour",
    "office Time",
    "working time"
  ],
  "calendar_integration": [
    "google calendar",
    "Google Calendar",
    "PLUGINS",
    "Integration",
    "CRM",
    "Sync",
    "Events",
    "Event Management",
    "Event Members",
    "Settings",
    "Analysis",
    "Reporting",
    "Scheduling",
    "Time management",
    "Productivity",
    "Business efficiency",
    "Collaboration",
    "Task management",
    "Appointment scheduling",
    "Reminder",
    "Notification",
    "Cloud-based",
    "Data management",
    "Workflow",
    "Calendar integration",
    "Seamless integration",
    "Automated syncing",
    "Record keeping",
    "Customer relationship management",
    "Business management",
    "Online calendar",
    "Work schedule"
  ],
  "training_videos_integration": [
    "Training Video",
    "Youtube Video",
    "Video For Training",
    "Features Training",
    "About CRM"
  ],
  "sla": [
    "Response SLA",
    "SLA/TAT Configuration",
    "Resolution SLA",
    "Email Escalation Matrix",
    "AUTOMATION",
    "reporting Managers",
    "Escalation Team",
    "SLA Response",
    "SLA Resolution",
    "SLA",
    "Response Time",
    "Resolution Time",
    "Escalation",
    "Matrix",
    "Email Notification",
    "Service Performance",
    "Target",
    "Agreement",
    "Service level",
    "Support"
  ],
  "sso": [
    "sso",
    "security",
    "single signin",
    "login",
    "saml"
  ],
  "pbi": [
    "pbi",
    "power bi",
    "bi",
    "report bi",
    "power report"
  ],
  "working_hours_restriction": [
    "security",
    "crm security",
    "restriction",
    "User restrict",
    "mobile login",
    "working hours",
    "hours restriction"
  ],
  "two_factor_authentication": [
    "Two Factor Authentication",
    "security",
    "2fa",
    "crm security",
    "second factor"
  ],
  "screen_capture_prevention": [
    "screen prevent",
    "mobile",
    "security",
    "crm security"
  ],
  "break_management": [
    "Break Management",
    "break",
    "Management",
    "Aux",
    "interval"
  ],
  "live_dashboard_configuration": [
    "Configuration Userwise and Queuewise for Synapse",
    "live",
    "dashboard"
  ],
  "lock_records": [
    "lock",
    "lovk",
    "lock records",
    "restrict",
    "restrict records",
    "record",
    "criteria",
    "locking",
    "restriction",
    "permission",
    "rules",
    "disable",
    "safe"
  ],
  "auto_product_configrations": [
    "Auto Product Creation",
    "auto product",
    "Auto Product Configuration",
    "auto product configuration",
    "auto",
    "Auto product",
    "Auto Product Creation Configuration"
  ],
  "eta_configuration": [
    "Distance",
    "API",
    "cloud",
    "Google",
    "console",
    "ETA Configuration"
  ],
  "tat": [
    "tat",
    "sla",
    "turn around time",
    "status wise detail"
  ],
  "celebration": [
    "Celebration Wishes",
    "Celebration",
    "Wishes",
    "birthday",
    "anniversary",
    "special"
  ],
  "duplicate_entry_prevention": [
    "duplicate entry prevention"
  ],
  "watcher": [
    "Watcher",
    "Watcher Record",
    "Watcher Activity",
    "Watcher Center",
    "Watcher Notification",
    "Mention",
    "Mention Watcher",
    "Watcher Mention",
    "Mention Notification"
  ],
  "razorpayx_payroll": [
    "Razorpay",
    "RazorpayX",
    "Payroll",
    "Salary",
    "Attendance sync",
    "Leave mapping"
  ]
}

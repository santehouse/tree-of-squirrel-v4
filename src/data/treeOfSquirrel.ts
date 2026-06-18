export type Status = "Live" | "In Progress" | "Coming Soon" | "Future" | "Idea";

export type TreeNode = {
  id: string;
  label: string;
  status: Status;
  icon?: string; // lucide icon name
  description?: string;
  children?: TreeNode[];
};

export const treeData: TreeNode[] = [
  {
    id: "studio", label: "Studio", status: "Live", icon: "Building2",
    description: "Everything a business needs to get set up and run day-to-day.",
    children: [
      { id: "studio-accounts", label: "User Accounts", status: "Live", icon: "UserCircle", description: "Account creation and authentication." },
      { id: "studio-profile", label: "Business Profile", status: "Live", icon: "Store", description: "Your public-facing business identity." },
      { id: "studio-branding", label: "Branding", status: "Live", icon: "Palette", description: "Logo, brand colour, and button style." },
      { id: "studio-location", label: "Default Location", status: "Live", icon: "MapPin", description: "Primary business address and timezone." },
      { id: "studio-multilocation", label: "Multi-Location", status: "Future", icon: "Map", description: "Manage multiple studio locations." },
      {
        id: "studio-team", label: "Team Management", status: "Coming Soon", icon: "Users",
        description: "Add and manage staff roles.",
        children: [
          { id: "studio-team-owner", label: "Owner Role", status: "Live", icon: "Crown", description: "Full access to all features." },
          { id: "studio-team-admin", label: "Admin Role", status: "Coming Soon", icon: "ShieldCheck", description: "Manage bookings and customers." },
          { id: "studio-team-instructor", label: "Instructor Role", status: "Coming Soon", icon: "GraduationCap", description: "View schedule and mark attendance." },
          { id: "studio-team-perms", label: "Custom Permissions", status: "Future", icon: "Lock", description: "Fine-grained role configuration." },
        ]
      },
      { id: "studio-embed", label: "Website Embed", status: "Live", icon: "Code2", description: "Embed your booking widget on any site." },
      {
        id: "studio-email", label: "Email Notifications", status: "Live", icon: "Mail",
        description: "Automated transactional emails.",
        children: [
          { id: "studio-email-confirm", label: "Booking Confirmations", status: "Live", icon: "MailCheck", description: "Sent to customer on booking." },
          { id: "studio-email-remind", label: "Reminder Emails", status: "Coming Soon", icon: "Bell", description: "Pre-session reminders." },
        ]
      },
      { id: "studio-sms", label: "SMS Notifications", status: "Future", icon: "MessageSquare", description: "Text message alerts for bookings." },
      { id: "studio-calendar", label: "Calendar Invites", status: "Coming Soon", icon: "CalendarPlus", description: "Auto-send .ics files on booking." },
      { id: "studio-migration", label: "Migration Support", status: "Live", icon: "MoveRight", description: "Assisted import from other platforms." },
      { id: "studio-audit", label: "Audit History", status: "Future", icon: "History", description: "Full log of account activity." },
    ]
  },
  {
    id: "classes", label: "Classes", status: "Live", icon: "BookOpen",
    description: "Creating and scheduling what you offer.",
    children: [
      {
        id: "classes-listing", label: "Listing Creation", status: "Live", icon: "PlusSquare",
        description: "Create bookable class or service listings.",
        children: [
          { id: "classes-listing-classes", label: "Classes", status: "Live", icon: "Users", description: "Recurring group fitness or skill classes." },
          { id: "classes-listing-workshops", label: "Workshops", status: "Live", icon: "Hammer", description: "One-off or short-run sessions." },
          { id: "classes-listing-courses", label: "Courses", status: "Coming Soon", icon: "BookMarked", description: "Multi-session structured courses." },
          { id: "classes-listing-events", label: "Events", status: "Coming Soon", icon: "PartyPopper", description: "Special events and experiences." },
          { id: "classes-listing-appt", label: "Appointments", status: "Idea", icon: "CalendarCheck", description: "1-on-1 scheduled appointments." },
        ]
      },
      { id: "classes-draft", label: "Draft Listings", status: "Coming Soon", icon: "FilePen", description: "Save listings before publishing." },
      { id: "classes-categories", label: "Categories", status: "Coming Soon", icon: "Tag", description: "Organise listings by type or topic." },
      {
        id: "classes-page", label: "Public Listing Page", status: "Live", icon: "Globe",
        description: "Customer-facing page for each listing.",
        children: [
          { id: "classes-page-link", label: "Direct Share Link", status: "Live", icon: "Link", description: "Shareable URL for any listing." },
          { id: "classes-page-embed", label: "Website Embed", status: "Live", icon: "Code2", description: "iFrame embed for external sites." },
        ]
      },
      {
        id: "classes-schedule", label: "Schedule", status: "Live", icon: "Calendar",
        description: "Manage when your classes run.",
        children: [
          { id: "classes-schedule-calendar", label: "Calendar View", status: "Live", icon: "CalendarDays", description: "Visual weekly/monthly schedule." },
          { id: "classes-schedule-teacher", label: "Teacher View", status: "Live", icon: "Eye", description: "Simplified view for instructors." },
          { id: "classes-schedule-capacity", label: "Capacity Management", status: "Live", icon: "Gauge", description: "Set and track spots per session." },
          { id: "classes-schedule-instructor", label: "Instructor Assignment", status: "Coming Soon", icon: "UserPlus", description: "Assign staff to sessions." },
          { id: "classes-schedule-recurring", label: "Recurring Schedules", status: "Coming Soon", icon: "Repeat", description: "Weekly repeating sessions." },
          { id: "classes-schedule-waitlist", label: "Waitlists", status: "Future", icon: "ListOrdered", description: "Queue customers when full." },
        ]
      },
    ]
  },
  {
    id: "bookings", label: "Bookings", status: "In Progress", icon: "Ticket",
    description: "How customers find, book and manage their spot.",
    children: [
      { id: "bookings-hosted", label: "Hosted Booking Page", status: "Live", icon: "MonitorSmartphone", description: "Squirrel-hosted checkout experience." },
      { id: "bookings-group", label: "Group Bookings", status: "Live", icon: "UsersRound", description: "Book multiple spots at once." },
      { id: "bookings-cancel", label: "Cancellation Handling", status: "In Progress", icon: "XCircle", description: "Studio and customer cancellations." },
      { id: "bookings-reschedule", label: "Rescheduling", status: "Coming Soon", icon: "RefreshCw", description: "Move a booking to another session." },
      { id: "bookings-noshow", label: "No-Show Handling", status: "Future", icon: "UserX", description: "Flag and manage no-shows." },
      { id: "bookings-custom", label: "Custom Booking Requests", status: "Future", icon: "MessageCircle", description: "Customers request custom sessions." },
    ]
  },
  {
    id: "payments", label: "Payments", status: "In Progress", icon: "CreditCard",
    description: "Taking money, paying out, handling edge cases.",
    children: [
      { id: "payments-stripe", label: "Stripe Connect", status: "In Progress", icon: "Zap", description: "Connect your Stripe account to receive payouts." },
      { id: "payments-checkout", label: "Hosted Checkout", status: "Live", icon: "ShoppingCart", description: "Squirrel-hosted payment page." },
      { id: "payments-commission", label: "Platform Commission", status: "Live", icon: "Percent", description: "Squirrel's 7% commission model." },
      { id: "payments-payouts", label: "Business Payouts", status: "In Progress", icon: "Banknote", description: "Funds sent to your bank account." },
      { id: "payments-refunds", label: "Refunds", status: "In Progress", icon: "RotateCcw", description: "Process full or partial refunds." },
      { id: "payments-promo", label: "Promo Codes", status: "Coming Soon", icon: "Tag", description: "Discount codes for customers." },
      { id: "payments-taxes", label: "Taxes", status: "Coming Soon", icon: "Receipt", description: "Tax calculation and reporting." },
      { id: "payments-invoices", label: "Invoices", status: "Future", icon: "FileText", description: "Automated invoice generation." },
      { id: "payments-packages", label: "Packages & Passes", status: "Future", icon: "Package", description: "Sell multi-class bundles." },
      { id: "payments-currency", label: "Multi-Currency", status: "Future", icon: "DollarSign", description: "Accept payments in multiple currencies." },
    ]
  },
  {
    id: "customers", label: "Customers", status: "Live", icon: "Users",
    description: "Who's booking and everything you know about them.",
    children: [
      { id: "customers-records", label: "Customer Records", status: "Live", icon: "Contact", description: "Full customer profiles and history." },
      { id: "customers-history", label: "Booking History", status: "Live", icon: "Clock", description: "All past bookings per customer." },
      { id: "customers-contact", label: "Contact Info", status: "Live", icon: "Phone", description: "Email, phone and address." },
      { id: "customers-attendance", label: "Attendance Tracking", status: "Live", icon: "ClipboardCheck", description: "Mark who showed up to each session." },
      { id: "customers-notes", label: "Customer Notes", status: "Coming Soon", icon: "StickyNote", description: "Internal notes per customer." },
      { id: "customers-tags", label: "Customer Tags", status: "Future", icon: "Tags", description: "Label and segment your customers." },
      { id: "customers-payment-methods", label: "Saved Payment Methods", status: "Future", icon: "Wallet", description: "Stored cards for faster checkout." },
      { id: "customers-waivers", label: "Waivers & Documents", status: "Future", icon: "FileSignature", description: "Collect digital signatures." },
      { id: "customers-memberships", label: "Memberships", status: "Future", icon: "BadgeCheck", description: "Recurring membership subscriptions." },
      { id: "customers-loyalty", label: "Loyalty Program", status: "Idea", icon: "Star", description: "Reward repeat customers." },
      { id: "customers-referral", label: "Referral Program", status: "Idea", icon: "Share2", description: "Word-of-mouth growth incentives." },
      { id: "customers-messaging", label: "Customer Messaging", status: "Future", icon: "MessageSquare", description: "Direct comms with customers." },
    ]
  },
  {
    id: "insights", label: "Insights", status: "Live", icon: "BarChart2",
    description: "Understanding how your business is performing.",
    children: [
      { id: "insights-dashboard", label: "Dashboard Overview", status: "Live", icon: "LayoutDashboard", description: "At-a-glance business health." },
      { id: "insights-revenue", label: "Revenue Summary", status: "Live", icon: "TrendingUp", description: "Total revenue, trends and breakdowns." },
      { id: "insights-bookings", label: "Booking Summary", status: "Live", icon: "CalendarCheck", description: "Booking volume and conversion." },
      { id: "insights-attendance", label: "Attendance Reports", status: "Coming Soon", icon: "UserCheck", description: "Class fill rates and no-shows." },
      { id: "insights-export", label: "Export Data", status: "Coming Soon", icon: "Download", description: "Download reports as CSV." },
    ]
  },
  {
    id: "marketplace", label: "Marketplace", status: "Future", icon: "Store",
    description: "The second act — discovery, community, network effects.",
    children: [
      { id: "marketplace-profiles", label: "Studio Profiles", status: "Future", icon: "Building", description: "Public studio pages for discovery." },
      { id: "marketplace-discovery", label: "Listing Discovery", status: "Future", icon: "Search", description: "Browse and find classes near you." },
      { id: "marketplace-reviews", label: "Reviews", status: "Future", icon: "Star", description: "Customer reviews and ratings." },
      { id: "marketplace-accounts", label: "Customer Accounts", status: "Future", icon: "UserCircle", description: "Customer-side accounts for rebooking." },
    ]
  },
];

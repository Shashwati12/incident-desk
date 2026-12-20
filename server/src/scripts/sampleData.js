export const USERS = [
  { name: 'Asha Admin', email: 'admin@incidentdesk.dev', password: 'DemoAdmin123', role: 'admin' },
  { name: 'Mohit Member', email: 'member@incidentdesk.dev', password: 'DemoMember123', role: 'member' },
  { name: 'Riya Rao', email: 'riya@incidentdesk.dev', password: 'DemoMember123', role: 'member' },
];

export const SERVICES = [
  { name: 'Payments API', description: 'Charges cards and handles refunds' },
  { name: 'Web Storefront', description: 'Customer-facing website' },
  { name: 'Auth Service', description: 'Login, sessions and password resets' },
  { name: 'Notifications', description: 'Email and SMS delivery' },
];

// service, assignee and reporter are positions in the lists above.
// Each step is [hours after the report, new status or 'comment', message].
export const INCIDENTS = [
  {
    title: 'Card payments failing with a 502 error',
    description:
      'About 30% of card payments return a 502 from the gateway. It started right after the last deploy.',
    service: 0, severity: 'critical', assignee: 1, reporter: 2, hoursAgo: 2,
    steps: [
      [0.1, 'investigating', 'Looking at the gateway logs'],
      [0.5, 'comment', 'Connection pool is full on two of three instances. Rolling back the deploy.'],
    ],
  },
  {
    title: 'Password reset emails arrive late',
    description:
      'Users wait up to 20 minutes for the reset email. The link has often expired by then.',
    service: 3, severity: 'high', assignee: null, reporter: 1, hoursAgo: 5,
    steps: [],
  },
  {
    title: 'Product images load slowly on mobile',
    description: 'Images on the product page take more than 6 seconds on a 4G connection.',
    service: 1, severity: 'medium', assignee: 2, reporter: 0, hoursAgo: 20,
    steps: [[3, 'investigating', 'Phones receive full-size images instead of thumbnails']],
  },
  {
    title: 'Wrong currency symbol on refund receipts',
    description:
      'Refund receipts show a dollar sign for customers who paid in rupees. The amounts are correct.',
    service: 0, severity: 'low', assignee: null, reporter: 2, hoursAgo: 30,
    steps: [],
  },
  {
    title: 'Users logged out every few minutes',
    description: 'For some users, sessions end after about 5 minutes instead of 7 days.',
    service: 2, severity: 'high', assignee: 0, reporter: 1, hoursAgo: 52,
    steps: [
      [0.5, 'investigating', 'Only affects one of the two servers'],
      [2, 'comment', 'That server still has an old configuration file.'],
      [4, 'resolved', 'Deployed the correct configuration and confirmed that sessions last 7 days.'],
    ],
  },
  {
    title: 'Checkout page is blank in Safari',
    description: 'Checkout shows an empty page in older Safari versions. Other browsers work.',
    service: 1, severity: 'critical', assignee: 2, reporter: 0, hoursAgo: 98,
    steps: [
      [0.2, 'investigating', 'Reproduced on Safari 15'],
      [1.5, 'resolved', 'Added the missing polyfill and tested the full checkout on Safari 15.'],
    ],
  },
  {
    title: 'Duplicate order confirmation SMS',
    description: 'Some customers receive the same order confirmation two or three times.',
    service: 3, severity: 'medium', assignee: 1, reporter: 2, hoursAgo: 170,
    steps: [
      [2, 'investigating', 'The job is retried even when the first attempt worked'],
      [8, 'resolved', 'Each message now has a unique key, so a retry no longer sends it twice.'],
    ],
  },
];

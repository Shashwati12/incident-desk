export const ROLES = ['member', 'admin'];

export const SEVERITIES = ['critical', 'high', 'medium', 'low'];

export const STATUSES = ['open', 'investigating', 'resolved'];

/** Which statuses an incident may move to from its current one. */
export const STATUS_TRANSITIONS = {
  open: ['investigating'],
  investigating: ['resolved'],
  resolved: ['investigating'], // reopening
};

export const TIMELINE_TYPES = ['created', 'comment', 'status', 'edit'];

export const AUTH_COOKIE = 'incident_desk_token';
export const SESSION_DAYS = 7;

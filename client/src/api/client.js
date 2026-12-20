/** An error returned by the API, including messages for single form fields. */
export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

let onSessionExpired = () => {};

/** Lets the auth context react when the server says the login is no longer valid. */
export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

async function request(method, path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }

  if (response.status === 204) return null;
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/')) onSessionExpired();
    const message = data?.error?.message ?? 'The server is not responding. Please try again.';
    throw new ApiError(message, response.status, data?.error?.fields);
  }
  return data;
}

function toQueryString(params) {
  const used = Object.entries(params).filter(([, value]) => value);
  return used.length > 0 ? `?${new URLSearchParams(used)}` : '';
}

export const api = {
  getConfig: () => request('GET', '/config'),

  getCurrentUser: () => request('GET', '/auth/me'),
  login: (data) => request('POST', '/auth/login', data),
  register: (data) => request('POST', '/auth/register', data),
  logout: () => request('POST', '/auth/logout'),

  getStats: () => request('GET', '/stats'),

  listIncidents: (filters) => request('GET', `/incidents${toQueryString(filters)}`),
  // A link rather than a request, so the browser downloads the file itself.
  exportIncidentsUrl: (filters) => `/api/incidents/export${toQueryString(filters)}`,
  getIncident: (id) => request('GET', `/incidents/${id}`),
  createIncident: (data) => request('POST', '/incidents', data),
  updateIncident: (id, data) => request('PATCH', `/incidents/${id}`, data),
  changeStatus: (id, data) => request('POST', `/incidents/${id}/status`, data),
  addUpdate: (id, message) => request('POST', `/incidents/${id}/updates`, { message }),
  deleteIncident: (id) => request('DELETE', `/incidents/${id}`),

  listServices: () => request('GET', '/services'),
  createService: (data) => request('POST', '/services', data),
  updateService: (id, data) => request('PUT', `/services/${id}`, data),
  deleteService: (id) => request('DELETE', `/services/${id}`),

  listUsers: () => request('GET', '/users'),
  changeRole: (id, role) => request('PATCH', `/users/${id}/role`, { role }),
};

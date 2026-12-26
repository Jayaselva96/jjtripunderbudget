export const API_BASE = import.meta.env.VITE_API_URL || '';
export const hasConfiguredBackend = Boolean(API_BASE);

async function request(path, options = {}) {
  if (!API_BASE) {
    throw new Error('OFFLINE_MODE');
  }
  const token = localStorage.getItem('tub_token');
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...authHeader, ...options.headers },
      signal: controller.signal,
      ...options,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `Request failed: ${res.status}`);
    }
    return res.json();
  } finally {
    clearTimeout(timeout);
  }
}

export const api = {
  // Public content & sync endpoints
  getDestinations: () => request('/destinations'),
  getDestinationById: (id) => request(`/destinations/${encodeURIComponent(id)}`),
  getBudgetTrips: () => request('/budget-trips'),
  getBanners: (placement = '') => request(`/banners${placement ? `?placement=${encodeURIComponent(placement)}` : ''}`),
  getRoutes: () => request('/routes'),
  getAppConfig: () => request('/app/config'),
  getAppVersion: () => request('/app/version'),
  getContentVersion: () => request('/content/version'),

  // Saved trips
  getSavedTrips: () => request('/saved-trips'),
  saveTrip: (trip) =>
    request('/saved-trips', {
      method: 'POST',
      body: JSON.stringify(trip),
    }),
  updateSavedTrip: (id, patch) =>
    request(`/saved-trips/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    }),
  deleteSavedTrip: (id) =>
    request(`/saved-trips/${id}`, {
      method: 'DELETE',
    }),

  // Auth
  login: (email, password) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (name, email, password) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),
  forgotPassword: (email, newPassword) =>
    request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email, newPassword }),
    }),
  deleteAccount: () =>
    request('/auth/account', {
      method: 'DELETE',
    }),

  // AI
  aiChat: (messages, language = 'en') =>
    request('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ messages, language }),
    }),

  // Protected Admin CMS APIs
  adminOverview: () => request('/admin/overview'),
  adminGetDestinations: () => request('/admin/destinations'),
  adminCreateDestination: (data) =>
    request('/admin/destinations', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateDestination: (id, data) =>
    request(`/admin/destinations/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteDestination: (id) =>
    request(`/admin/destinations/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminGetBanners: () => request('/admin/banners'),
  adminCreateBanner: (data) =>
    request('/admin/banners', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateBanner: (id, data) =>
    request(`/admin/banners/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteBanner: (id) =>
    request(`/admin/banners/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminGetRoutes: () => request('/admin/routes'),
  adminCreateRoute: (data) =>
    request('/admin/routes', { method: 'POST', body: JSON.stringify(data) }),
  adminUpdateRoute: (id, data) =>
    request(`/admin/routes/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(data) }),
  adminDeleteRoute: (id) =>
    request(`/admin/routes/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminUpdateAppConfig: (data) =>
    request('/admin/app-config', { method: 'PUT', body: JSON.stringify(data) }),
  adminUpdateAppVersion: (data) =>
    request('/admin/app-version', { method: 'PUT', body: JSON.stringify(data) }),
};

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
  getDestinations: () => request('/destinations'),
  getBudgetTrips: () => request('/budget-trips'),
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
  aiChat: (messages, language = 'en') =>
    request('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ messages, language }),
    }),
};

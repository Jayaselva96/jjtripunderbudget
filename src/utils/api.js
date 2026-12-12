const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('tub_token');
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...authHeader, ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed: ${res.status}`);
  }
  return res.json();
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
  aiChat: (messages, language = 'en') =>
    request('/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ messages, language }),
    }),
};

const SAVED_DESTINATIONS_KEY = 'tub_saved_destinations';
const SAVED_PLANS_KEY = 'tub_saved_plans';
const LANGUAGE_KEY = 'tub_language';
const LOCAL_USERS_KEY = 'tub_local_users';

function scopedKey(base, userEmail) {
  if (!userEmail) return base;
  return `${base}:${String(userEmail).trim().toLowerCase()}`;
}

export async function hashPassword(password) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`jj_tub_v1:${password}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return `sha256:${Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')}`;
  }
  // Safe fallback for older WebViews without subtle crypto
  return `plain:${password}`;
}

export async function verifyLocalPassword(storedPassword, inputPassword) {
  if (!storedPassword) return false;
  if (storedPassword.startsWith('sha256:')) {
    const hashed = await hashPassword(inputPassword);
    return hashed === storedPassword;
  }
  if (storedPassword.startsWith('plain:')) {
    return storedPassword === `plain:${inputPassword}`;
  }
  // Legacy plaintext migration support
  return storedPassword === inputPassword;
}

export function normalizePlan(plan) {
  const days = Math.max(1, Number(plan.days || 1));
  const travellers = Math.max(1, Number(plan.travellers || plan.travelers || 1));
  const totalCost = Math.round(Number(plan.totalCost ?? plan.budget ?? 0));
  const perPerson = Math.round(Number(plan.perPerson ?? totalCost / travellers));

  return {
    ...plan,
    id: String(plan.id || plan._id || Date.now()),
    destination: plan.destination || plan.title || 'My Trip',
    days,
    travellers,
    totalCost,
    perPerson,
    transport: Math.round(Number(plan.transport ?? totalCost * 0.2)),
    accommodation: Math.round(Number(plan.accommodation ?? totalCost * 0.35)),
    food: Math.round(Number(plan.food ?? totalCost * 0.25)),
    localTransport: Math.round(Number(plan.localTransport ?? totalCost * 0.1)),
    sightseeing: Math.round(Number(plan.sightseeing ?? totalCost * 0.1)),
    notes: plan.notes ? String(plan.notes) : '',
    createdAt: plan.createdAt || new Date().toISOString(),
  };
}

export function getSavedDestinations(userEmail) {
  try {
    const raw = localStorage.getItem(scopedKey(SAVED_DESTINATIONS_KEY, userEmail));
    const parsed = raw ? JSON.parse(raw) : JSON.parse(localStorage.getItem(SAVED_DESTINATIONS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleSavedDestination(id, userEmail) {
  const current = getSavedDestinations(userEmail);
  const exists = current.includes(id);
  const updated = exists ? current.filter((item) => item !== id) : [...current, id];
  localStorage.setItem(scopedKey(SAVED_DESTINATIONS_KEY, userEmail), JSON.stringify(updated));
  return updated;
}

export function getSavedPlans(userEmail) {
  try {
    const raw = localStorage.getItem(scopedKey(SAVED_PLANS_KEY, userEmail));
    const parsed = raw ? JSON.parse(raw) : JSON.parse(localStorage.getItem(SAVED_PLANS_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.map(normalizePlan) : [];
  } catch {
    return [];
  }
}

export function saveTripPlan(plan, userEmail) {
  const current = getSavedPlans(userEmail);
  const newPlan = normalizePlan({
    ...plan,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  });
  const updated = [newPlan, ...current];
  localStorage.setItem(scopedKey(SAVED_PLANS_KEY, userEmail), JSON.stringify(updated));
  return updated;
}

export function updateTripPlan(id, patch, userEmail) {
  const target = String(id);
  const current = getSavedPlans(userEmail);
  const updated = current.map((p) => {
    if (String(p.id || p._id) !== target) return p;
    const merged = { ...p, ...patch };
    const totalCost =
      Number(merged.transport ?? 0) +
      Number(merged.accommodation ?? 0) +
      Number(merged.food ?? 0) +
      Number(merged.localTransport ?? 0) +
      Number(merged.sightseeing ?? 0);
    return normalizePlan({ ...merged, totalCost, perPerson: Math.round(totalCost / Math.max(1, Number(merged.travellers || 1))) });
  });
  localStorage.setItem(scopedKey(SAVED_PLANS_KEY, userEmail), JSON.stringify(updated));
  return updated;
}

export function removeTripPlan(id, userEmail) {
  const target = String(id);
  const current = getSavedPlans(userEmail);
  const updated = current.filter((p) => String(p.id || p._id) !== target);
  localStorage.setItem(scopedKey(SAVED_PLANS_KEY, userEmail), JSON.stringify(updated));
  return updated;
}

export function getLanguage() {
  return localStorage.getItem(LANGUAGE_KEY) || 'en';
}

export function setLanguageStorage(lang) {
  localStorage.setItem(LANGUAGE_KEY, lang);
}

// Offline-first local user profiles (used when no backend API server is configured)
export function getLocalUsers() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

export function deleteLocalAccountData(userEmail) {
  if (!userEmail) return;
  const normalized = String(userEmail).trim().toLowerCase();
  const remaining = getLocalUsers().filter((u) => u.email !== normalized);
  saveLocalUsers(remaining);
  localStorage.removeItem(scopedKey(SAVED_DESTINATIONS_KEY, normalized));
  localStorage.removeItem(scopedKey(SAVED_PLANS_KEY, normalized));
  localStorage.removeItem('tub_token');
  localStorage.removeItem('tub_user');
}

export function isAdminAuthenticated() {
  try {
    const token = localStorage.getItem('tub_token');
    const rawUser = localStorage.getItem('tub_user');
    if (!token || !rawUser) return false;
    const user = JSON.parse(rawUser);
    return user?.role === 'admin';
  } catch {
    return false;
  }
}

export function logoutAdmin() {
  localStorage.removeItem('tub_token');
  localStorage.removeItem('tub_user');
}

const SAVED_DESTINATIONS_KEY = 'tub_saved_destinations';
const SAVED_PLANS_KEY = 'tub_saved_plans';
const LANGUAGE_KEY = 'tub_language';

export function getSavedDestinations() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_DESTINATIONS_KEY)) || [];
  } catch {
    return [];
  }
}

export function toggleSavedDestination(id) {
  const current = getSavedDestinations();
  const exists = current.includes(id);
  const updated = exists ? current.filter((item) => item !== id) : [...current, id];
  localStorage.setItem(SAVED_DESTINATIONS_KEY, JSON.stringify(updated));
  return updated;
}

export function getSavedPlans() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_PLANS_KEY)) || [];
  } catch {
    return [];
  }
}

export function saveTripPlan(plan) {
  const current = getSavedPlans();
  const newPlan = { ...plan, id: Date.now().toString(), createdAt: new Date().toISOString() };
  const updated = [newPlan, ...current];
  localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(updated));
  return updated;
}

export function removeTripPlan(id) {
  const current = getSavedPlans();
  const updated = current.filter((p) => p.id !== id);
  localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(updated));
  return updated;
}

export function getLanguage() {
  return localStorage.getItem(LANGUAGE_KEY) || 'en';
}

export function setLanguageStorage(lang) {
  localStorage.setItem(LANGUAGE_KEY, lang);
}

const ADMIN_AUTH_KEY = 'tub_admin_auth';
const DEFAULT_ADMIN_PASSCODE = import.meta.env.VITE_ADMIN_PASSCODE || 'admin123';

export function isAdminAuthenticated() {
  return localStorage.getItem(ADMIN_AUTH_KEY) === 'true';
}

export function loginAdmin(passcode) {
  if (passcode === DEFAULT_ADMIN_PASSCODE) {
    localStorage.setItem(ADMIN_AUTH_KEY, 'true');
    return true;
  }
  return false;
}

export function logoutAdmin() {
  localStorage.removeItem(ADMIN_AUTH_KEY);
}

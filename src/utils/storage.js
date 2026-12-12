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

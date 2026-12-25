const SAVED_DESTINATIONS_KEY = 'tub_saved_destinations';
const SAVED_PLANS_KEY = 'tub_saved_plans';
const LANGUAGE_KEY = 'tub_language';
const LOCAL_USERS_KEY = 'tub_local_users';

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
    createdAt: plan.createdAt || new Date().toISOString(),
  };
}

export function getSavedDestinations() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_DESTINATIONS_KEY));
    return Array.isArray(parsed) ? parsed : [];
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
    const parsed = JSON.parse(localStorage.getItem(SAVED_PLANS_KEY));
    return Array.isArray(parsed) ? parsed.map(normalizePlan) : [];
  } catch {
    return [];
  }
}

export function saveTripPlan(plan) {
  const current = getSavedPlans();
  const newPlan = normalizePlan({
    ...plan,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  });
  const updated = [newPlan, ...current];
  localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(updated));
  return updated;
}

export function removeTripPlan(id) {
  const target = String(id);
  const current = getSavedPlans();
  const updated = current.filter((p) => String(p.id || p._id) !== target);
  localStorage.setItem(SAVED_PLANS_KEY, JSON.stringify(updated));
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

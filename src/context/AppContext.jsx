import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../data/translations';
import {
  getLanguage,
  setLanguageStorage,
  getSavedDestinations,
  toggleSavedDestination,
  getSavedPlans,
  saveTripPlan,
  removeTripPlan,
} from '../utils/storage';
import { api } from '../utils/api';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [lang, setLang] = useState(getLanguage);
  const [theme, setTheme] = useState(() => localStorage.getItem('tub_theme') || 'light');
  const [savedIds, setSavedIds] = useState(getSavedDestinations);
  const [savedPlans, setSavedPlans] = useState(getSavedPlans);
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('tub_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('tub_theme', theme);
  }, [theme]);

  useEffect(() => {
    api
      .getSavedTrips()
      .then((trips) => {
        if (Array.isArray(trips)) setSavedPlans(trips);
      })
      .catch(() => {
        // Fallback to localStorage if backend is unreachable
      });
  }, [user]);

  const loginUser = async (email, password) => {
    const data = await api.login(email, password);
    localStorage.setItem('tub_token', data.token);
    localStorage.setItem('tub_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const registerUser = async (name, email, password) => {
    const data = await api.register(name, email, password);
    localStorage.setItem('tub_token', data.token);
    localStorage.setItem('tub_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logoutUser = () => {
    localStorage.removeItem('tub_token');
    localStorage.removeItem('tub_user');
    setUser(null);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleLanguage = () => {
    const next = lang === 'en' ? 'ta' : 'en';
    setLang(next);
    setLanguageStorage(next);
  };

  const handleToggleSave = (id) => {
    const updated = toggleSavedDestination(id);
    setSavedIds(updated);
  };

  const handleSavePlan = async (plan) => {
    try {
      const created = await api.saveTrip({
        title: plan.title || plan.destination || 'My Trip',
        destinationId: plan.destinationId,
        destination: plan.destination || plan.title || 'Unknown',
        state: plan.state || '',
        budget: Number(plan.budget || plan.estimatedTotal || 0),
        days: Number(plan.days || 1),
        travelers: Number(plan.travelers || 1),
        notes: plan.notes || '',
        itinerary: plan.itinerary || [],
      });
      setSavedPlans((prev) => [created, ...prev]);
    } catch {
      const updated = saveTripPlan(plan);
      setSavedPlans(updated);
    }
  };

  const handleRemovePlan = async (id) => {
    try {
      await api.deleteSavedTrip(id);
      setSavedPlans((prev) => prev.filter((p) => (p._id || p.id) !== id));
    } catch {
      const updated = removeTripPlan(id);
      setSavedPlans(updated);
    }
  };

  const t = translations[lang] || translations.en;

  return (
    <AppContext.Provider
      value={{
        lang,
        t,
        toggleLanguage,
        theme,
        toggleTheme,
        savedIds,
        handleToggleSave,
        savedPlans,
        user,
        loginUser,
        registerUser,
        logoutUser,
        handleSavePlan,
        handleRemovePlan,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}

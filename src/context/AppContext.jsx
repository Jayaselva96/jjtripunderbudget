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

const AppContext = createContext();

export function AppProvider({ children }) {
  const [lang, setLang] = useState(getLanguage);
  const [theme, setTheme] = useState(() => localStorage.getItem('tub_theme') || 'light');
  const [savedIds, setSavedIds] = useState(getSavedDestinations);
  const [savedPlans, setSavedPlans] = useState(getSavedPlans);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('tub_theme', theme);
  }, [theme]);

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

  const handleSavePlan = (plan) => {
    const updated = saveTripPlan(plan);
    setSavedPlans(updated);
  };

  const handleRemovePlan = (id) => {
    const updated = removeTripPlan(id);
    setSavedPlans(updated);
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

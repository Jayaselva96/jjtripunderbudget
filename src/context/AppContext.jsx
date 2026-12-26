import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations } from '../data/translations';
import {
  getLanguage,
  setLanguageStorage,
  getSavedDestinations,
  toggleSavedDestination,
  getSavedPlans,
  saveTripPlan,
  updateTripPlan,
  removeTripPlan,
  normalizePlan,
  getLocalUsers,
  saveLocalUsers,
  hashPassword,
  verifyLocalPassword,
  deleteLocalAccountData,
} from '../utils/storage';
import { api, hasConfiguredBackend } from '../utils/api';
import { configureNativeShell, triggerHaptic } from '../utils/native';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [lang, setLang] = useState(getLanguage);
  const [theme, setTheme] = useState(() => localStorage.getItem('tub_theme') || 'light');
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('tub_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [savedIds, setSavedIds] = useState(() => getSavedDestinations(user?.email));
  const [savedPlans, setSavedPlans] = useState(() => getSavedPlans(user?.email));
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [syncError, setSyncError] = useState('');
  const [toasts, setToasts] = useState([]);
  const [installPrompt, setInstallPrompt] = useState(null);

  const showToast = useCallback((message, icon = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, icon }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2600);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('tub_theme', theme);
    configureNativeShell(theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0B1220' : '#0D223D');
    }
  }, [theme]);

  // Reload per-user local data whenever active user changes
  useEffect(() => {
    setSavedIds(getSavedDestinations(user?.email));
    setSavedPlans(getSavedPlans(user?.email));
    setSyncError('');
  }, [user?.email]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('Back online', 'success');
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('Offline mode — saved data available', 'info');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onAppInstalled = () => {
      setInstallPrompt(null);
      showToast('JJ Trip app installed!', 'success');
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, [showToast]);

  const promptInstallApp = async () => {
    if (!installPrompt) return false;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
      return true;
    }
    return false;
  };

  // Fetch cloud saved trips when backend API is configured and user has a cloud session
  useEffect(() => {
    if (!hasConfiguredBackend || !user || user.local) return;
    api
      .getSavedTrips()
      .then((trips) => {
        if (Array.isArray(trips)) {
          setSavedPlans(trips.map(normalizePlan));
          setSyncError('');
        }
      })
      .catch(() => {
        setSyncError('Offline or server unreachable — showing cached local trips.');
      });
  }, [user]);

  const loginUser = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (hasConfiguredBackend) {
      try {
        const data = await api.login(normalizedEmail, password);
        localStorage.setItem('tub_token', data.token);
        localStorage.setItem('tub_user', JSON.stringify(data.user));
        setUser(data.user);
        showToast(`Welcome back, ${data.user.name.split(' ')[0]}!`, 'success');
        return data.user;
      } catch (err) {
        if (err.message !== 'OFFLINE_MODE') throw err;
      }
    }

    const users = getLocalUsers();
    const match = users.find((u) => u.email === normalizedEmail);
    if (!match || !(await verifyLocalPassword(match.password, password))) {
      throw new Error('Account not found on this device or password does not match.');
    }
    // Upgrade legacy plaintext entry to SHA-256 hash silently
    if (!String(match.password).startsWith('sha256:')) {
      const upgraded = await hashPassword(password);
      saveLocalUsers(users.map((u) => (u.email === normalizedEmail ? { ...u, password: upgraded } : u)));
    }
    const safeUser = { name: match.name, email: match.email, role: 'user', local: true };
    localStorage.setItem('tub_token', `local_${Date.now()}`);
    localStorage.setItem('tub_user', JSON.stringify(safeUser));
    setUser(safeUser);
    showToast(`Welcome back, ${safeUser.name.split(' ')[0]}!`, 'success');
    return safeUser;
  };

  const registerUser = async (name, email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (hasConfiguredBackend) {
      try {
        const data = await api.register(name.trim(), normalizedEmail, password);
        localStorage.setItem('tub_token', data.token);
        localStorage.setItem('tub_user', JSON.stringify(data.user));
        setUser(data.user);
        showToast(`Account created for ${data.user.name.split(' ')[0]}!`, 'success');
        return data.user;
      } catch (err) {
        if (err.message !== 'OFFLINE_MODE') throw err;
      }
    }

    const users = getLocalUsers();
    if (users.some((u) => u.email === normalizedEmail)) {
      throw new Error('An account with this email already exists on this device.');
    }
    const passwordHash = await hashPassword(password);
    const newRecord = { name: name.trim(), email: normalizedEmail, password: passwordHash };
    saveLocalUsers([...users, newRecord]);
    const safeUser = { name: newRecord.name, email: newRecord.email, role: 'user', local: true };
    localStorage.setItem('tub_token', `local_${Date.now()}`);
    localStorage.setItem('tub_user', JSON.stringify(safeUser));
    setUser(safeUser);
    showToast(`Welcome, ${safeUser.name.split(' ')[0]}!`, 'success');
    return safeUser;
  };

  const resetLocalPassword = async (email, newPassword) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (hasConfiguredBackend) {
      try {
        return await api.forgotPassword(normalizedEmail, newPassword);
      } catch (err) {
        if (err.message !== 'OFFLINE_MODE') throw err;
      }
    }
    const users = getLocalUsers();
    const idx = users.findIndex((u) => u.email === normalizedEmail);
    if (idx === -1) {
      throw new Error('No local account found with that email.');
    }
    users[idx] = { ...users[idx], password: await hashPassword(newPassword) };
    saveLocalUsers(users);
    return { message: 'Password updated on this device. You can now sign in.' };
  };

  const logoutUser = () => {
    localStorage.removeItem('tub_token');
    localStorage.removeItem('tub_user');
    setUser(null);
    showToast('Signed out', 'info');
  };

  const deleteAccount = async () => {
    if (!user) return;
    if (hasConfiguredBackend && !user.local) {
      await api.deleteAccount();
    }
    deleteLocalAccountData(user.email);
    setSavedIds([]);
    setSavedPlans([]);
    setUser(null);
    showToast('Account and saved data deleted', 'info');
  };

  const toggleTheme = () => {
    triggerHaptic('light');
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleLanguage = () => {
    triggerHaptic('light');
    const next = lang === 'en' ? 'ta' : 'en';
    setLang(next);
    setLanguageStorage(next);
    showToast(next === 'ta' ? 'மொழி: தமிழ்' : 'Language: English', 'info');
  };

  const handleToggleSave = (id) => {
    triggerHaptic('medium');
    const existed = savedIds.includes(id);
    const updated = toggleSavedDestination(id, user?.email);
    setSavedIds(updated);
    showToast(existed ? 'Removed from saved places' : 'Saved for offline viewing', 'success');
  };

  const handleSavePlan = async (plan) => {
    triggerHaptic('medium');
    const normalized = normalizePlan(plan);
    if (hasConfiguredBackend && user && !user.local) {
      try {
        const created = await api.saveTrip({
          title: normalized.destination,
          destinationId: normalized.destinationId,
          destination: normalized.destination,
          state: normalized.state || '',
          budget: normalized.totalCost,
          days: normalized.days,
          travelers: normalized.travellers,
          notes: normalized.notes || '',
          itinerary: normalized.itinerary || [],
        });
        setSavedPlans((prev) => [normalizePlan({ ...normalized, ...created }), ...prev]);
        showToast('Trip plan synced to cloud!', 'success');
        return;
      } catch {
        setSyncError('Saved locally — cloud sync unavailable right now.');
      }
    }
    const updated = saveTripPlan(normalized, user?.email);
    setSavedPlans(updated);
    showToast('Trip plan saved on this device!', 'success');
  };

  const handleUpdatePlan = async (id, patch) => {
    triggerHaptic('medium');
    const updatedLocal = updateTripPlan(id, patch, user?.email);
    const nextPlan = updatedLocal.find((p) => String(p.id || p._id) === String(id));
    if (hasConfiguredBackend && user && !user.local && nextPlan) {
      try {
        await api.updateSavedTrip(id, {
          title: nextPlan.destination,
          destination: nextPlan.destination,
          budget: nextPlan.totalCost,
          days: nextPlan.days,
          travelers: nextPlan.travellers,
          notes: nextPlan.notes || '',
        });
        setSavedPlans(updatedLocal);
        showToast('Trip plan updated & synced!', 'success');
        return;
      } catch {
        setSyncError('Updated locally — cloud sync unavailable right now.');
      }
    }
    setSavedPlans(updatedLocal);
    showToast('Trip plan updated!', 'success');
  };

  const handleRemovePlan = async (id) => {
    triggerHaptic('light');
    if (hasConfiguredBackend && user && !user.local) {
      try {
        await api.deleteSavedTrip(id);
        setSavedPlans((prev) => prev.filter((p) => String(p._id || p.id) !== String(id)));
        showToast('Trip plan removed', 'info');
        return;
      } catch {
        setSyncError('Removed locally — cloud sync unavailable right now.');
      }
    }
    const updated = removeTripPlan(id, user?.email);
    setSavedPlans(updated);
    showToast('Trip plan removed', 'info');
  };

  const isCloudSynced = Boolean(hasConfiguredBackend && user && !user.local);
  const t = translations[lang] || translations.en;

  return (
    <AppContext.Provider
      value={{
        lang,
        t,
        toggleLanguage,
        theme,
        toggleTheme,
        isOnline,
        isCloudSynced,
        syncError,
        savedIds,
        handleToggleSave,
        savedPlans,
        user,
        loginUser,
        registerUser,
        resetLocalPassword,
        logoutUser,
        deleteAccount,
        handleSavePlan,
        handleUpdatePlan,
        handleRemovePlan,
        showToast,
        installPrompt,
        promptInstallApp,
        hasConfiguredBackend,
      }}
    >
      {children}
      {toasts.length > 0 && (
        <div className="toast-container" role="status" aria-live="polite">
          {toasts.map((item) => (
            <div key={item.id} className="toast">
              <span>{item.icon === 'success' ? '✓' : '•'}</span>
              <span>{item.message}</span>
            </div>
          ))}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}

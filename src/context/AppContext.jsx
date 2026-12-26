import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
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
import {
  loadCachedContent,
  saveCachedContent,
  compareSemver,
  CURRENT_APP_VERSION,
} from '../utils/contentSync';
import { configureNativeShell, triggerHaptic } from '../utils/native';

const AppContext = createContext();

export function AppProvider({ children }) {
  const initialCache = useRef(loadCachedContent()).current;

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

  // Dynamic CMS & Branding State (auto-synced with offline cache)
  const [destinations, setDestinations] = useState(initialCache.destinations);
  const [banners, setBanners] = useState(initialCache.banners);
  const [routes, setRoutes] = useState(initialCache.routes);
  const [appConfig, setAppConfig] = useState(initialCache.appConfig);
  const [contentVersion, setContentVersion] = useState(initialCache.contentVersion);
  const [lastSyncedAt, setLastSyncedAt] = useState(initialCache.lastSyncedAt);
  const [isSyncing, setIsSyncing] = useState(false);

  const showToast = useCallback((message, icon = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, icon }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2600);
  }, []);

  const syncContent = useCallback(
    async (force = false) => {
      if (!hasConfiguredBackend || !navigator.onLine) return;
      setIsSyncing(true);
      try {
        const verRes = await api.getContentVersion();
        const remoteVersion = Number(verRes?.contentVersion || 0);
        if (!force && remoteVersion > 0 && remoteVersion === contentVersion) {
          setLastSyncedAt(new Date().toISOString());
          setIsSyncing(false);
          return;
        }

        const [remoteDest, remoteBanners, remoteRoutes, remoteCfg, remoteAppVer] = await Promise.all([
          api.getDestinations().catch(() => null),
          api.getBanners().catch(() => null),
          api.getRoutes().catch(() => null),
          api.getAppConfig().catch(() => null),
          api.getAppVersion().catch(() => null),
        ]);

        const nextDest = Array.isArray(remoteDest) && remoteDest.length > 0 ? remoteDest : destinations;
        const nextBanners = Array.isArray(remoteBanners) ? remoteBanners : banners;
        const nextRoutes = Array.isArray(remoteRoutes) && remoteRoutes.length > 0 ? remoteRoutes : routes;
        const nextConfig = {
          ...appConfig,
          ...(remoteCfg || {}),
          ...(remoteAppVer || {}),
        };
        const syncedAt = new Date().toISOString();

        setDestinations(nextDest);
        setBanners(nextBanners);
        setRoutes(nextRoutes);
        setAppConfig(nextConfig);
        setContentVersion(remoteVersion || nextConfig.contentVersion || 1);
        setLastSyncedAt(syncedAt);
        setSyncError('');

        saveCachedContent({
          destinations: nextDest,
          banners: nextBanners,
          routes: nextRoutes,
          appConfig: nextConfig,
          contentVersion: remoteVersion || nextConfig.contentVersion || 1,
          lastSyncedAt: syncedAt,
        });
      } catch {
        setSyncError('Offline or server unreachable — showing cached data.');
      } finally {
        setIsSyncing(false);
      }
    },
    [contentVersion, destinations, banners, routes, appConfig]
  );

  // Sync automatically on launch & every 5 minutes when visible
  useEffect(() => {
    if (!hasConfiguredBackend) return undefined;
    syncContent(false);
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') syncContent(false);
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  useEffect(() => {
    setSavedIds(getSavedDestinations(user?.email));
    setSavedPlans(getSavedPlans(user?.email));
    setSyncError('');
  }, [user?.email]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('Back online — checking for updates', 'success');
      if (hasConfiguredBackend) syncContent(false);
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
  }, [showToast, syncContent]);

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onAppInstalled = () => {
      setInstallPrompt(null);
      showToast('TRUNDET app installed!', 'success');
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
  const updateAvailable = compareSemver(CURRENT_APP_VERSION, appConfig?.latestVersion) < 0;
  const updateMandatory =
    Boolean(appConfig?.updateMandatory && updateAvailable) ||
    compareSemver(CURRENT_APP_VERSION, appConfig?.minSupportedVersion) < 0;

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
        // Dynamic CMS & Versioning
        destinations,
        banners,
        routes,
        appConfig,
        contentVersion,
        lastSyncedAt,
        isSyncing,
        syncContent,
        updateAvailable,
        updateMandatory,
        appVersionInfo: appConfig,
        currentAppVersion: CURRENT_APP_VERSION,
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

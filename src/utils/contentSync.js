import { destinations as bundledDestinations } from '../data/destinations';
import { travelOptions as bundledRoutes } from '../data/travelOptions';

const CACHE_KEY = 'trundet_content_cache_v1';
export const CURRENT_APP_VERSION = '1.1.0';

export const DEFAULT_APP_CONFIG = {
  appName: 'TRUNDET',
  tagline: 'Explore More • Spend Less',
  logoUrl: '',
  websiteLogoUrl: '',
  announcement: '',
  announcementActive: false,
  contentVersion: 1,
  latestVersion: CURRENT_APP_VERSION,
  minSupportedVersion: '1.0.0',
  updateMessage: 'A newer version of TRUNDET is available with improvements and fixes.',
  updateMandatory: false,
  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.jjtripunderbudget.app',
};

export function compareSemver(a, b) {
  const pa = String(a || '0.0.0').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0.0.0').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i += 1) {
    if ((pa[i] || 0) < (pb[i] || 0)) return -1;
    if ((pa[i] || 0) > (pb[i] || 0)) return 1;
  }
  return 0;
}

export function loadCachedContent() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) {
      return {
        destinations: bundledDestinations,
        banners: [],
        routes: bundledRoutes,
        appConfig: DEFAULT_APP_CONFIG,
        contentVersion: 0,
        lastSyncedAt: null,
        source: 'bundled',
      };
    }
    const parsed = JSON.parse(raw);
    return {
      destinations:
        Array.isArray(parsed.destinations) && parsed.destinations.length > 0
          ? parsed.destinations
          : bundledDestinations,
      banners: Array.isArray(parsed.banners) ? parsed.banners : [],
      routes:
        Array.isArray(parsed.routes) && parsed.routes.length > 0
          ? parsed.routes
          : bundledRoutes,
      appConfig: { ...DEFAULT_APP_CONFIG, ...(parsed.appConfig || {}) },
      contentVersion: Number(parsed.contentVersion || 0),
      lastSyncedAt: parsed.lastSyncedAt || null,
      source: 'cache',
    };
  } catch {
    return {
      destinations: bundledDestinations,
      banners: [],
      routes: bundledRoutes,
      appConfig: DEFAULT_APP_CONFIG,
      contentVersion: 0,
      lastSyncedAt: null,
      source: 'bundled',
    };
  }
}

export function saveCachedContent(payload) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Storage full or unavailable
  }
}

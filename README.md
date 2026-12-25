# JJ Trip Under Budget — Mobile App & PWA

**Explore More • Spend Less** — An offline-first Android app and installable Progressive Web App (PWA) for planning affordable trips across all 28 Indian states and 8 union territories.

## Download Android App

- **Direct APK Download (v1.0.0 — 6.6 MB)**: **[Download jj-trip-under-budget-debug.apk](https://github.com/Jayaselva96/jjtripunderbudget/raw/main/releases/jj-trip-under-budget-debug.apk)**
- **Releases Page**: [GitHub Releases](https://github.com/Jayaselva96/jjtripunderbudget/releases)

1. Tap the download link above on your Android phone.
2. Open `jj-trip-under-budget-debug.apk` once downloaded.
3. Tap to install (enable **Install unknown apps** if prompted by Android).

## Key Features

- **Mobile-First App Shell**: Branded splash screen, sticky translucent top bar, native-style 5-tab Bottom Navigation (`Home`, `Explore`, `Planner`, `Saved`, `More` slide-up sheet), safe-area insets, and smooth page transitions.
- **Offline-First**: Built-in destination catalog (36+ destinations across 28 states & 8 UTs), local trip plan saving, offline-capable local user accounts, bundled hero artwork, and service worker caching.
- **Dark Mode & Bilingual Support**: Full high-contrast light/dark themes and instant English / தமிழ் switching.
- **JJ Travel AI**: Context-aware bilingual trip assistant with instant offline responses and optional live backend integration (`VITE_API_URL`).
- **Specialized Travel Tools**:
  - Trip Budget Calculator (Backpacker / Standard / Comfort tiers + Share & Export)
  - Bus, Train & Flight Travel Comparison
  - Bike & Scooter Rentals Calculator (Leh-Ladakh, Manali, Goa, Ooty, Munnar, Coorg, Rishikesh)
  - Complete Leh-Ladakh High-Altitude Guide (5, 7, 10 & 15-day itineraries)
- **Native Capacitor Integration**: Hardware back-button handling, StatusBar theming, SplashScreen coordination, Haptic feedback, and native Share sheet.

## Tech Stack

- **Frontend**: React 18, React Router 6 (`HashRouter`), Vite 5, Lucide Icons, Vanilla CSS Design System
- **Mobile Runtime**: Capacitor 6 (Android — `@capacitor/app`, `@capacitor/status-bar`, `@capacitor/splash-screen`, `@capacitor/haptics`, `@capacitor/share`)
- **PWA**: Web App Manifest (`public/manifest.webmanifest`) with shortcuts & maskable icons + offline Service Worker (`public/sw.js`)
- **Optional Backend**: Express + MongoDB API (`server/` & `backend/`) — connect anytime by setting `VITE_API_URL`

## Development & Build

```bash
# Install dependencies
npm install

# Run web dev server
npm run dev

# Build production web & PWA bundle
npm run build

# Build and sync assets into Capacitor Android project
npm run cap:sync

# Compile Android debug APK
npm run android:apk
```

The compiled debug APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

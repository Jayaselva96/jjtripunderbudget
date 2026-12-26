import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Globe, Sun, Moon, User, LogOut, WifiOff, Download, Settings } from 'lucide-react';
import { useApp } from '../context/AppContext';
import AuthModal from './AuthModal';

export default function Navbar() {
  const {
    lang,
    t,
    toggleLanguage,
    theme,
    toggleTheme,
    isOnline,
    savedIds,
    savedPlans,
    user,
    logoutUser,
    installPrompt,
    promptInstallApp,
    appConfig,
  } = useApp();
  const [authOpen, setAuthOpen] = useState(false);

  const logoSrc = appConfig?.logoUrl || './icon-192.png';
  const brandTitle = appConfig?.appName || t.brand;
  const brandTagline = appConfig?.tagline || t.tagline;

  const totalSaved = savedIds.length + savedPlans.length;
  const links = [
    { to: '/', label: t.nav.home },
    { to: '/explore', label: t.nav.explore },
    { to: '/places', label: t.nav.places },
    { to: '/compare', label: t.nav.compare },
    { to: '/budget-trips', label: t.nav.budget },
    { to: '/planner', label: t.nav.planner },
    { to: '/saved', label: `${t.nav.saved} (${totalSaved})` },
  ];

  return (
    <header className="navbar">
      {appConfig?.announcementActive && appConfig?.announcement && (
        <div
          style={{
            background: 'var(--brand-navy)',
            color: '#FFFFFF',
            textAlign: 'center',
            padding: '6px 14px',
            fontSize: '0.78rem',
            fontWeight: 600,
          }}
        >
          {appConfig.announcement}
        </div>
      )}
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <img
            src={logoSrc}
            alt={brandTitle}
            className="brand-mark"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = './icon-192.png';
            }}
          />
          <div className="brand-text-wrap">
            <span className="brand-title">{brandTitle}</span>
            <span className="brand-sub">{brandTagline}</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          {!isOnline && (
            <span className="offline-pill" title={t.nav.offline}>
              <WifiOff size={13} />
              <span className="hide-xs">{t.nav.offline}</span>
            </span>
          )}

          {installPrompt && (
            <button
              type="button"
              className="icon-pill-btn hide-xs"
              onClick={promptInstallApp}
              title={t.nav.install}
            >
              <Download size={14} />
              <span>{t.nav.install}</span>
            </button>
          )}

          <Link
            to="/settings"
            className="icon-pill-btn icon-only"
            aria-label={t.nav.settings}
            title={t.nav.settings}
          >
            <Settings size={16} />
          </Link>

          <button
            type="button"
            className="icon-pill-btn icon-only"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            title={theme === 'light' ? t.bottomNav.darkMode : t.bottomNav.lightMode}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          <button
            type="button"
            className="lang-toggle"
            onClick={toggleLanguage}
            aria-label="Switch language"
          >
            <Globe size={14} />
            <span>{lang === 'en' ? 'தமிழ்' : 'EN'}</span>
          </button>

          {user ? (
            <button
              type="button"
              className="lang-toggle hide-xs"
              onClick={logoutUser}
              title={`${t.settings.signedInAs} ${user.name}`}
            >
              <LogOut size={14} />
              <span>{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              className="lang-toggle hide-xs"
              onClick={() => setAuthOpen(true)}
              aria-label={t.nav.signIn}
            >
              <User size={14} />
              <span>{t.nav.signIn}</span>
            </button>
          )}
        </div>
      </div>

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </header>
  );
}

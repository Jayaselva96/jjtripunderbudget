import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Compass, Menu, X, Globe, Sun, Moon, User, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import AuthModal from './AuthModal';

export default function Navbar() {
  const { lang, t, toggleLanguage, theme, toggleTheme, savedIds, user, logoutUser } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const links = [
    { to: '/', label: t.nav.home },
    { to: '/explore', label: t.nav.explore },
    { to: '/places', label: t.nav.places },
    { to: '/compare', label: t.nav.compare },
    { to: '/budget-trips', label: t.nav.budget },
    { to: '/planner', label: t.nav.planner },
    { to: '/saved', label: `${t.nav.saved} (${savedIds.length})` },
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
          <img
            src="/logo.jpg"
            alt="JJ Trip Under Budget"
            style={{ height: 38, width: 'auto', borderRadius: 6, objectFit: 'contain' }}
          />
          <span>{t.brand}</span>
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
          <button
            type="button"
            className="lang-toggle"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          >
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          </button>

          <button
            type="button"
            className="lang-toggle"
            onClick={toggleLanguage}
            aria-label="Switch language"
          >
            <Globe size={15} />
            <span>{lang === 'en' ? 'தமிழ்' : 'English'}</span>
          </button>

          {user ? (
            <button
              type="button"
              className="lang-toggle"
              onClick={logoutUser}
              title={`Signed in as ${user.name} (Click to sign out)`}
            >
              <LogOut size={15} />
              <span>{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              className="lang-toggle"
              onClick={() => setAuthOpen(true)}
              aria-label="Sign in"
            >
              <User size={15} />
              <span>Sign In</span>
            </button>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setMobileOpen(false)}
          >
            {link.label}
          </NavLink>
        ))}
      </div>
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </header>
  );
}

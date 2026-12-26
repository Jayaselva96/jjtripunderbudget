import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Compass,
  Calculator,
  Heart,
  Grid,
  Train,
  Bike,
  Mountain,
  Wallet,
  MapPin,
  User,
  LogOut,
  Moon,
  Sun,
  Globe,
  Download,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { triggerHaptic } from '../utils/native';
import AuthModal from './AuthModal';

export default function BottomNav() {
  const {
    t,
    lang,
    toggleLanguage,
    theme,
    toggleTheme,
    savedIds,
    savedPlans,
    user,
    logoutUser,
    installPrompt,
    promptInstallApp,
  } = useApp();
  const [moreOpen, setMoreOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const totalSaved = savedIds.length + savedPlans.length;
  const morePaths = ['/compare', '/bike-rentals', '/leh-ladakh', '/budget-trips', '/places', '/admin'];
  const isMoreActive = morePaths.some((p) => location.pathname.startsWith(p));

  const goTo = (path) => {
    triggerHaptic('light');
    setMoreOpen(false);
    navigate(path);
  };

  return (
    <>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
          onClick={() => triggerHaptic('light')}
        >
          <Home size={20} strokeWidth={2.1} />
          <span>Home</span>
        </NavLink>

        <NavLink
          to="/explore"
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
          onClick={() => triggerHaptic('light')}
        >
          <Compass size={20} strokeWidth={2.1} />
          <span>Explore</span>
        </NavLink>

        <NavLink
          to="/planner"
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
          onClick={() => triggerHaptic('light')}
        >
          <Calculator size={20} strokeWidth={2.1} />
          <span>Planner</span>
        </NavLink>

        <NavLink
          to="/saved"
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
          onClick={() => triggerHaptic('light')}
        >
          <Heart size={20} strokeWidth={2.1} />
          {totalSaved > 0 && <span className="bottom-nav-badge">{totalSaved > 9 ? '9+' : totalSaved}</span>}
          <span>Saved</span>
        </NavLink>

        <button
          type="button"
          className={`bottom-nav-item ${isMoreActive || moreOpen ? 'active' : ''}`}
          onClick={() => {
            triggerHaptic('light');
            setMoreOpen((prev) => !prev);
          }}
        >
          <Grid size={20} strokeWidth={2.1} />
          <span>More</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="sheet-backdrop" onClick={() => setMoreOpen(false)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h3 style={{ fontSize: '1.15rem' }}>More Features</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Tools, guides & app preferences
                </p>
              </div>
              <button
                type="button"
                className="icon-pill-btn icon-only"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>

            <div className="sheet-grid">
              <button type="button" className="sheet-tile" onClick={() => goTo('/places')}>
                <span className="sheet-tile-icon"><MapPin size={18} /></span>
                <span>{t.nav.places}</span>
              </button>
              <button type="button" className="sheet-tile" onClick={() => goTo('/compare')}>
                <span className="sheet-tile-icon"><Train size={18} /></span>
                <span>{t.nav.compare}</span>
              </button>
              <button type="button" className="sheet-tile" onClick={() => goTo('/budget-trips')}>
                <span className="sheet-tile-icon"><Wallet size={18} /></span>
                <span>{t.nav.budget}</span>
              </button>
              <button type="button" className="sheet-tile" onClick={() => goTo('/bike-rentals')}>
                <span className="sheet-tile-icon"><Bike size={18} /></span>
                <span>Bike Rentals</span>
              </button>
              <button type="button" className="sheet-tile" onClick={() => goTo('/leh-ladakh')}>
                <span className="sheet-tile-icon"><Mountain size={18} /></span>
                <span>Leh-Ladakh</span>
              </button>
              <button
                type="button"
                className="sheet-tile"
                onClick={() => {
                  setMoreOpen(false);
                  if (user) {
                    logoutUser();
                  } else {
                    setAuthOpen(true);
                  }
                }}
              >
                <span className="sheet-tile-icon">{user ? <LogOut size={18} /> : <User size={18} />}</span>
                <span>{user ? `Sign Out (${user.name.split(' ')[0]})` : 'Sign In'}</span>
              </button>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={toggleTheme}>
                {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
                {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
              </button>
              <button type="button" className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={toggleLanguage}>
                <Globe size={15} />
                {lang === 'en' ? 'தமிழ்' : 'English'}
              </button>
            </div>

            {installPrompt && (
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 12 }}
                onClick={async () => {
                  await promptInstallApp();
                  setMoreOpen(false);
                }}
              >
                <Download size={16} />
                Install JJ Trip App
              </button>
            )}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 14, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <button
                type="button"
                onClick={() => goTo('/privacy')}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', textDecoration: 'underline', cursor: 'pointer' }}
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => goTo('/delete-account')}
                style={{ background: 'none', border: 'none', color: 'var(--danger)', textDecoration: 'underline', cursor: 'pointer' }}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  );
}

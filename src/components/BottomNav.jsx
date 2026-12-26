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
  Settings,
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
  const bn = t.bottomNav;

  const totalSaved = savedIds.length + savedPlans.length;
  const morePaths = ['/compare', '/bike-rentals', '/leh-ladakh', '/budget-trips', '/places', '/settings', '/admin'];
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
          <span>{bn.home}</span>
        </NavLink>

        <NavLink
          to="/explore"
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
          onClick={() => triggerHaptic('light')}
        >
          <Compass size={20} strokeWidth={2.1} />
          <span>{bn.explore}</span>
        </NavLink>

        <NavLink
          to="/planner"
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
          onClick={() => triggerHaptic('light')}
        >
          <Calculator size={20} strokeWidth={2.1} />
          <span>{bn.planner}</span>
        </NavLink>

        <NavLink
          to="/saved"
          className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
          onClick={() => triggerHaptic('light')}
        >
          <Heart size={20} strokeWidth={2.1} />
          {totalSaved > 0 && <span className="bottom-nav-badge">{totalSaved > 9 ? '9+' : totalSaved}</span>}
          <span>{bn.saved}</span>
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
          <span>{bn.more}</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="sheet-backdrop" onClick={() => setMoreOpen(false)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div>
                <h3 style={{ fontSize: '1.15rem' }}>{bn.moreFeatures}</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {bn.moreSub}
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
                <span>{bn.bikeRentals}</span>
              </button>
              <button type="button" className="sheet-tile" onClick={() => goTo('/leh-ladakh')}>
                <span className="sheet-tile-icon"><Mountain size={18} /></span>
                <span>{bn.lehLadakh}</span>
              </button>
              <button type="button" className="sheet-tile" onClick={() => goTo('/settings')}>
                <span className="sheet-tile-icon"><Settings size={18} /></span>
                <span>{bn.settings}</span>
              </button>
              <button
                type="button"
                className="sheet-tile"
                style={{ gridColumn: '1 / -1' }}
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
                <span>{user ? `${t.nav.signOut} (${user.name.split(' ')[0]})` : t.nav.signIn}</span>
              </button>
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={toggleTheme}>
                {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
                {theme === 'light' ? bn.darkMode : bn.lightMode}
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
                {bn.installApp}
              </button>
            )}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 14, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <button
                type="button"
                onClick={() => goTo('/privacy')}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', textDecoration: 'underline', cursor: 'pointer' }}
              >
                {bn.privacyPolicy}
              </button>
              <button
                type="button"
                onClick={() => goTo('/delete-account')}
                style={{ background: 'none', border: 'none', color: 'var(--danger)', textDecoration: 'underline', cursor: 'pointer' }}
              >
                {bn.deleteAccount}
              </button>
            </div>
          </div>
        </div>
      )}

      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  );
}

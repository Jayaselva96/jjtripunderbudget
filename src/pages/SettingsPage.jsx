import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Globe,
  Sun,
  Moon,
  User,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Cloud,
  Smartphone,
  Settings as SettingsIcon,
  Lock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function SettingsPage() {
  const {
    t,
    lang,
    toggleLanguage,
    theme,
    toggleTheme,
    user,
    logoutUser,
    isCloudSynced,
    contentVersion,
    currentAppVersion,
    isSyncing,
    syncContent,
  } = useApp();
  const navigate = useNavigate();
  const s = t.settings;

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <SettingsIcon size={24} color="var(--orange)" />
            <h1 style={{ margin: 0 }}>{s.title}</h1>
          </div>
          <p>{s.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 680, display: 'grid', gap: 18 }}>
          {/* Language */}
          <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--navy)' }}>
                <Globe size={18} color="var(--orange)" />
                <span>{s.languageTitle}</span>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>{s.languageSub}</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`chip ${lang === 'en' ? 'active' : ''}`}
                onClick={() => { if (lang !== 'en') toggleLanguage(); }}
              >
                English
              </button>
              <button
                type="button"
                className={`chip ${lang === 'ta' ? 'active' : ''}`}
                onClick={() => { if (lang !== 'ta') toggleLanguage(); }}
              >
                தமிழ்
              </button>
            </div>
          </div>

          {/* Appearance */}
          <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--navy)' }}>
                {theme === 'light' ? <Sun size={18} color="var(--orange)" /> : <Moon size={18} color="var(--orange)" />}
                <span>{s.themeTitle}</span>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>{s.themeSub}</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`chip ${theme === 'light' ? 'active' : ''}`}
                onClick={() => { if (theme !== 'light') toggleTheme(); }}
              >
                <Sun size={13} style={{ marginRight: 4 }} /> {s.light}
              </button>
              <button
                type="button"
                className={`chip ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => { if (theme !== 'dark') toggleTheme(); }}
              >
                <Moon size={13} style={{ marginRight: 4 }} /> {s.dark}
              </button>
            </div>
          </div>

          {/* Content & Sync */}
          <div className="card" style={{ padding: 20, display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--navy)' }}>
                {isCloudSynced ? <Cloud size={18} color="var(--teal)" /> : <Smartphone size={18} color="var(--orange)" />}
                <span>{s.syncTitle}</span>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => syncContent(true)} disabled={isSyncing}>
                <RefreshCw size={14} /> {isSyncing ? s.syncing : s.syncNow}
              </button>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'grid', gap: 4 }}>
              <span>{isCloudSynced ? s.syncStatusOnline : s.syncStatusOffline}</span>
              <span>{s.contentVer}: <strong>v{contentVersion}</strong> • {s.appVer}: <strong>v{currentAppVersion}</strong></span>
            </div>
          </div>

          {/* Account */}
          <div className="card" style={{ padding: 20, display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--navy)' }}>
              <User size={18} color="var(--orange)" />
              <span>{s.accountTitle}</span>
            </div>
            {user ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  {s.signedInAs}: <strong style={{ color: 'var(--navy)' }}>{user.name}</strong> ({user.email})
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    logoutUser();
                    navigate('/', { replace: true });
                  }}
                >
                  <LogOut size={14} /> {s.signOut}
                </button>
              </div>
            ) : (
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: 0 }}>{s.notSignedIn}</p>
            )}
          </div>

          {/* Privacy & Legal */}
          <div className="card" style={{ padding: 20, display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--navy)' }}>
              <ShieldCheck size={18} color="var(--teal)" />
              <span>{s.legalTitle}</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Link to="/privacy" className="btn btn-outline btn-sm">
                <ShieldCheck size={14} /> {s.privacyPolicy}
              </Link>
              <Link to="/delete-account" className="btn btn-outline btn-sm" style={{ color: 'var(--danger)', borderColor: 'var(--danger)' }}>
                <Trash2 size={14} /> {s.deleteAccount}
              </Link>
              <Link to="/admin/login" className="btn btn-outline btn-sm">
                <Lock size={14} /> {s.adminCms}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

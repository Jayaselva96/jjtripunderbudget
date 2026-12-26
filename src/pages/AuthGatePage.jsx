import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Globe,
  Sun,
  Moon,
  ShieldCheck,
  ArrowRight,
  Compass,
  Calculator,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { triggerHaptic } from '../utils/native';

export default function AuthGatePage() {
  const {
    lang,
    toggleLanguage,
    theme,
    toggleTheme,
    loginUser,
    registerUser,
    resetLocalPassword,
    hasConfiguredBackend,
  } = useApp();

  const [mode, setMode] = useState('register'); // 'register' | 'login' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const isTa = lang === 'ta';

  const switchMode = (nextMode) => {
    triggerHaptic('light');
    setMode(nextMode);
    setError('');
    setSuccess('');
    setShowPassword(false);
  };

  const isValidEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
  const isStrongPassword = (pwd) => pwd.length >= 6;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (mode === 'register' && name.trim().length < 2) {
      setError(isTa ? 'உங்கள் பெயரை உள்ளிடவும் (குறைந்தது 2 எழுத்துகள்).' : 'Please enter your name (at least 2 characters).');
      return;
    }

    if (!isValidEmail(email)) {
      setError(isTa ? 'சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.' : 'Please enter a valid email address.');
      return;
    }

    if (!isStrongPassword(password)) {
      setError(
        isTa
          ? 'கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.'
          : 'Password must be at least 6 characters long.'
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        await registerUser(name.trim(), email.trim(), password);
      } else if (mode === 'login') {
        await loginUser(email.trim(), password);
      } else {
        const res = await resetLocalPassword(email.trim(), password);
        setSuccess(res.message || (isTa ? 'கடவுச்சொல் மாற்றப்பட்டது! இப்போது உள்நுழையவும்.' : 'Password updated! You can now sign in.'));
        setMode('login');
        setPassword('');
      }
    } catch (err) {
      setError(err.message || (isTa ? 'ஏதோ தவறு ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.' : 'Something went wrong. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-gate">
      <img src="./hero-india.jpg" alt="" className="auth-gate-bg" />
      <div className="auth-gate-overlay" />

      <div className="auth-gate-topbar">
        <button
          type="button"
          className="auth-gate-pill"
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          <span>{theme === 'light' ? (isTa ? 'இருள்' : 'Dark') : (isTa ? 'ஒளி' : 'Light')}</span>
        </button>

        <button
          type="button"
          className="auth-gate-pill"
          onClick={toggleLanguage}
          aria-label="Switch language"
        >
          <Globe size={15} />
          <span>{isTa ? 'English' : 'தமிழ்'}</span>
        </button>
      </div>

      <div className="auth-gate-content">
        {/* Brand Header */}
        <div className="auth-gate-brand">
          <img
            src="./icon-192.png"
            alt="JJ Trip Under Budget"
            className="auth-gate-logo"
          />
          <h1 className="auth-gate-title">JJ Trip Under Budget</h1>
          <p className="auth-gate-tagline">
            {isTa ? 'அதிகம் சுற்றுங்கள் • குறைவாகச் செலவிடுங்கள்' : 'Explore More • Spend Less'}
          </p>
        </div>

        {/* Auth Card */}
        <div className="auth-gate-card">
          {mode !== 'forgot' ? (
            <div className="auth-tabs" role="tablist" aria-label="Account access">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
                onClick={() => switchMode('register')}
              >
                {isTa ? 'கணக்கு உருவாக்கு' : 'Sign Up'}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
                onClick={() => switchMode('login')}
              >
                {isTa ? 'உள்நுழை' : 'Sign In'}
              </button>
            </div>
          ) : (
            <div style={{ marginBottom: 14 }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: 4 }}>
                {isTa ? 'கடவுச்சொல் மீட்டமை' : 'Reset Password'}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {isTa
                  ? 'பதிவுசெய்த மின்னஞ்சல் மற்றும் புதிய கடவுச்சொல்லை உள்ளிடவும்.'
                  : 'Enter your email and choose a new password.'}
              </p>
            </div>
          )}

          {mode !== 'forgot' && (
            <p className="auth-gate-subtitle">
              {mode === 'register'
                ? isTa
                  ? 'இந்தியா முழுவதும் பட்ஜெட் பயணங்களை திட்டமிட உங்கள் இலவச கணக்கை உருவாக்கவும்.'
                  : 'Create your free account to unlock 36+ destinations & budget planning.'
                : isTa
                  ? 'மீண்டும் வருக! தொடர உங்கள் கணக்கில் உள்நுழையவும்.'
                  : 'Welcome back! Sign in to continue exploring India under budget.'}
            </p>
          )}

          {error && (
            <div className="auth-alert auth-alert-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="auth-alert auth-alert-success" role="status">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {mode === 'register' && (
              <div className="form-group">
                <label htmlFor="gate-name" className="form-label">
                  {isTa ? 'முழுப் பெயர்' : 'Full Name'}
                </label>
                <div className="auth-input-wrap">
                  <User size={17} className="auth-input-icon" />
                  <input
                    id="gate-name"
                    type="text"
                    autoComplete="name"
                    className="form-control auth-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isTa ? 'உங்கள் பெயர்' : 'e.g. Jaya Kumar'}
                    required
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="gate-email" className="form-label">
                {isTa ? 'மின்னஞ்சல்' : 'Email Address'}
              </label>
              <div className="auth-input-wrap">
                <Mail size={17} className="auth-input-icon" />
                <input
                  id="gate-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className="form-control auth-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="gate-password" className="form-label">
                {mode === 'forgot'
                  ? isTa
                    ? 'புதிய கடவுச்சொல்'
                    : 'New Password'
                  : isTa
                    ? 'கடவுச்சொல்'
                    : 'Password'}
              </label>
              <div className="auth-input-wrap">
                <Lock size={17} className="auth-input-icon" />
                <input
                  id="gate-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className="form-control auth-input auth-input-pw"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === 'login'
                      ? isTa
                        ? 'உங்கள் கடவுச்சொல்'
                        : 'Enter your password'
                      : isTa
                        ? 'குறைந்தது 6 எழுத்துகள்'
                        : 'Minimum 6 characters'
                  }
                  required
                />
                <button
                  type="button"
                  className="auth-pw-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={loading}
            >
              <span>
                {loading
                  ? isTa
                    ? 'காத்திருக்கவும்...'
                    : 'Please wait...'
                  : mode === 'register'
                    ? isTa
                      ? 'கணக்கு உருவாக்கி தொடங்கவும்'
                      : 'Create Account & Explore'
                    : mode === 'login'
                      ? isTa
                        ? 'உள்நுழைந்து தொடங்கவும்'
                        : 'Sign In & Explore'
                      : isTa
                        ? 'கடவுச்சொல்லை மாற்று'
                        : 'Update Password'}
              </span>
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>

          <div className="auth-gate-footer-links">
            {mode === 'login' && (
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => switchMode('forgot')}
              >
                {isTa ? 'கடவுச்சொல் மறந்துவிட்டதா?' : 'Forgot Password?'}
              </button>
            )}
            {mode === 'forgot' && (
              <button
                type="button"
                className="auth-link-btn"
                onClick={() => switchMode('login')}
              >
                {isTa ? '← உள்நுழைவுக்குத் திரும்பு' : '← Back to Sign In'}
              </button>
            )}
          </div>

          <div className="auth-trust-badge">
            <ShieldCheck size={15} />
            <span>
              {hasConfiguredBackend
                ? isTa
                  ? 'உங்கள் பயணத் திட்டங்கள் பாதுகாப்பாக ஒத்திசைக்கப்படும்.'
                  : 'Your saved trips sync securely across devices.'
                : isTa
                  ? 'ஆஃப்லைனில் வேலை செய்யும் — உங்கள் சாதனத்தில் பாதுகாப்பாக சேமிக்கப்படும்.'
                  : 'Works offline — saved securely on this device.'}
            </span>
          </div>
        </div>

        {/* Highlights row below card */}
        <div className="auth-gate-features">
          <span><Compass size={14} /> {isTa ? '36+ இடங்கள்' : '36+ Destinations'}</span>
          <span><Calculator size={14} /> {isTa ? 'பட்ஜெட் கணிப்பான்' : 'Budget Planner'}</span>
          <span><Sparkles size={14} /> {isTa ? 'AI பயண வழிகாட்டி' : 'AI Guide'}</span>
        </div>

        <Link
          to="/privacy"
          style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.72)', textDecoration: 'underline' }}
        >
          {isTa ? 'தனியுரிமைக் கொள்கை' : 'Privacy Policy'}
        </Link>
      </div>
    </div>
  );
}

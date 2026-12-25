import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, RefreshCw, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AuthModal({ onClose }) {
  const { loginUser, registerUser, resetLocalPassword, hasConfiguredBackend } = useApp();
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaSeed, setCaptchaSeed] = useState(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const challenge = useMemo(() => {
    const a = Math.floor(Math.random() * 8) + 2;
    const b = Math.floor(Math.random() * 8) + 1;
    return { a, b, answer: String(a + b) };
  }, [mode, captchaSeed]);

  const refreshCaptcha = () => {
    setCaptchaSeed((s) => s + 1);
    setCaptchaInput('');
  };

  const isStrongPassword = (pwd) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(pwd);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if ((mode === 'register' || mode === 'forgot') && !isStrongPassword(password)) {
      setError('Password must be 8+ chars with uppercase, lowercase, number, and symbol (e.g. @, #, !).');
      return;
    }

    if (captchaInput.trim() !== challenge.answer) {
      setError('Verification answer is incorrect. Please try again.');
      refreshCaptcha();
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        await loginUser(email, password);
        onClose();
      } else if (mode === 'register') {
        await registerUser(name, email, password);
        onClose();
      } else {
        const res = await resetLocalPassword(email, password);
        setSuccess(res.message || 'Password updated! You can now sign in.');
        setMode('login');
        setPassword('');
        setCaptchaInput('');
      }
    } catch (err) {
      setError(err.message || 'Request failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(7, 17, 32, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: 420,
          padding: 26,
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: 22,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            background: 'var(--bg-ivory-alt)',
            border: '1px solid var(--border)',
            borderRadius: '50%',
            width: 32,
            height: 32,
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            color: 'var(--text-muted)',
          }}
        >
          <X size={16} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <img src="./icon-192.png" alt="" style={{ width: 34, height: 34, borderRadius: 9 }} />
          <h3 style={{ fontSize: '1.25rem' }}>
            {mode === 'login' ? 'Welcome Back' : mode === 'register' ? 'Create Account' : 'Reset Password'}
          </h3>
        </div>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: 14 }}>
          {hasConfiguredBackend
            ? mode === 'login'
              ? 'Sign in to sync your saved trips across devices.'
              : mode === 'register'
                ? 'Save and sync your budget trip plans everywhere.'
                : 'Enter your registered email and a new password.'
            : 'Offline-first profile — stored securely on this device.'}
        </p>

        {!hasConfiguredBackend && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--teal-light)',
              color: 'var(--teal)',
              padding: '8px 12px',
              borderRadius: 10,
              fontSize: '0.78rem',
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            <ShieldCheck size={15} />
            <span>Works offline without needing a live server.</span>
          </div>
        )}

        {error && (
          <div
            style={{
              background: 'var(--danger-bg)',
              color: 'var(--danger)',
              padding: '9px 12px',
              borderRadius: 10,
              fontSize: '0.84rem',
              marginBottom: 12,
              fontWeight: 500,
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            style={{
              background: 'var(--success-bg)',
              color: 'var(--success)',
              padding: '9px 12px',
              borderRadius: 10,
              fontSize: '0.84rem',
              marginBottom: 12,
              fontWeight: 500,
            }}
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Name</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Your name"
              />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
            />
          </div>
          <div className="form-group">
            <label className="form-label">{mode === 'forgot' ? 'New Password' : 'Password'}</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === 'login' ? 6 : 8}
              placeholder={mode === 'login' ? 'Enter your password' : 'Min 8 chars: A-Z, a-z, 0-9, symbol'}
            />
            {mode !== 'login' && (
              <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                Must include uppercase, lowercase, number, and symbol (8+ chars).
              </small>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Verify: {challenge.a} + {challenge.b} = ?</span>
              <button
                type="button"
                onClick={refreshCaptcha}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--teal)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.76rem',
                  fontWeight: 600,
                }}
              >
                <RefreshCw size={13} />
                <span>Refresh</span>
              </button>
            </label>
            <input
              type="text"
              inputMode="numeric"
              className="form-control"
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              required
              placeholder="Enter answer"
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 4 }}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                  ? 'Create Account'
                  : 'Reset Password'}
          </button>
        </form>

        <div style={{ marginTop: 14, textAlign: 'center', fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {mode === 'login' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setError('');
                  setSuccess('');
                  setCaptchaInput('');
                }}
                style={{ background: 'none', border: 'none', color: 'var(--teal)', cursor: 'pointer', fontWeight: 500 }}
              >
                Forgot Password?
              </button>
              <div>
                New here?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                    setSuccess('');
                    setCaptchaInput('');
                  }}
                  style={{ background: 'none', border: 'none', color: 'var(--orange)', cursor: 'pointer', fontWeight: 700 }}
                >
                  Create an account
                </button>
              </div>
            </>
          )}

          {mode !== 'login' && (
            <div>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccess('');
                  setCaptchaInput('');
                }}
                style={{ background: 'none', border: 'none', color: 'var(--orange)', cursor: 'pointer', fontWeight: 700 }}
              >
                Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

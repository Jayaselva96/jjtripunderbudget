import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { X, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../utils/api';

export default function AuthModal({ onClose }) {
  const { loginUser, registerUser } = useApp();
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
        const res = await api.forgotPassword(email, password);
        setSuccess(res.message || 'Password updated! You can now sign in.');
        setMode('login');
        setPassword('');
        setCaptchaInput('');
      }
    } catch (err) {
      setError(err.message || 'Request failed. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.65)',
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
        style={{ width: '100%', maxWidth: 420, padding: 26, position: 'relative', maxHeight: '90vh', overflowY: 'auto' }}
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
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-muted)',
          }}
        >
          <X size={20} />
        </button>

        <h3 style={{ marginBottom: 6 }}>
          {mode === 'login' ? 'Sign In to Sync Trips' : mode === 'register' ? 'Create Account' : 'Reset Password'}
        </h3>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 16 }}>
          {mode === 'login'
            ? 'Access your saved trip plans across any device.'
            : mode === 'register'
              ? 'Save and sync your budget trip plans everywhere.'
              : 'Enter your registered email and a new password.'}
        </p>

        {error && (
          <div
            style={{
              background: '#fee2e2',
              color: '#b91c1c',
              padding: '8px 12px',
              borderRadius: 8,
              fontSize: '0.85rem',
              marginBottom: 12,
            }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            style={{
              background: '#dcfce7',
              color: '#166534',
              padding: '8px 12px',
              borderRadius: 8,
              fontSize: '0.85rem',
              marginBottom: 12,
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
                className="form-input"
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
              className="form-input"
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
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === 'login' ? 6 : 8}
              placeholder={mode === 'login' ? 'Enter your password' : 'Min 8 chars: A-Z, a-z, 0-9, symbol'}
            />
            {mode !== 'login' && (
              <small style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
                Must include uppercase, lowercase, number, and symbol (8+ chars).
              </small>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Verification: What is {challenge.a} + {challenge.b}?</span>
              <button
                type="button"
                onClick={refreshCaptcha}
                aria-label="Refresh verification"
                title="Refresh verification"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--teal)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                }}
              >
                <RefreshCw size={14} />
                <span>Refresh</span>
              </button>
            </label>
            <input
              type="text"
              className="form-input"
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

        <div style={{ marginTop: 14, textAlign: 'center', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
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
                  style={{ background: 'none', border: 'none', color: 'var(--teal)', cursor: 'pointer', fontWeight: 600 }}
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
                style={{ background: 'none', border: 'none', color: 'var(--teal)', cursor: 'pointer', fontWeight: 600 }}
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

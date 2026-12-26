import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DeleteAccountPage() {
  const { user, deleteAccount, isCloudSynced } = useApp();
  const navigate = useNavigate();
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    if (!confirmed || !user) return;
    setError('');
    setBusy(true);
    try {
      await deleteAccount();
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Could not delete account right now. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <Link to="/saved" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.85)', fontSize: '0.88rem', marginBottom: 10 }}>
            <ArrowLeft size={16} /> Back
          </Link>
          <h1>Delete Account &amp; Data</h1>
          <p>Permanently remove your JJ Trip Under Budget profile and all saved trip records.</p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 620 }}>
          <div className="card" style={{ padding: 26, display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', gap: 10, padding: 14, borderRadius: 12, background: 'var(--danger-bg)', color: 'var(--danger)', fontSize: '0.9rem' }}>
              <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>This action cannot be undone.</strong>{' '}
                Your account{isCloudSynced ? ' (on our server & this device)' : ' (stored on this device)'}, saved destinations, and saved trip plans will be permanently deleted.
              </div>
            </div>

            {user ? (
              <>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Signed in as <strong style={{ color: 'var(--navy)' }}>{user.name}</strong> ({user.email})
                </div>

                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.88rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    style={{ marginTop: 4 }}
                  />
                  <span>I understand my account and all saved trips will be permanently erased.</span>
                </label>

                {error && (
                  <div className="auth-alert auth-alert-error">{error}</div>
                )}

                <button
                  type="button"
                  className="btn"
                  disabled={!confirmed || busy}
                  onClick={handleDelete}
                  style={{ background: 'var(--danger)', color: '#FFFFFF', height: 46 }}
                >
                  <Trash2 size={16} />
                  {busy ? 'Deleting...' : 'Permanently Delete My Account'}
                </button>
              </>
            ) : (
              <p style={{ fontSize: '0.92rem', color: 'var(--text-muted)' }}>
                You are not currently signed in. Sign in to delete your account inside the app, or clear app storage / uninstall to remove any local offline data.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

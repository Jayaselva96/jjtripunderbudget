import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { isAdminAuthenticated, loginAdmin } from '../utils/storage';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');

  if (isAdminAuthenticated()) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loginAdmin(passcode.trim())) {
      navigate('/admin', { replace: true });
    } else {
      setError('Invalid admin passcode. Please try again.');
    }
  };

  return (
    <div style={{ maxWidth: '420px', margin: '4rem auto', padding: '2rem', borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Lock size={22} />
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Admin Login</h1>
      </div>
      <p style={{ color: '#64748b', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
        Enter the admin passcode to access the dashboard.
      </p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <input
          type="password"
          value={passcode}
          onChange={(e) => {
            setPasscode(e.target.value);
            if (error) setError('');
          }}
          placeholder="Admin passcode"
          required
          style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem' }}
        />
        {error && <p style={{ color: '#dc2626', fontSize: '0.9rem', margin: 0 }}>{error}</p>}
        <button
          type="submit"
          style={{ padding: '0.75rem', borderRadius: '8px', border: 'none', backgroundColor: '#0f172a', color: '#ffffff', fontSize: '1rem', cursor: 'pointer' }}
        >
          Sign In
        </button>
      </form>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Trash2, ShieldCheck } from 'lucide-react';
import {
  getSavedDestinations,
  getSavedPlans,
  removeTripPlan,
  getLanguage,
  logoutAdmin,
} from '../utils/storage';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [savedDestinations] = useState(() => getSavedDestinations());
  const [savedPlans, setSavedPlans] = useState(() => getSavedPlans());
  const language = getLanguage();

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const handleDeletePlan = (id) => {
    setSavedPlans(removeTripPlan(id));
  };

  return (
    <div style={{ maxWidth: '960px', margin: '2rem auto', padding: '0 1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={26} />
          <h1 style={{ fontSize: '1.75rem', margin: 0 }}>Admin Dashboard</h1>
        </div>
        <button
          onClick={handleLogout}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', cursor: 'pointer' }}
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ padding: '1.25rem', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Saved Destinations</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.25rem' }}>{savedDestinations.length}</div>
        </div>
        <div style={{ padding: '1.25rem', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Saved Trip Plans</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.25rem' }}>{savedPlans.length}</div>
        </div>
        <div style={{ padding: '1.25rem', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
          <div style={{ color: '#64748b', fontSize: '0.875rem' }}>Active Language</div>
          <div style={{ fontSize: '1.75rem', fontWeight: 700, marginTop: '0.25rem', textTransform: 'uppercase' }}>{language}</div>
        </div>
      </div>

      <section>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Saved Trip Plans</h2>
        {savedPlans.length === 0 ? (
          <p style={{ color: '#64748b' }}>No saved trip plans in local storage.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {savedPlans.map((plan) => (
              <div
                key={plan.id}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff' }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{plan.title || plan.destination || 'Untitled Trip'}</div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    {plan.createdAt ? new Date(plan.createdAt).toLocaleString() : 'Unknown date'}
                  </div>
                </div>
                <button
                  onClick={() => handleDeletePlan(plan.id)}
                  aria-label="Delete trip plan"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', padding: '0.4rem 0.75rem', borderRadius: '6px', border: '1px solid #fecaca', backgroundColor: '#fef2f2', color: '#dc2626', cursor: 'pointer' }}
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

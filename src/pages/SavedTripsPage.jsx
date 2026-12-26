import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Heart, Calculator, Share2, Pencil, X, Cloud, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { destinations } from '../data/destinations';
import { shareContent } from '../utils/native';
import DestinationCard from '../components/DestinationCard';

export default function SavedTripsPage() {
  const { t, savedIds, savedPlans, handleUpdatePlan, handleRemovePlan, showToast, isCloudSynced, syncError } = useApp();
  const [editing, setEditing] = useState(null);

  const savedDestinations = destinations.filter((d) => savedIds.includes(d.id));

  const handleSharePlan = async (plan) => {
    const result = await shareContent({
      title: `JJ Trip Plan: ${plan.destination}`,
      text: `JJ Trip Under Budget — ${plan.destination} (${plan.days} Days, ${plan.travellers} Travellers)\nTotal: ₹${Number(plan.totalCost || 0).toLocaleString('en-IN')} (₹${Number(plan.perPerson || 0).toLocaleString('en-IN')}/person)\nTransport: ₹${Number(plan.transport || 0).toLocaleString('en-IN')} | Stay: ₹${Number(plan.accommodation || 0).toLocaleString('en-IN')} | Food: ₹${Number(plan.food || 0).toLocaleString('en-IN')}`,
    });
    if (result === 'copied') showToast('Trip summary copied to clipboard!', 'success');
  };

  const openEdit = (plan) => {
    setEditing({
      id: plan.id || plan._id,
      destination: plan.destination,
      days: plan.days,
      travellers: plan.travellers,
      transport: plan.transport,
      accommodation: plan.accommodation,
      food: plan.food,
      localTransport: plan.localTransport,
      sightseeing: plan.sightseeing,
      notes: plan.notes || '',
    });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    await handleUpdatePlan(editing.id, {
      destination: editing.destination.trim() || 'My Trip',
      days: Math.max(1, Number(editing.days) || 1),
      travellers: Math.max(1, Number(editing.travellers) || 1),
      transport: Math.max(0, Number(editing.transport) || 0),
      accommodation: Math.max(0, Number(editing.accommodation) || 0),
      food: Math.max(0, Number(editing.food) || 0),
      localTransport: Math.max(0, Number(editing.localTransport) || 0),
      sightseeing: Math.max(0, Number(editing.sightseeing) || 0),
      notes: editing.notes,
    });
    setEditing(null);
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <h1>{t.savedPage.title}</h1>
          <p>{t.savedPage.subtitle}</p>
          <div style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', padding: '5px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.14)', color: '#fff' }}>
            {isCloudSynced ? <Cloud size={14} /> : <Smartphone size={14} />}
            <span>
              {isCloudSynced
                ? 'Synced with cloud account'
                : 'Stored on this device only (offline mode — no backend URL configured)'}
            </span>
          </div>
          {syncError && (
            <p style={{ marginTop: 8, fontSize: '0.82rem', color: '#FDE68A' }}>{syncError}</p>
          )}
        </div>
      </section>

      {/* Saved Destinations */}
      <section className="section">
        <div className="container">
          <h2 className="section-title" style={{ marginBottom: 20 }}>
            {t.savedPage.savedDestinations} ({savedDestinations.length})
          </h2>

          {savedDestinations.length > 0 ? (
            <div className="grid-cards">
              {savedDestinations.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Heart size={36} color="var(--orange)" style={{ margin: '0 auto' }} />
              <h3>{t.savedPage.emptyDest}</h3>
              <p>{t.savedPage.emptyDestSub}</p>
              <Link to="/explore" className="btn btn-primary">
                {t.nav.explore}
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Saved Trip Plans */}
      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title" style={{ marginBottom: 20 }}>
            {t.savedPage.savedPlans} ({savedPlans.length})
          </h2>

          {savedPlans.length > 0 ? (
            <div className="grid-cards">
              {savedPlans.map((plan) => (
                <div key={plan.id || plan._id} className="card" style={{ padding: 22 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: 10 }}>
                    <div>
                      <h3 className="card-title">{plan.destination}</h3>
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        {plan.days} Days • {plan.travellers} Travellers
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => openEdit(plan)}
                        aria-label="Edit trip plan"
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleSharePlan(plan)}
                        aria-label="Share trip plan"
                        title="Share"
                      >
                        <Share2 size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleRemovePlan(plan.id || plan._id)}
                        aria-label={t.savedPage.remove}
                        title={t.savedPage.remove}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div style={{ margin: '14px 0', padding: '12px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy)' }}>
                      ₹{Number(plan.totalCost || 0).toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      ₹{Number(plan.perPerson || 0).toLocaleString('en-IN')} per person
                    </div>
                  </div>

                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    <span>Transport: ₹{Number(plan.transport || 0).toLocaleString('en-IN')}</span>
                    <span>Stay: ₹{Number(plan.accommodation || 0).toLocaleString('en-IN')}</span>
                    <span>Food: ₹{Number(plan.food || 0).toLocaleString('en-IN')}</span>
                    <span>Local: ₹{Number(plan.localTransport || 0).toLocaleString('en-IN')}</span>
                  </div>
                  {plan.notes && (
                    <p style={{ marginTop: 10, fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      Notes: {plan.notes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Calculator size={36} color="var(--orange)" style={{ margin: '0 auto' }} />
              <h3>{t.savedPage.emptyPlans}</h3>
              <p>{t.savedPage.emptyPlansSub}</p>
              <Link to="/planner" className="btn btn-primary">
                {t.nav.planner}
              </Link>
            </div>
          )}

          <div style={{ marginTop: 32, textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Need to remove your account and saved trips?{' '}
            <Link to="/delete-account" style={{ color: 'var(--danger)', fontWeight: 600 }}>
              Delete Account &amp; Data
            </Link>
          </div>
        </div>
      </section>

      {editing && (
        <div className="sheet-backdrop" onClick={() => setEditing(null)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '88vh' }}>
            <div className="sheet-handle" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: '1.2rem' }}>Edit Trip Plan</h3>
              <button type="button" className="icon-pill-btn icon-only" onClick={() => setEditing(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={saveEdit} style={{ display: 'grid', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Destination</label>
                <input
                  type="text"
                  className="form-control"
                  value={editing.destination}
                  onChange={(e) => setEditing((prev) => ({ ...prev, destination: e.target.value }))}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="form-group">
                  <label className="form-label">Days</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    value={editing.days}
                    onChange={(e) => setEditing((prev) => ({ ...prev, days: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Travellers</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    value={editing.travellers}
                    onChange={(e) => setEditing((prev) => ({ ...prev, travellers: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Transport (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={editing.transport}
                    onChange={(e) => setEditing((prev) => ({ ...prev, transport: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Stay (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={editing.accommodation}
                    onChange={(e) => setEditing((prev) => ({ ...prev, accommodation: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Food (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={editing.food}
                    onChange={(e) => setEditing((prev) => ({ ...prev, food: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Local (₹)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={editing.localTransport}
                    onChange={(e) => setEditing((prev) => ({ ...prev, localTransport: e.target.value }))}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <input
                  type="text"
                  className="form-control"
                  value={editing.notes}
                  onChange={(e) => setEditing((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Optional reminder or hotel name"
                />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setEditing(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

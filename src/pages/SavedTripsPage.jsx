import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Heart, Calculator, Share2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { destinations } from '../data/destinations';
import { shareContent } from '../utils/native';
import DestinationCard from '../components/DestinationCard';

export default function SavedTripsPage() {
  const { t, savedIds, savedPlans, handleRemovePlan, showToast } = useApp();

  const savedDestinations = destinations.filter((d) => savedIds.includes(d.id));

  const handleSharePlan = async (plan) => {
    const result = await shareContent({
      title: `JJ Trip Plan: ${plan.destination}`,
      text: `JJ Trip Under Budget — ${plan.destination} (${plan.days} Days, ${plan.travellers} Travellers)\nTotal: ₹${Number(plan.totalCost || 0).toLocaleString('en-IN')} (₹${Number(plan.perPerson || 0).toLocaleString('en-IN')}/person)\nTransport: ₹${Number(plan.transport || 0).toLocaleString('en-IN')} | Stay: ₹${Number(plan.accommodation || 0).toLocaleString('en-IN')} | Food: ₹${Number(plan.food || 0).toLocaleString('en-IN')}`,
    });
    if (result === 'copied') showToast('Trip summary copied to clipboard!', 'success');
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <h1>{t.savedPage.title}</h1>
          <p>{t.savedPage.subtitle}</p>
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
        </div>
      </section>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Heart, Calculator } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { destinations } from '../data/destinations';
import DestinationCard from '../components/DestinationCard';

export default function SavedTripsPage() {
  const { t, savedIds, savedPlans, handleRemovePlan } = useApp();

  const savedDestinations = destinations.filter((d) => savedIds.includes(d.id));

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
          <h2 className="section-title" style={{ marginBottom: 24 }}>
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
          <h2 className="section-title" style={{ marginBottom: 24 }}>
            {t.savedPage.savedPlans} ({savedPlans.length})
          </h2>

          {savedPlans.length > 0 ? (
            <div className="grid-cards">
              {savedPlans.map((plan) => (
                <div key={plan.id} className="card" style={{ padding: 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <h3 className="card-title">{plan.destination}</h3>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {plan.days} Days • {plan.travellers} Travellers
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleRemovePlan(plan.id)}
                      aria-label={t.savedPage.remove}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div style={{ margin: '14px 0', padding: '12px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--navy)' }}>
                      ₹{plan.totalCost.toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      ₹{plan.perPerson.toLocaleString('en-IN')} per person
                    </div>
                  </div>

                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', display: 'grid', gap: 4 }}>
                    <span>Transport: ₹{plan.transport.toLocaleString('en-IN')}</span>
                    <span>Stay: ₹{plan.accommodation.toLocaleString('en-IN')}</span>
                    <span>Food: ₹{plan.food.toLocaleString('en-IN')}</span>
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

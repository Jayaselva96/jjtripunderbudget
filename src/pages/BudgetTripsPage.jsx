import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { budgetTrips } from '../data/budgetTrips';

const TIERS = ['All', 'Under ₹2,000', 'Under ₹5,000', 'Under ₹10,000', 'Under ₹20,000'];

export default function BudgetTripsPage() {
  const { t } = useApp();
  const [selectedTier, setSelectedTier] = useState('All');

  const filtered =
    selectedTier === 'All'
      ? budgetTrips
      : budgetTrips.filter((trip) => trip.tier === selectedTier);

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <h1>{t.nav.budget}</h1>
          <p>Curated Indian getaways grouped by realistic sample trip budgets.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div
            style={{
              background: 'var(--sage-light)',
              color: 'var(--text-main)',
              padding: '12px 18px',
              borderRadius: 'var(--radius-sm)',
              marginBottom: 24,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: '0.9rem',
              border: '1px solid var(--border)',
            }}
          >
            <Info size={18} />
            <span>{t.common.estimateDisclaimer}</span>
          </div>

          <div className="chip-group" style={{ marginBottom: 32 }}>
            {TIERS.map((tier) => (
              <button
                key={tier}
                type="button"
                className={`chip ${selectedTier === tier ? 'active' : ''}`}
                onClick={() => setSelectedTier(tier)}
              >
                {tier}
              </button>
            ))}
          </div>

          <div className="grid-cards">
            {filtered.map((trip) => (
              <article key={trip.id} className="card">
                <div className="card-img-wrap">
                  <img src={trip.image} alt={trip.destination} className="card-img" loading="lazy" />
                </div>
                <div className="card-body">
                  <div className="card-meta">
                    <span className="badge badge-orange">{trip.tier}</span>
                    <span>{trip.duration}</span>
                  </div>
                  <h3 className="card-title">
                    {trip.destination}, {trip.state}
                  </h3>
                  <p className="card-desc">{trip.highlights}</p>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    <strong>Best Season:</strong> {trip.season}
                  </p>
                  <div className="card-footer">
                    <div>
                      <span className="price-tag">₹{trip.estimatedTotal.toLocaleString('en-IN')}</span>{' '}
                      <span className="price-unit">{t.common.sampleEstimate}</span>
                    </div>
                    <Link to={`/destination/${trip.destinationId}`} className="btn btn-navy btn-sm">
                      {t.common.viewTrip}
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

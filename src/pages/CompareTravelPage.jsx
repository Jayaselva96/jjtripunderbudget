import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bus, Train, Plane, ArrowUpDown, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { travelOptions } from '../data/travelOptions';

const TRANSPORT_ICONS = {
  Bus: <Bus size={18} />,
  Train: <Train size={18} />,
  Aeroplane: <Plane size={18} />,
};

export default function CompareTravelPage() {
  const { t } = useApp();
  const [searchParams] = useSearchParams();

  const [from, setFrom] = useState(searchParams.get('from') || '');
  const [to, setTo] = useState(searchParams.get('to') || '');
  const [date, setDate] = useState('');
  const [travellers, setTravellers] = useState(1);
  const [transportType, setTransportType] = useState(searchParams.get('type') || 'All');
  const [sortBy, setSortBy] = useState('price');

  const results = useMemo(() => {
    const filtered = travelOptions.filter((item) => {
      const matchFrom = !from.trim() || item.from.toLowerCase().includes(from.trim().toLowerCase());
      const matchTo = !to.trim() || item.to.toLowerCase().includes(to.trim().toLowerCase());
      const matchType = transportType === 'All' || item.type === transportType;
      return matchFrom && matchTo && matchType;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price') return a.estimatedFare - b.estimatedFare;
      return a.durationHours - b.durationHours;
    });
  }, [from, to, transportType, sortBy]);

  const clearAll = () => {
    setFrom('');
    setTo('');
    setTransportType('All');
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <h1>{t.nav.compare}</h1>
          <p>{t.sections.compareIntroSub}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Disclaimer Banner */}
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

          {/* Search Form */}
          <div className="search-card" style={{ marginBottom: 28 }}>
            <div className="search-grid">
              <div className="form-group">
                <label className="form-label">{t.search.from}</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Chennai, Bengaluru, Delhi"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t.search.destination}</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Ooty, Munnar, Jaipur, Goa"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t.search.date}</label>
                <input
                  type="date"
                  className="form-control"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t.search.travellers}</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  className="form-control"
                  value={travellers}
                  onChange={(e) => setTravellers(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">{t.search.transport}</label>
                <select
                  className="form-control"
                  value={transportType}
                  onChange={(e) => setTransportType(e.target.value)}
                >
                  <option value="All">{t.search.anyTransport}</option>
                  <option value="Bus">{t.search.bus}</option>
                  <option value="Train">{t.search.train}</option>
                  <option value="Aeroplane">{t.search.flight}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sort & Filter Controls */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 20,
            }}
          >
            <div className="chip-group">
              {['All', 'Bus', 'Train', 'Aeroplane'].map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`chip ${transportType === type ? 'active' : ''}`}
                  onClick={() => setTransportType(type)}
                >
                  {type === 'All' ? t.search.anyTransport : type}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ArrowUpDown size={16} color="var(--text-muted)" />
              <select
                className="form-control"
                style={{ height: 38 }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="price">Sort by: Lowest Fare</option>
                <option value="duration">Sort by: Fastest Duration</option>
              </select>
            </div>
          </div>

          {/* Results */}
          {results.length > 0 ? (
            <div style={{ display: 'grid', gap: 16 }}>
              {results.map((opt) => (
                <div
                  key={opt.id}
                  className="card"
                  style={{
                    padding: '20px 24px',
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 220 }}>
                    <span
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: 'var(--bg-ivory-alt)',
                        display: 'grid',
                        placeItems: 'center',
                        color: 'var(--navy)',
                      }}
                    >
                      {TRANSPORT_ICONS[opt.type]}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{opt.operator}</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {opt.from} → {opt.to} • {opt.type}
                      </div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 600, fontSize: '1.05rem' }}>
                      {opt.departure} — {opt.arrival}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      Duration: {opt.durationLabel}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span className="badge badge-orange" style={{ marginBottom: 4 }}>
                      {t.common.sampleEstimate}
                    </span>
                    <div style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--navy)' }}>
                      ₹{(opt.estimatedFare * travellers).toLocaleString('en-IN')}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      for {travellers} {travellers === 1 ? 'traveller' : 'travellers'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>{t.common.noResults}</h3>
              <p>{t.common.tryAdjusting}</p>
              <button type="button" className="btn btn-primary" onClick={clearAll}>
                {t.common.clearFilters}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

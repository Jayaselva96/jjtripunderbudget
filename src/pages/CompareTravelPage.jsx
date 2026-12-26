import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bus, Train, Plane, ArrowUpDown, Info, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { travelOptions } from '../data/travelOptions';

const TRANSPORT_ICONS = {
  Bus: <Bus size={18} />,
  Train: <Train size={18} />,
  Aeroplane: <Plane size={18} />,
};

function getOfficialBookingLink(type, from, to) {
  if (type === 'Train') {
    return { label: 'Check Live on IRCTC', url: 'https://www.irctc.co.in/nget/train-search' };
  }
  if (type === 'Bus') {
    return { label: 'Check Live on RedBus', url: 'https://www.redbus.in/' };
  }
  const q = encodeURIComponent(`flights from ${from || 'India'} to ${to || 'India'}`);
  return { label: 'Check Live on Google Flights', url: `https://www.google.com/travel/flights?q=${q}` };
}

export default function CompareTravelPage() {
  const { t, routes: dynamicRoutes } = useApp();
  const [searchParams] = useSearchParams();
  const routeSource = Array.isArray(dynamicRoutes) && dynamicRoutes.length > 0 ? dynamicRoutes : travelOptions;

  const [from, setFrom] = useState(searchParams.get('from') || '');
  const [to, setTo] = useState(searchParams.get('to') || '');
  const [date, setDate] = useState('');
  const [travellers, setTravellers] = useState(1);
  const [transportType, setTransportType] = useState(searchParams.get('type') || 'All');
  const [sortBy, setSortBy] = useState('price');

  const results = useMemo(() => {
    const filtered = routeSource.filter((item) => {
      const matchFrom = !from.trim() || item.from.toLowerCase().includes(from.trim().toLowerCase());
      const matchTo = !to.trim() || item.to.toLowerCase().includes(to.trim().toLowerCase());
      const matchType = transportType === 'All' || item.type === transportType;
      return matchFrom && matchTo && matchType;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price') return a.estimatedFare - b.estimatedFare;
      return a.durationHours - b.durationHours;
    });
  }, [routeSource, from, to, transportType, sortBy]);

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
          {/* Honest Live-API Status Banner */}
          <div
            style={{
              background: 'var(--orange-soft)',
              color: 'var(--text-main)',
              padding: '14px 18px',
              borderRadius: 'var(--radius-sm)',
              marginBottom: 18,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
              fontSize: '0.88rem',
              border: '1px solid var(--orange)',
            }}
          >
            <Info size={18} color="var(--orange)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Live Bus, Train &amp; Flight APIs are not connected.</strong>{' '}
              Routes and fares shown below are <strong>offline sample estimates</strong> for budget planning only — not live schedules, seat availability, or ticket prices. Use the official links below to check live fares and book.
            </div>
          </div>

          {/* Official Booking Shortcuts */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
            <a href="https://www.irctc.co.in/nget/train-search" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
              <Train size={15} /> IRCTC Trains <ExternalLink size={13} />
            </a>
            <a href="https://www.redbus.in/" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
              <Bus size={15} /> RedBus <ExternalLink size={13} />
            </a>
            <a href="https://www.tnstc.in/" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
              <Bus size={15} /> TNSTC Govt Bus <ExternalLink size={13} />
            </a>
            <a href="https://www.google.com/travel/flights" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
              <Plane size={15} /> Google Flights <ExternalLink size={13} />
            </a>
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
                <option value="price">Sort by: Lowest Estimate</option>
                <option value="duration">Sort by: Fastest Estimate</option>
              </select>
            </div>
          </div>

          {/* Results */}
          {results.length > 0 ? (
            <div style={{ display: 'grid', gap: 16 }}>
              {results.map((opt) => {
                const booking = getOfficialBookingLink(opt.type, opt.from, opt.to);
                return (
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
                        Est. Duration: {opt.durationLabel}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                      <span className="badge badge-orange">
                        Sample Estimate (Not Live)
                      </span>
                      <div style={{ fontWeight: 700, fontSize: '1.25rem', color: 'var(--navy)' }}>
                        ₹{(opt.estimatedFare * travellers).toLocaleString('en-IN')}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        for {travellers} {travellers === 1 ? 'traveller' : 'travellers'}
                      </div>
                      <a
                        href={booking.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm"
                        style={{ marginTop: 4 }}
                      >
                        {booking.label} <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <h3>No sample route found for that filter</h3>
              <p>Live search APIs are not connected yet. Check live schedules on official portals below or clear your filters.</p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={clearAll}>
                  {t.common.clearFilters}
                </button>
                <a href="https://www.google.com/travel/flights" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  Google Flights <ExternalLink size={13} />
                </a>
                <a href="https://www.irctc.co.in/nget/train-search" target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                  IRCTC <ExternalLink size={13} />
                </a>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

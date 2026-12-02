import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Bus,
  Train,
  Plane,
  ShieldCheck,
  Wallet,
  Compass,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { destinations, CATEGORIES } from '../data/destinations';
import { budgetTrips } from '../data/budgetTrips';
import DestinationCard from '../components/DestinationCard';

export default function HomePage() {
  const { t } = useApp();
  const navigate = useNavigate();

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [travellers, setTravellers] = useState('2');
  const [budget, setBudget] = useState('5000');
  const [transport, setTransport] = useState('All');

  const handleSearch = (e) => {
    e.preventDefault();
    if (to.trim()) {
      navigate(`/explore?q=${encodeURIComponent(to.trim())}`);
    } else if (from.trim() || transport !== 'All') {
      navigate(
        `/compare?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&type=${encodeURIComponent(transport)}`
      );
    } else {
      navigate('/explore');
    }
  };

  const popularDestinations = destinations.filter((d) => d.popular).slice(0, 6);
  const hiddenGems = destinations.filter((d) => d.hiddenGem).slice(0, 3);
  const trendingTrips = budgetTrips.slice(0, 3);
  const categoryList = CATEGORIES.filter((c) => c !== 'All');

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <img
          src="https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1600&q=80"
          alt="Indian landscape"
          className="hero-bg"
        />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <h1 className="hero-title">{t.hero.title}</h1>
          <p className="hero-subtitle">{t.hero.subtitle}</p>

          <form className="search-card" onSubmit={handleSearch}>
            <div className="search-grid">
              <div className="form-group">
                <label className="form-label">{t.search.from}</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder={t.search.placeholderFrom}
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t.search.destination}</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder={t.search.placeholderTo}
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
                <select
                  className="form-control"
                  value={travellers}
                  onChange={(e) => setTravellers(e.target.value)}
                >
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4+</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">{t.search.budget}</label>
                <select
                  className="form-control"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                >
                  <option value="2000">Under ₹2,000</option>
                  <option value="5000">Under ₹5,000</option>
                  <option value="10000">Under ₹10,000</option>
                  <option value="20000">Under ₹20,000</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">{t.search.transport}</label>
                <select
                  className="form-control"
                  value={transport}
                  onChange={(e) => setTransport(e.target.value)}
                >
                  <option value="All">{t.search.anyTransport}</option>
                  <option value="Bus">{t.search.bus}</option>
                  <option value="Train">{t.search.train}</option>
                  <option value="Aeroplane">{t.search.flight}</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary" style={{ height: 44 }}>
                <Search size={18} />
                {t.hero.cta}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">India Highlights</span>
              <h2 className="section-title">{t.sections.popular}</h2>
              <p className="section-subtitle">{t.sections.popularSub}</p>
            </div>
            <Link to="/places" className="btn btn-outline">
              {t.sections.viewAll} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid-cards">
            {popularDestinations.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        </div>
      </section>

      {/* Explore by Category */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Curated Themes</span>
              <h2 className="section-title">{t.sections.categories}</h2>
            </div>
          </div>
          <div className="chip-group">
            {categoryList.map((cat) => (
              <Link
                key={cat}
                to={`/explore?category=${encodeURIComponent(cat)}`}
                className="chip"
                style={{ padding: '10px 18px', fontSize: '0.92rem' }}
              >
                {t.categories[cat] || cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Budget Trips */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Smart Savings</span>
              <h2 className="section-title">{t.sections.trending}</h2>
              <p className="section-subtitle">{t.sections.trendingSub}</p>
            </div>
            <Link to="/budget-trips" className="btn btn-outline">
              {t.sections.viewAll} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid-cards">
            {trendingTrips.map((trip) => (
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

      {/* Compare Travel Intro */}
      <section className="section section-alt">
        <div className="container">
          <div
            style={{
              background: 'var(--navy)',
              color: 'var(--white)',
              borderRadius: 'var(--radius-lg)',
              padding: '44px 36px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 24,
            }}
          >
            <div style={{ maxWidth: 600 }}>
              <span className="section-eyebrow">{t.common.sampleEstimate}</span>
              <h2 style={{ color: 'var(--white)', fontSize: '2rem', marginBottom: 10 }}>
                {t.sections.compareIntroTitle}
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.82)' }}>{t.sections.compareIntroSub}</p>
            </div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', padding: '10px 14px' }}>
                <Bus size={16} /> {t.search.bus}
              </span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', padding: '10px 14px' }}>
                <Train size={16} /> {t.search.train}
              </span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', padding: '10px 14px' }}>
                <Plane size={16} /> {t.search.flight}
              </span>
              <Link to="/compare" className="btn btn-primary">
                {t.sections.compareBtn}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Hidden Gems */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Offbeat India</span>
              <h2 className="section-title">{t.sections.hiddenGems}</h2>
              <p className="section-subtitle">{t.sections.hiddenGemsSub}</p>
            </div>
          </div>
          <div className="grid-cards">
            {hiddenGems.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        </div>
      </section>

      {/* Why TripUnderBudget */}
      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title" style={{ marginBottom: 32, textAlign: 'center' }}>
            {t.sections.whyTitle}
          </h2>
          <div className="grid-cards">
            <div className="card" style={{ padding: 28 }}>
              <Compass size={28} color="var(--orange)" />
              <h3 style={{ margin: '14px 0 8px' }}>All 28 States & 8 UTs</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Discover iconic landmarks and quiet hidden gems across every corner of India.
              </p>
            </div>
            <div className="card" style={{ padding: 28 }}>
              <Wallet size={28} color="var(--orange)" />
              <h3 style={{ margin: '14px 0 8px' }}>Transparent Budget Estimates</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Plan realistically with sample daily stay, food, and transport breakdowns.
              </p>
            </div>
            <div className="card" style={{ padding: 28 }}>
              <ShieldCheck size={28} color="var(--orange)" />
              <h3 style={{ margin: '14px 0 8px' }}>Bilingual & Private</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Switch seamlessly between English and தமிழ், with plans saved locally in your browser.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

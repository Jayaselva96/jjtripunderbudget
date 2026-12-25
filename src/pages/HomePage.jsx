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
  Calculator,
  Bike,
  Mountain,
  ArrowRight,
  Download,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { destinations, CATEGORIES } from '../data/destinations';
import { budgetTrips } from '../data/budgetTrips';
import DestinationCard from '../components/DestinationCard';

export default function HomePage() {
  const { t, installPrompt, promptInstallApp } = useApp();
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
          src="./hero-india.jpg"
          alt="Heritage palace reflected in misty lake at sunrise in India"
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

              <div className="form-group hide-xs">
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

              <div className="form-group hide-xs">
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
                <Search size={17} />
                {t.hero.cta}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Quick App Shortcuts Rail */}
      <div className="container">
        <div className="quick-rail">
          <Link to="/planner" className="quick-tile">
            <span className="quick-tile-icon"><Calculator size={20} /></span>
            <div>
              <div className="quick-tile-title">Trip Planner</div>
              <div className="quick-tile-sub">Cost calculator</div>
            </div>
          </Link>
          <Link to="/compare" className="quick-tile">
            <span className="quick-tile-icon"><Train size={20} /></span>
            <div>
              <div className="quick-tile-title">Compare Travel</div>
              <div className="quick-tile-sub">Bus, train & flight</div>
            </div>
          </Link>
          <Link to="/bike-rentals" className="quick-tile">
            <span className="quick-tile-icon"><Bike size={20} /></span>
            <div>
              <div className="quick-tile-title">Bike Rentals</div>
              <div className="quick-tile-sub">Scooters & RE rates</div>
            </div>
          </Link>
          <Link to="/leh-ladakh" className="quick-tile">
            <span className="quick-tile-icon"><Mountain size={20} /></span>
            <div>
              <div className="quick-tile-title">Leh-Ladakh</div>
              <div className="quick-tile-sub">High-altitude guide</div>
            </div>
          </Link>
        </div>

        {installPrompt && (
          <div className="install-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img src="./icon-192.png" alt="" style={{ width: 42, height: 42, borderRadius: 11 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>Install JJ Trip Under Budget</div>
                <div style={{ fontSize: '0.82rem', opacity: 0.84 }}>
                  Add to your home screen for instant offline trip planning.
                </div>
              </div>
            </div>
            <button type="button" className="btn btn-primary btn-sm" onClick={promptInstallApp}>
              <Download size={15} /> Install App
            </button>
          </div>
        )}
      </div>

      {/* Popular Destinations */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">India Highlights</span>
              <h2 className="section-title">{t.sections.popular}</h2>
              <p className="section-subtitle">{t.sections.popularSub}</p>
            </div>
            <Link to="/places" className="btn btn-outline btn-sm">
              {t.sections.viewAll} <ArrowRight size={15} />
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
          <div className="chip-group scroll-x">
            {categoryList.map((cat) => (
              <Link
                key={cat}
                to={`/explore?category=${encodeURIComponent(cat)}`}
                className="chip"
                style={{ padding: '10px 18px', fontSize: '0.9rem' }}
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
            <Link to="/budget-trips" className="btn btn-outline btn-sm">
              {t.sections.viewAll} <ArrowRight size={15} />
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
          <div className="cta-banner">
            <div style={{ maxWidth: 580 }}>
              <span className="section-eyebrow">{t.common.sampleEstimate}</span>
              <h2>{t.sections.compareIntroTitle}</h2>
              <p>{t.sections.compareIntroSub}</p>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', padding: '9px 13px' }}>
                <Bus size={15} /> {t.search.bus}
              </span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', padding: '9px 13px' }}>
                <Train size={15} /> {t.search.train}
              </span>
              <span className="badge" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', padding: '9px 13px' }}>
                <Plane size={15} /> {t.search.flight}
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
          <h2 className="section-title" style={{ marginBottom: 28, textAlign: 'center' }}>
            {t.sections.whyTitle}
          </h2>
          <div className="grid-cards">
            <div className="card" style={{ padding: 26 }}>
              <Compass size={26} color="var(--orange)" />
              <h3 style={{ margin: '12px 0 8px' }}>All 28 States & 8 UTs</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Discover iconic landmarks and quiet hidden gems across every corner of India.
              </p>
            </div>
            <div className="card" style={{ padding: 26 }}>
              <Wallet size={26} color="var(--orange)" />
              <h3 style={{ margin: '12px 0 8px' }}>Transparent Budget Estimates</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Plan realistically with sample daily stay, food, and transport breakdowns.
              </p>
            </div>
            <div className="card" style={{ padding: 26 }}>
              <ShieldCheck size={26} color="var(--orange)" />
              <h3 style={{ margin: '12px 0 8px' }}>Offline-First & Bilingual</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Switch seamlessly between English and தமிழ், with plans saved offline on your device.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

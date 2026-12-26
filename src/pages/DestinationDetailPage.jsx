import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Heart,
  MapPin,
  Calendar,
  Clock,
  Utensils,
  Lightbulb,
  Bus,
  Calculator,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { destinations } from '../data/destinations';
import { getLocalizedDestination } from '../data/destinationsTa';

export default function DestinationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, language, savedIds, handleToggleSave } = useApp();
  const dd = t.destinationDetail;

  const destination = destinations.find((d) => d.id === id);
  const loc = getLocalizedDestination(destination, language);

  if (!destination) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">
            <h3>{dd.notFoundTitle}</h3>
            <p>{dd.notFoundDesc}</p>
            <Link to="/places" className="btn btn-primary">
              {t.nav.places}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const isSaved = savedIds.includes(destination.id);

  return (
    <div>
      {/* Hero Banner */}
      <section className="hero" style={{ minHeight: 420 }}>
        <img
          src={destination.image}
          alt={loc.name}
          className="hero-bg"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'><rect width='800' height='500' fill='%230f172a'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2394a3b8' font-family='sans-serif' font-size='24'>Image Unavailable</text></svg>";
          }}
        />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <Link
            to="/places"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: 'rgba(255,255,255,0.85)',
              marginBottom: 16,
              fontSize: '0.9rem',
            }}
          >
            <ArrowLeft size={16} /> {dd.backTo} {t.nav.places}
          </Link>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
            <span className="badge badge-orange">
              {t.categories[destination.category] || destination.category}
            </span>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
              <MapPin size={13} /> {loc.state}
            </span>
          </div>
          <h1 className="hero-title" style={{ marginBottom: 12 }}>
            {loc.name}
          </h1>
          <p className="hero-subtitle" style={{ marginBottom: 24 }}>
            {loc.shortDesc}
          </p>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate(`/planner?destination=${encodeURIComponent(destination.name)}`)}
            >
              <Calculator size={18} />
              {t.common.planTrip}
            </button>
            <button
              type="button"
              className="btn"
              style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}
              onClick={() => handleToggleSave(destination.id)}
            >
              <Heart size={18} fill={isSaved ? '#F28C45' : 'none'} color={isSaved ? '#F28C45' : '#fff'} />
              {isSaved ? t.common.saved : t.common.save}
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 24,
              marginBottom: 36,
            }}
          >
            <div className="card" style={{ padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--orange)', fontWeight: 600 }}>
                <Calendar size={18} /> {t.common.bestTime}
              </div>
              <p style={{ marginTop: 8, fontWeight: 500 }}>{destination.bestTime}</p>
            </div>
            <div className="card" style={{ padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--orange)', fontWeight: 600 }}>
                <Clock size={18} /> {t.common.duration}
              </div>
              <p style={{ marginTop: 8, fontWeight: 500 }}>{destination.duration}</p>
            </div>
            <div className="card" style={{ padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--orange)', fontWeight: 600 }}>
                {dd.estimatedDailyBudget}
              </div>
              <p style={{ marginTop: 8, fontWeight: 700, fontSize: '1.2rem', color: 'var(--navy)' }}>
                ₹{destination.dailyBudget.toLocaleString('en-IN')}{' '}
                <span className="price-unit">{t.common.perDay}</span>
              </p>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 28,
            }}
          >
            <div className="card" style={{ padding: 26 }}>
              <h3 style={{ marginBottom: 14 }}>{dd.topAttractions}</h3>
              <ul style={{ paddingLeft: 20, display: 'grid', gap: 8, color: 'var(--text-muted)' }}>
                {destination.attractions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="card" style={{ padding: 26 }}>
              <h3 style={{ marginBottom: 14 }}>{dd.thingsToDo}</h3>
              <ul style={{ paddingLeft: 20, display: 'grid', gap: 8, color: 'var(--text-muted)' }}>
                {destination.thingsToDo.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="card" style={{ padding: 26 }}>
              <h3 style={{ marginBottom: 14 }}>{dd.suggestedItinerary}</h3>
              <ul style={{ paddingLeft: 20, display: 'grid', gap: 8, color: 'var(--text-muted)' }}>
                {destination.itinerary.map((day) => (
                  <li key={day}>{day}</li>
                ))}
              </ul>
            </div>

            <div className="card" style={{ padding: 26 }}>
              <h3 style={{ marginBottom: 14 }}>{dd.estimatedCosts}</h3>
              <div style={{ display: 'grid', gap: 10, fontSize: '0.94rem', color: 'var(--text-muted)' }}>
                <p><strong>{dd.stay}:</strong> {destination.stayCost}</p>
                <p><strong>{dd.food}:</strong> {destination.foodCost}</p>
                <p>
                  <Bus size={15} style={{ display: 'inline', marginRight: 6 }} />
                  <strong>{dd.localTransport}:</strong> {destination.localTransport}
                </p>
              </div>
            </div>

            <div className="card" style={{ padding: 26 }}>
              <h3 style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Utensils size={18} color="var(--orange)" /> {t.common.localFood}
              </h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 10 }}>{destination.localFood}</p>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                <strong>{dd.budgetFoodCost}:</strong> {destination.foodCost}
              </p>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `budget local food restaurants ${destination.name} ${destination.state}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                {dd.findFoodMaps}
              </a>
            </div>

            <div className="card" style={{ padding: 26 }}>
              <h3 style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Lightbulb size={18} color="var(--orange)" /> {t.common.travelTips}
              </h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 12 }}>{destination.travelTips}</p>
              <p style={{ fontSize: '0.9rem' }}>
                <strong>{t.common.nearby}:</strong> {destination.nearby.join(', ')}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

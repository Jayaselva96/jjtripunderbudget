import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLocalizedDestination } from '../data/destinationsTa';

const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'><rect width='800' height='500' fill='%23f1f5f9'/><text x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2364748b' font-family='sans-serif' font-size='24'>Image Unavailable</text></svg>";

export default function DestinationCard({ destination }) {
  const { savedIds, handleToggleSave, t, language } = useApp();
  const loc = getLocalizedDestination(destination, language);
  const isSaved = savedIds.includes(destination.id);

  return (
    <article className="card">
      <div className="card-img-wrap">
        <Link to={`/destination/${destination.id}`}>
          <img
            src={destination.image}
            alt={`${loc.name}, ${loc.state}`}
            className="card-img"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
        </Link>
        <button
          type="button"
          className={`card-save-btn ${isSaved ? 'saved' : ''}`}
          onClick={() => handleToggleSave(destination.id)}
          aria-label={isSaved ? t.common.saved : t.common.save}
          title={isSaved ? t.common.saved : t.common.save}
        >
          <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="card-body">
        <div className="card-meta">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <MapPin size={14} />
            {loc.state}
          </span>
          <span className="badge badge-sage">
            {t.categories[destination.category] || destination.category}
          </span>
        </div>

        <Link to={`/destination/${destination.id}`}>
          <h3 className="card-title">{loc.name}</h3>
        </Link>

        <p className="card-desc">{loc.shortDesc}</p>

        <div className="card-footer">
          <div>
            <span className="price-tag">₹{destination.dailyBudget.toLocaleString('en-IN')}</span>{' '}
            <span className="price-unit">{t.common.perDay}</span>
          </div>
          <Link to={`/destination/${destination.id}`} className="btn btn-outline btn-sm">
            {t.common.viewDetails}
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}

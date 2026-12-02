import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1000&q=80';

export default function DestinationCard({ destination }) {
  const { savedIds, handleToggleSave, t } = useApp();
  const isSaved = savedIds.includes(destination.id);

  return (
    <article className="card">
      <div className="card-img-wrap">
        <Link to={`/destination/${destination.id}`}>
          <img
            src={destination.image}
            alt={`${destination.name}, ${destination.state}`}
            className="card-img"
            loading="lazy"
            onError={(e) => {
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
            {destination.state}
          </span>
          <span className="badge badge-sage">
            {t.categories[destination.category] || destination.category}
          </span>
        </div>

        <Link to={`/destination/${destination.id}`}>
          <h3 className="card-title">{destination.name}</h3>
        </Link>

        <p className="card-desc">{destination.shortDesc}</p>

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

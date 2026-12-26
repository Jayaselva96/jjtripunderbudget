import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { t } = useApp();
  const f = t.footer;

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ color: '#FFFFFF', marginBottom: 12 }}>
              <img src="./icon-192.png" alt="TRUNDET" style={{ width: 38, height: 38, borderRadius: 10 }} />
              <span>{t.brand}</span>
            </div>
            <p style={{ maxWidth: 320, fontSize: '0.92rem', opacity: 0.8 }}>
              {t.tagline}
            </p>
            <p style={{ maxWidth: 340, fontSize: '0.8rem', opacity: 0.6, marginTop: 12 }}>
              {t.common.estimateDisclaimer}
            </p>
          </div>

          <div>
            <h4>{f.discover}</h4>
            <ul className="footer-links">
              <li><Link to="/explore">{t.nav.explore}</Link></li>
              <li><Link to="/places">{t.nav.places}</Link></li>
              <li><Link to="/budget-trips">{t.nav.budget}</Link></li>
            </ul>
          </div>

          <div>
            <h4>{f.plan}</h4>
            <ul className="footer-links">
              <li><Link to="/compare">{t.nav.compare}</Link></li>
              <li><Link to="/planner">{f.budgetCalculator}</Link></li>
              <li><Link to="/bike-rentals">{f.bikeRentals}</Link></li>
              <li><Link to="/leh-ladakh">{f.lehLadakh}</Link></li>
              <li>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=India"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {f.mapsRoutes}
                </a>
              </li>
              <li><Link to="/saved">{t.nav.saved}</Link></li>
              <li><Link to="/settings">{t.nav.settings}</Link></li>
            </ul>
          </div>

          <div>
            <h4>{f.regions}</h4>
            <ul className="footer-links">
              <li><Link to="/explore?state=Tamil%20Nadu">{t.regions?.['Tamil Nadu'] || 'Tamil Nadu'}</Link></li>
              <li><Link to="/explore?state=Kerala">{t.regions?.Kerala || 'Kerala'}</Link></li>
              <li><Link to="/explore?state=Karnataka">{t.regions?.Karnataka || 'Karnataka'}</Link></li>
              <li><Link to="/explore?state=Himachal%20Pradesh">{t.regions?.['Himachal Pradesh'] || 'Himachal Pradesh'}</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {t.brand}. {f.rights}</span>
          <span style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <Link to="/privacy" style={{ textDecoration: 'underline' }}>{f.privacy}</Link>
            <Link to="/delete-account" style={{ textDecoration: 'underline' }}>{f.deleteAccount}</Link>
            <span>{f.madeFor}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

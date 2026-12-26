import React from 'react';
import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { t } = useApp();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ color: '#FFFFFF', marginBottom: 12 }}>
              <img src="./icon-192.png" alt="JJ Trip Under Budget" style={{ width: 38, height: 38, borderRadius: 10 }} />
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
            <h4>Discover</h4>
            <ul className="footer-links">
              <li><Link to="/explore">{t.nav.explore}</Link></li>
              <li><Link to="/places">{t.nav.places}</Link></li>
              <li><Link to="/budget-trips">{t.nav.budget}</Link></li>
            </ul>
          </div>

          <div>
            <h4>Plan</h4>
            <ul className="footer-links">
              <li><Link to="/compare">{t.nav.compare}</Link></li>
              <li><Link to="/planner">Budget Trip Calculator</Link></li>
              <li><Link to="/bike-rentals">Bike & Scooter Rentals</Link></li>
              <li><Link to="/leh-ladakh">Leh-Ladakh Trip Planner</Link></li>
              <li>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=India"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Maps & Shortcut Routes
                </a>
              </li>
              <li><Link to="/saved">{t.nav.saved}</Link></li>
            </ul>
          </div>

          <div>
            <h4>Regions</h4>
            <ul className="footer-links">
              <li><Link to="/explore?state=Tamil%20Nadu">Tamil Nadu</Link></li>
              <li><Link to="/explore?state=Kerala">Kerala</Link></li>
              <li><Link to="/explore?state=Karnataka">Karnataka</Link></li>
              <li><Link to="/explore?state=Himachal%20Pradesh">Himachal Pradesh</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} TripUnderBudget. All rights reserved.</span>
          <span style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <Link to="/privacy" style={{ textDecoration: 'underline' }}>Privacy Policy</Link>
            <Link to="/delete-account" style={{ textDecoration: 'underline' }}>Delete Account</Link>
            <span>Made for Indian Budget Travellers</span>
          </span>
        </div>
      </div>
    </footer>
  );
}

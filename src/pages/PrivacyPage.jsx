import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div>
      <section className="page-header">
        <div className="container">
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'rgba(255,255,255,0.85)', fontSize: '0.88rem', marginBottom: 10 }}>
            <ArrowLeft size={16} /> Back
          </Link>
          <h1>Privacy Policy</h1>
          <p>JJ Trip Under Budget (com.jjtripunderbudget.app) • Last updated December 26, 2026</p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 800 }}>
          <div className="card" style={{ padding: 28, display: 'grid', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--teal)', fontWeight: 700 }}>
              <ShieldCheck size={20} />
              <span>Minimal data collection • No third-party ads • You control your data</span>
            </div>

            <div>
              <h3>1. Information We Collect</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Name, email, and password hash when you create an account; saved destination bookmarks and trip budget plans; and language/theme preferences. Offline passwords are hashed locally (SHA-256).
              </p>
            </div>

            <div>
              <h3>2. Device Permissions</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Only <code>INTERNET</code> permission is requested on Android. We do not access GPS location, camera, contacts, microphone, or external storage.
              </p>
            </div>

            <div>
              <h3>3. Travel Estimates Disclaimer</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                Bus, train, flight, and daily budget figures shown inside the app are offline planning estimates unless explicitly marked live. Please verify live fares and book directly via official providers (IRCTC, RedBus, TNSTC, Google Flights).
              </p>
            </div>

            <div>
              <h3>4. Ads &amp; Data Sharing</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                The app displays no third-party advertisements and does not sell personal data.
              </p>
            </div>

            <div>
              <h3>5. Delete Your Account &amp; Data</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
                You can permanently delete your account and all saved trip data anytime on the{' '}
                <Link to="/delete-account" style={{ color: 'var(--orange)', fontWeight: 600 }}>
                  Delete Account &amp; Data
                </Link>{' '}
                page.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

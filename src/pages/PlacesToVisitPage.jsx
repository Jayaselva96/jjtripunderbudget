import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { destinations } from '../data/destinations';
import { getLocalizedState } from '../data/destinationsTa';
import DestinationCard from '../components/DestinationCard';

const FEATURED_STATES = ['All', 'Tamil Nadu', 'Kerala', 'Karnataka', 'Other States'];

export default function PlacesToVisitPage() {
  const { t, language } = useApp();
  const [tab, setTab] = useState('All');

  const filtered = destinations.filter((d) => {
    if (tab === 'All') return true;
    if (tab === 'Other States') {
      return !['Tamil Nadu', 'Kerala', 'Karnataka'].includes(d.state);
    }
    return d.state === tab;
  });

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <h1>{t.nav.places}</h1>
          <p>
            {language === 'ta'
              ? 'தமிழ்நாடு, கேரளா, கர்நாடகா மற்றும் இந்தியா முழுவதும் உள்ள சிறந்த சுற்றுலாத் தலங்களைத் தேடுங்கள்.'
              : 'Explore curated tourist destinations across Tamil Nadu, Kerala, Karnataka, and iconic spots throughout India.'}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="chip-group" style={{ marginBottom: 32 }}>
            {FEATURED_STATES.map((stateTab) => (
              <button
                key={stateTab}
                type="button"
                className={`chip ${tab === stateTab ? 'active' : ''}`}
                onClick={() => setTab(stateTab)}
              >
                {getLocalizedState(stateTab, language)}
              </button>
            ))}
          </div>

          <div className="grid-cards">
            {filtered.map((dest) => (
              <DestinationCard key={dest.id} destination={dest} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

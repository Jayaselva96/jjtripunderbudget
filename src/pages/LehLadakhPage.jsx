import React, { useState } from 'react';
import { Mountain, ShieldAlert, Fuel, Compass, Calendar } from 'lucide-react';

const ITINERARIES = {
  '5 Days': [
    'Day 1: Arrive Leh (3,500m) — Complete rest for acclimatisation, evening Leh Market.',
    'Day 2: Leh Local — Shanti Stupa, Magnetic Hill, Gurudwara Pathar Sahib & Sangam.',
    'Day 3: Leh → Nubra Valley via Khardung La (Diskit Monastery & Hunder Sand Dunes).',
    'Day 4: Nubra → Pangong Lake via Shyok route (overnight lakeside camp/homestay).',
    'Day 5: Pangong → Leh via Chang La, departure.',
  ],
  '7 Days': [
    'Day 1: Arrive Leh — Complete rest & hydration for acclimatisation.',
    'Day 2: Sham Valley — Magnetic Hill, Sangam, Alchi Monastery.',
    'Day 3: Leh → Nubra Valley via Khardung La.',
    'Day 4: Nubra → Turtuk (India’s northernmost village) → Hunder.',
    'Day 5: Hunder → Pangong Lake via Shyok.',
    'Day 6: Pangong → Leh via Chang La (visit Hemis & Thiksey Monasteries).',
    'Day 7: Fly out / depart Leh.',
  ],
  '10 Days': [
    'Days 1–2: Leh acclimatisation & Sham Valley.',
    'Days 3–4: Nubra Valley & Turtuk.',
    'Day 5: Pangong Lake.',
    'Days 6–7: Pangong → Hanle / Tso Moriri (Korzok).',
    'Days 8–9: Tso Moriri → Leh via Tsokar & Tanglang La.',
    'Day 10: Departure.',
  ],
  '15 Days': [
    'Days 1–3: Srinagar → Kargil → Leh (Sonamarg, Zoji La, Lamayuru).',
    'Days 4–5: Leh acclimatisation & Sham Valley.',
    'Days 6–8: Nubra Valley, Turtuk & Siachen Base.',
    'Days 9–11: Pangong Lake, Hanle & Umling La / Tso Moriri.',
    'Days 12–14: Leh → Sarchu → Manali via Tanglang La & Baralacha La.',
    'Day 15: Manali departure.',
  ],
};

export default function LehLadakhPage() {
  const [selectedPlan, setSelectedPlan] = useState('7 Days');
  const [travellerType, setTravellerType] = useState('Solo Rider');

  const baseDaily = travellerType === 'Solo Rider' ? 2800 : travellerType === 'Couple' ? 2200 : 1850;
  const daysNum = parseInt(selectedPlan, 10);
  const estPerPerson = baseDaily * daysNum;

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <h1>Special Leh-Ladakh Trip Planner</h1>
          <p>
            Complete high-altitude guide for Leh, Nubra Valley, Pangong Lake, Tso Moriri, Khardung La, Zanskar & Kargil.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'grid', gap: 28 }}>
          {/* Budget & Itinerary Selector */}
          <div className="card" style={{ padding: 26 }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Calendar size={20} color="var(--teal)" />
              Choose Itinerary & Traveller Type
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              {Object.keys(ITINERARIES).map((plan) => (
                <button
                  key={plan}
                  type="button"
                  className={`btn btn-sm ${selectedPlan === plan ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setSelectedPlan(plan)}
                >
                  {plan}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
              {['Solo Rider', 'Couple', 'Group (4+)'].map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`btn btn-sm ${travellerType === type ? 'btn-navy' : 'btn-outline'}`}
                  onClick={() => setTravellerType(type)}
                >
                  {type}
                </button>
              ))}
            </div>

            <div style={{ padding: 14, borderRadius: 10, background: 'var(--bg-alt)', marginBottom: 16 }}>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Estimated Budget ({selectedPlan} • {travellerType} — Bike/Shared Cab, Homestay, Food & Fuel)
              </div>
              <strong style={{ fontSize: '1.35rem', color: 'var(--teal)' }}>
                ₹{estPerPerson.toLocaleString('en-IN')} / person
              </strong>
            </div>

            <ul style={{ display: 'grid', gap: 8, paddingLeft: 18, margin: 0 }}>
              {ITINERARIES[selectedPlan].map((step) => (
                <li key={step} style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
                  {step}
                </li>
              ))}
            </ul>
          </div>

          {/* Permits, Fuel & Safety */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
            <div className="card" style={{ padding: 22 }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <ShieldAlert size={18} color="var(--orange)" />
                High-Altitude Safety & Acclimatisation
              </h3>
              <ul style={{ fontSize: '0.9rem', color: 'var(--text-muted)', paddingLeft: 18, display: 'grid', gap: 6 }}>
                <li>Rest 24–48 hours in Leh (3,500m) before crossing Khardung La or Pangong.</li>
                <li>Drink 3–4L water daily; avoid alcohol & smoking on initial days.</li>
                <li>Carry Diamox (after doctor advice) and watch for AMS symptoms.</li>
                <li>SNM Hospital Leh is the primary medical centre; check BRO/Ladakh Police advisories for pass closures.</li>
              </ul>
            </div>

            <div className="card" style={{ padding: 22 }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <Fuel size={18} color="var(--teal)" />
                Permits & Fuel Stations
              </h3>
              <ul style={{ fontSize: '0.9rem', color: 'var(--text-muted)', paddingLeft: 18, display: 'grid', gap: 6 }}>
                <li><strong>Permits:</strong> Inner Line Permit / Environment Fee required for Nubra, Pangong, Tso Moriri & Hanle (apply at lahdcleh.in or Leh DC Office).</li>
                <li><strong>Fuel Stations:</strong> Leh, Karu, Diskit (Nubra), Upshi, and Tangtse. Always top up at Leh & Karu.</li>
                <li><strong>Best Season:</strong> May to September (Manali-Leh & Srinagar-Leh highways open).</li>
              </ul>
            </div>

            <div className="card" style={{ padding: 22 }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <Compass size={18} color="var(--navy)" />
                Routes & Transport
              </h3>
              <ul style={{ fontSize: '0.9rem', color: 'var(--text-muted)', paddingLeft: 18, display: 'grid', gap: 6 }}>
                <li><strong>Flights:</strong> Direct flights to Kushok Bakula Rimpochee Airport (IXL), Leh.</li>
                <li><strong>Buses:</strong> HRTC / JKSRTC seasonal buses on Manali–Leh & Srinagar–Leh.</li>
                <li><strong>Bike Rentals:</strong> Available in Leh, Manali & Srinagar (₹1,400–₹1,800/day).</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import React, { useState } from 'react';
import { Bike, Calculator, ShieldAlert, ExternalLink, MapPin } from 'lucide-react';

const RENTAL_HUBS = [
  {
    city: 'Leh-Ladakh',
    state: 'Ladakh',
    provider: 'Local Leh Bike Unions / Royal Brothers',
    vehicles: [
      { model: 'Royal Enfield Himalayan 411/450', category: 'Adventure Touring', daily: 1800, deposit: 5000, kmLimit: 'Unlimited' },
      { model: 'Royal Enfield Classic 350', category: 'Royal Enfield', daily: 1400, deposit: 5000, kmLimit: 'Unlimited' },
    ],
    fuelPolicy: 'Empty-to-Empty / Full-to-Full',
    bookingUrl: 'https://www.royalbrothers.com/',
  },
  {
    city: 'Manali',
    state: 'Himachal Pradesh',
    provider: 'Manali Moto Rentals / Royal Brothers',
    vehicles: [
      { model: 'Royal Enfield Himalayan', category: 'Adventure Touring', daily: 1600, deposit: 5000, kmLimit: 'Unlimited' },
      { model: 'Honda Activa 6G', category: 'Scooter', daily: 500, deposit: 2000, kmLimit: '150 km/day' },
    ],
    fuelPolicy: 'Full-to-Full',
    bookingUrl: 'https://www.royalbrothers.com/',
  },
  {
    city: 'Goa',
    state: 'Goa',
    provider: 'Goa Govt-Registered Pilot & Rental Hubs',
    vehicles: [
      { model: 'Honda Activa / Suzuki Access', category: 'Scooter', daily: 400, deposit: 1000, kmLimit: 'Unlimited' },
      { model: 'Royal Enfield Classic 350', category: 'Royal Enfield', daily: 1100, deposit: 3000, kmLimit: 'Unlimited' },
    ],
    fuelPolicy: 'As per gauge',
    bookingUrl: 'https://www.royalbrothers.com/goa/bike-rentals',
  },
  {
    city: 'Ooty & Coonoor',
    state: 'Tamil Nadu',
    provider: 'Nilgiris Bike Rentals',
    vehicles: [
      { model: 'Honda Activa 6G', category: 'Scooter', daily: 500, deposit: 2000, kmLimit: '120 km/day' },
      { model: 'Yamaha FZ / Bajaj Pulsar', category: 'Standard Motorcycle', daily: 800, deposit: 3000, kmLimit: '150 km/day' },
    ],
    fuelPolicy: 'Full-to-Full',
    bookingUrl: 'https://www.royalbrothers.com/',
  },
  {
    city: 'Munnar & Coorg',
    state: 'Kerala / Karnataka',
    provider: 'Royal Brothers / Local Hill Rentals',
    vehicles: [
      { model: 'Honda Activa / Dio', category: 'Scooter', daily: 500, deposit: 1500, kmLimit: '120 km/day' },
      { model: 'Royal Enfield Meteor 350', category: 'Royal Enfield', daily: 1200, deposit: 3000, kmLimit: '200 km/day' },
    ],
    fuelPolicy: 'Full-to-Full',
    bookingUrl: 'https://www.royalbrothers.com/',
  },
  {
    city: 'Rishikesh',
    state: 'Uttarakhand',
    provider: 'Rishikesh Moto & Tapovan Rentals',
    vehicles: [
      { model: 'Honda Activa 6G', category: 'Scooter', daily: 450, deposit: 1500, kmLimit: '120 km/day' },
      { model: 'Royal Enfield Himalayan', category: 'Adventure Touring', daily: 1500, deposit: 4000, kmLimit: 'Unlimited' },
    ],
    fuelPolicy: 'Full-to-Full',
    bookingUrl: 'https://www.royalbrothers.com/',
  },
];

export default function BikeRentalsPage() {
  const [selectedCity, setSelectedCity] = useState('Leh-Ladakh');
  const [days, setDays] = useState(5);
  const [dailyRate, setDailyRate] = useState(1400);
  const [fuelPerDay, setFuelPerDay] = useState(450);
  const [deposit, setDeposit] = useState(5000);

  const rentalSubtotal = Math.max(1, Number(days)) * Math.max(0, Number(dailyRate));
  const fuelTotal = Math.max(1, Number(days)) * Math.max(0, Number(fuelPerDay));
  const totalWithDeposit = rentalSubtotal + fuelTotal + Math.max(0, Number(deposit));

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <h1>Bike & Scooter Rentals</h1>
          <p>
            Compare estimated daily bike & scooter rentals across Leh-Ladakh, Manali, Goa, Ooty, Munnar, Coorg, and Rishikesh.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'grid', gap: 32 }}>
          {/* Rental Cost Calculator */}
          <div className="card" style={{ padding: 26 }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Calculator size={20} color="var(--teal)" />
              Bike Rental Cost Calculator
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Destination</label>
                <select
                  className="form-input"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  {RENTAL_HUBS.map((h) => (
                    <option key={h.city} value={h.city}>
                      {h.city}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Rental Days</label>
                <input
                  type="number"
                  min={1}
                  className="form-input"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Daily Rental (₹)</label>
                <input
                  type="number"
                  min={200}
                  className="form-input"
                  value={dailyRate}
                  onChange={(e) => setDailyRate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Est. Fuel / Day (₹)</label>
                <input
                  type="number"
                  min={0}
                  className="form-input"
                  value={fuelPerDay}
                  onChange={(e) => setFuelPerDay(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Refundable Deposit (₹)</label>
                <input
                  type="number"
                  min={0}
                  className="form-input"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                />
              </div>
            </div>

            <div
              style={{
                marginTop: 18,
                padding: 16,
                borderRadius: 10,
                background: 'var(--bg-alt)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 24,
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Rental + Fuel (Non-refundable)</div>
                <strong style={{ fontSize: '1.25rem', color: 'var(--teal)' }}>
                  ₹{(rentalSubtotal + fuelTotal).toLocaleString('en-IN')}
                </strong>
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Cash Needed (incl. Deposit)</div>
                <strong style={{ fontSize: '1.25rem' }}>₹{totalWithDeposit.toLocaleString('en-IN')}</strong>
              </div>
            </div>
          </div>

          {/* Hub Cards */}
          <div className="grid-cards">
            {RENTAL_HUBS.map((hub) => (
              <article key={hub.city} className="card" style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={17} color="var(--orange)" />
                    {hub.city}
                  </h3>
                  <span className="badge badge-sage">{hub.state}</span>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                  Provider: {hub.provider} • Fuel: {hub.fuelPolicy}
                </p>

                <div style={{ display: 'grid', gap: 10, marginBottom: 14 }}>
                  {hub.vehicles.map((v) => (
                    <div
                      key={v.model}
                      style={{
                        padding: 10,
                        borderRadius: 8,
                        border: '1px solid var(--border)',
                        fontSize: '0.86rem',
                      }}
                    >
                      <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Bike size={15} color="var(--teal)" />
                        {v.model}
                      </div>
                      <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>
                        Est. ₹{v.daily}/day • Deposit: ₹{v.deposit} • Limit: {v.kmLimit}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 12 }}>
                  Requirements: Valid Driving Licence (MCWG/MCWOG), Original ID, Helmet included.
                </div>

                <a
                  href={hub.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  Check Live Availability <ExternalLink size={14} />
                </a>
              </article>
            ))}
          </div>

          <div className="card" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
            <ShieldAlert size={20} color="var(--orange)" />
            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Prices shown are estimated standard rates. Always verify live availability, helmet condition, and RC/insurance papers with the rental provider before payment.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

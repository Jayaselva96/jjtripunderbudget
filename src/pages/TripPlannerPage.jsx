import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle, Save, Download, Share2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { destinations } from '../data/destinations';

const PRESET_MULTIPLIERS = {
  Backpacker: 0.75,
  Standard: 1.0,
  Comfort: 1.75,
};

function calculateEstimate(destName, numDays, numTravellers, multiplier = 1) {
  const dest = destinations.find((d) => d.name === destName);
  const daily = (dest?.dailyBudget || 1200) * multiplier;
  const d = Math.max(1, Number(numDays) || 1);
  const tr = Math.max(1, Number(numTravellers) || 1);
  const total = Math.round(daily * d * tr);

  return {
    transport: Math.round(total * 0.2),
    accommodation: Math.round(total * 0.35),
    food: Math.round(total * 0.25),
    localTransport: Math.round(total * 0.1),
    sightseeing: Math.round(total * 0.1),
  };
}

export default function TripPlannerPage() {
  const { t, handleSavePlan } = useApp();
  const [searchParams] = useSearchParams();

  const initialDest = searchParams.get('destination') || 'Ooty';
  const initialEst = calculateEstimate(initialDest, 3, 2, 1.0);

  const [destination, setDestination] = useState(initialDest);
  const [travellers, setTravellers] = useState(2);
  const [days, setDays] = useState(3);
  const [presetTier, setPresetTier] = useState('Standard');
  const [transport, setTransport] = useState(initialEst.transport);
  const [accommodation, setAccommodation] = useState(initialEst.accommodation);
  const [food, setFood] = useState(initialEst.food);
  const [localTransport, setLocalTransport] = useState(initialEst.localTransport);
  const [sightseeing, setSightseeing] = useState(initialEst.sightseeing);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const est = calculateEstimate(
      destination,
      days,
      travellers,
      PRESET_MULTIPLIERS[presetTier] || 1.0
    );
    setTransport(est.transport);
    setAccommodation(est.accommodation);
    setFood(est.food);
    setLocalTransport(est.localTransport);
    setSightseeing(est.sightseeing);
  }, [destination, days, travellers, presetTier]);

  const totalCost =
    Number(transport) +
    Number(accommodation) +
    Number(food) +
    Number(localTransport) +
    Number(sightseeing);

  const perPerson = travellers > 0 ? Math.round(totalCost / travellers) : totalCost;

  const onSave = (e) => {
    e.preventDefault();
    handleSavePlan({
      destination,
      travellers: Number(travellers),
      days: Number(days),
      transport: Number(transport),
      accommodation: Number(accommodation),
      food: Number(food),
      localTransport: Number(localTransport),
      sightseeing: Number(sightseeing),
      totalCost,
      perPerson,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const applyPreset = (name) => {
    setPresetTier(name);
  };

  const shareOnWhatsApp = () => {
    const msg = `TripUnderBudget Plan: ${destination} (${days} Days, ${travellers} Travellers) — Total: ₹${totalCost.toLocaleString('en-IN')} (₹${perPerson.toLocaleString('en-IN')}/person).`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const exportSummary = () => {
    const text = [
      `TripUnderBudget — Trip Budget Summary`,
      `======================================`,
      `Destination: ${destination}`,
      `Duration: ${days} Days | Travellers: ${travellers}`,
      ``,
      `Category Breakdown:`,
      `- Transport: ₹${transport}`,
      `- Accommodation: ₹${accommodation}`,
      `- Food: ₹${food}`,
      `- Local Transport: ₹${localTransport}`,
      `- Sightseeing: ₹${sightseeing}`,
      ``,
      `Total Estimated Cost: ₹${totalCost.toLocaleString('en-IN')}`,
      `Per-Person Cost: ₹${perPerson.toLocaleString('en-IN')}`,
      ``,
      `Note: Offline sample budget estimate for planning purposes only (not live fares).`,
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${destination.toLowerCase().replace(/\s+/g, '-')}-budget-plan.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <h1>{t.planner.title}</h1>
          <p>{t.planner.subtitle}</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 32,
              alignItems: 'start',
            }}
          >
            {/* Form */}
            <form className="card" style={{ padding: 28, gap: 16 }} onSubmit={onSave}>
              <div className="form-group">
                <label className="form-label">Quick Budget Presets</label>
                <div className="chip-group">
                  {Object.keys(PRESET_MULTIPLIERS).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className="chip"
                      onClick={() => applyPreset(preset)}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{t.planner.destination}</label>
                <input
                  type="text"
                  className="form-control"
                  list="dest-suggestions"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  required
                />
                <datalist id="dest-suggestions">
                  {destinations.map((d) => (
                    <option key={d.id} value={d.name} />
                  ))}
                </datalist>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">{t.planner.travellers}</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    className="form-control"
                    value={travellers}
                    onChange={(e) => setTravellers(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t.planner.days}</label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    className="form-control"
                    value={days}
                    onChange={(e) => setDays(Math.max(1, Number(e.target.value) || 1))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">{t.planner.transport}</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={transport}
                  onChange={(e) => setTransport(Math.max(0, Number(e.target.value) || 0))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t.planner.accommodation}</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={accommodation}
                  onChange={(e) => setAccommodation(Math.max(0, Number(e.target.value) || 0))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">{t.planner.food}</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  value={food}
                  onChange={(e) => setFood(Math.max(0, Number(e.target.value) || 0))}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-group">
                  <label className="form-label">{t.planner.localTransport}</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={localTransport}
                    onChange={(e) => setLocalTransport(Math.max(0, Number(e.target.value) || 0))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">{t.planner.sightseeing}</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={sightseeing}
                    onChange={(e) => setSightseeing(Math.max(0, Number(e.target.value) || 0))}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
                <button type="submit" className="btn btn-primary">
                  <Save size={18} />
                  {t.planner.savePlan}
                </button>
                <button type="button" className="btn btn-outline" onClick={exportSummary}>
                  <Download size={18} />
                  Export Summary
                </button>
                <button type="button" className="btn btn-outline" onClick={shareOnWhatsApp}>
                  <Share2 size={18} />
                  Share on WhatsApp
                </button>
              </div>

              {savedNotice && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    color: '#2F6846',
                    fontWeight: 600,
                    fontSize: '0.92rem',
                  }}
                >
                  <CheckCircle size={18} />
                  {t.planner.planSaved}
                </div>
              )}
            </form>

            {/* Summary */}
            <div className="card" style={{ padding: 28, background: 'linear-gradient(135deg, var(--brand-navy) 0%, var(--brand-navy-mid) 100%)', color: '#fff', border: 'none' }}>
              <span className="section-eyebrow">{destination}</span>
              <h2 style={{ color: '#fff', marginBottom: 20 }}>
                {days} Days • {travellers} {travellers === 1 ? 'Traveller' : 'Travellers'}
              </h2>

              <div
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  padding: 20,
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: 24,
                }}
              >
                <div style={{ fontSize: '0.85rem', opacity: 0.75 }}>{t.planner.totalCost}</div>
                <div style={{ fontSize: '2.2rem', fontWeight: 700, color: 'var(--orange)' }}>
                  ₹{totalCost.toLocaleString('en-IN')}
                </div>
                <div style={{ marginTop: 6, fontSize: '0.95rem', opacity: 0.9 }}>
                  {t.planner.perPerson}: <strong>₹{perPerson.toLocaleString('en-IN')}</strong>
                </div>
              </div>

              <h4 style={{ color: '#fff', marginBottom: 12, fontFamily: 'var(--font-body)' }}>
                {t.planner.breakdown}
              </h4>
              <div style={{ display: 'grid', gap: 10, fontSize: '0.92rem' }}>
                {[
                  ['Transport', transport],
                  ['Accommodation', accommodation],
                  ['Food', food],
                  ['Local Transport', localTransport],
                  ['Sightseeing', sightseeing],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderBottom: '1px solid rgba(255,255,255,0.1)',
                      paddingBottom: 6,
                    }}
                  >
                    <span style={{ opacity: 0.8 }}>{label}</span>
                    <strong>₹{Number(val).toLocaleString('en-IN')}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

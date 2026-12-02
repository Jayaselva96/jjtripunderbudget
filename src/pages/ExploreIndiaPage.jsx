import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { statesAndUTs } from '../data/statesAndUTs';
import { destinations, CATEGORIES } from '../data/destinations';
import DestinationCard from '../components/DestinationCard';

export default function ExploreIndiaPage() {
  const { t } = useApp();
  const [searchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedState, setSelectedState] = useState(searchParams.get('state') || 'All');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [regionFilter, setRegionFilter] = useState('All');

  const filteredDestinations = useMemo(() => {
    return destinations.filter((d) => {
      const matchesQuery =
        !query.trim() ||
        d.name.toLowerCase().includes(query.toLowerCase()) ||
        d.state.toLowerCase().includes(query.toLowerCase()) ||
        d.shortDesc.toLowerCase().includes(query.toLowerCase());
      const matchesState = selectedState === 'All' || d.state === selectedState;
      const matchesCategory = selectedCategory === 'All' || d.category === selectedCategory;
      return matchesQuery && matchesState && matchesCategory;
    });
  }, [query, selectedState, selectedCategory]);

  const filteredStates = useMemo(() => {
    if (regionFilter === 'All') return statesAndUTs;
    return statesAndUTs.filter((s) => s.region === regionFilter);
  }, [regionFilter]);

  const clearFilters = () => {
    setQuery('');
    setSelectedState('All');
    setSelectedCategory('All');
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <h1>{t.nav.explore}</h1>
          <p>
            Browse destinations across all 28 Indian states and 8 union territories by category,
            state, or budget.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Search & State Filter */}
          <div className="filter-bar">
            <div style={{ flex: '1 1 240px', position: 'relative' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="text"
                className="form-control"
                style={{ width: '100%', paddingLeft: 36 }}
                placeholder="Search destination or state..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <select
              className="form-control"
              style={{ minWidth: 200 }}
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
            >
              <option value="All">All 28 States & 8 UTs</option>
              {statesAndUTs.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name} ({s.type})
                </option>
              ))}
            </select>

            {(query || selectedState !== 'All' || selectedCategory !== 'All') && (
              <button type="button" className="btn btn-outline btn-sm" onClick={clearFilters}>
                {t.common.clearFilters}
              </button>
            )}
          </div>

          {/* Category Chips */}
          <div className="chip-group" style={{ marginBottom: 32 }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {t.categories[cat] || cat}
              </button>
            ))}
          </div>

          {/* Destinations Grid */}
          {filteredDestinations.length > 0 ? (
            <div className="grid-cards">
              {filteredDestinations.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>{t.common.noResults}</h3>
              <p>{t.common.tryAdjusting}</p>
              <button type="button" className="btn btn-primary" onClick={clearFilters}>
                {t.common.clearFilters}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* All 28 States & 8 UTs Directory */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Complete India Directory</span>
              <h2 className="section-title">28 States & 8 Union Territories</h2>
            </div>
            <div className="chip-group">
              {['All', 'South', 'North', 'West', 'East', 'Central', 'Northeast', 'Islands'].map(
                (reg) => (
                  <button
                    key={reg}
                    type="button"
                    className={`chip ${regionFilter === reg ? 'active' : ''}`}
                    onClick={() => setRegionFilter(reg)}
                  >
                    {reg}
                  </button>
                )
              )}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: 16,
            }}
          >
            {filteredStates.map((s) => (
              <button
                key={s.name}
                type="button"
                className="card"
                style={{ padding: 18, textAlign: 'left', cursor: 'pointer' }}
                onClick={() => {
                  setSelectedState(s.name);
                  window.scrollTo({ top: 180, behavior: 'smooth' });
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                  <strong style={{ color: 'var(--navy)', fontSize: '1rem' }}>{s.name}</strong>
                  <span className="badge badge-navy">{s.type === 'State' ? 'State' : 'UT'}</span>
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 6 }}>
                  <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                  {s.highlight}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

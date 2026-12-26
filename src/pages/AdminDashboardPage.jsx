import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  ShieldCheck,
  MapPin,
  Train,
  Image as ImageIcon,
  Smartphone,
  Plus,
  Trash2,
  Pencil,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api, hasConfiguredBackend } from '../utils/api';
import { logoutAdmin } from '../utils/storage';

const EMPTY_DEST = {
  id: '',
  name: '',
  state: '',
  category: 'Hill Station',
  dailyBudget: 1200,
  image: '',
  shortDesc: '',
  lat: '',
  lng: '',
  stayCost: '',
  foodCost: '',
  localTransport: '',
  bestTime: '',
  published: true,
};

const EMPTY_BANNER = {
  title: '',
  subtitle: '',
  image: '',
  link: '/explore',
  placement: 'home',
  order: 0,
  active: true,
};

const EMPTY_ROUTE = {
  id: '',
  from: '',
  to: '',
  type: 'Bus',
  operator: '',
  departure: '',
  arrival: '',
  durationHours: 6,
  durationLabel: '6h 00m',
  estimatedFare: 500,
  active: true,
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const {
    destinations: liveDest,
    routes: liveRoutes,
    banners: liveBanners,
    appConfig,
    contentVersion,
    currentAppVersion,
    syncContent,
    showToast,
  } = useApp();

  const [tab, setTab] = useState('overview');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [destList, setDestList] = useState(liveDest || []);
  const [bannerList, setBannerList] = useState(liveBanners || []);
  const [routeList, setRouteList] = useState(liveRoutes || []);

  const [destForm, setDestForm] = useState(EMPTY_DEST);
  const [editingDestId, setEditingDestId] = useState(null);

  const [bannerForm, setBannerForm] = useState(EMPTY_BANNER);
  const [routeForm, setRouteForm] = useState(EMPTY_ROUTE);

  const [brandForm, setBrandForm] = useState({
    appName: appConfig?.appName || 'TRUNDET',
    tagline: appConfig?.tagline || 'Explore More • Spend Less',
    logoUrl: appConfig?.logoUrl || '',
    websiteLogoUrl: appConfig?.websiteLogoUrl || '',
    announcement: appConfig?.announcement || '',
    announcementActive: Boolean(appConfig?.announcementActive),
  });

  const [versionForm, setVersionForm] = useState({
    latestVersion: appConfig?.latestVersion || currentAppVersion,
    minSupportedVersion: appConfig?.minSupportedVersion || '1.0.0',
    updateMessage: appConfig?.updateMessage || '',
    updateMandatory: Boolean(appConfig?.updateMandatory),
    playStoreUrl:
      appConfig?.playStoreUrl ||
      'https://play.google.com/store/apps/details?id=com.jjtripunderbudget.app',
  });

  const loadAdminData = async () => {
    if (!hasConfiguredBackend) return;
    setError('');
    try {
      const [d, b, r] = await Promise.all([
        api.adminGetDestinations(),
        api.adminGetBanners(),
        api.adminGetRoutes(),
      ]);
      if (Array.isArray(d)) setDestList(d);
      if (Array.isArray(b)) setBannerList(b);
      if (Array.isArray(r)) setRouteList(r);
    } catch (err) {
      setError(err.message || 'Failed to load admin records from backend.');
    }
  };

  useEffect(() => {
    loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  };

  const flash = (msg) => {
    setNotice(msg);
    setError('');
    showToast(msg, 'success');
    setTimeout(() => setNotice(''), 3500);
  };

  // --- Destination Handlers ---
  const saveDestination = async (e) => {
    e.preventDefault();
    if (!hasConfiguredBackend) {
      setError('Connect VITE_API_URL to your Render backend to save changes to MongoDB.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const payload = {
        ...destForm,
        dailyBudget: Number(destForm.dailyBudget) || 0,
        lat: destForm.lat === '' ? null : Number(destForm.lat),
        lng: destForm.lng === '' ? null : Number(destForm.lng),
      };
      if (editingDestId) {
        await api.adminUpdateDestination(editingDestId, payload);
        flash('Destination updated — live users will auto-sync!');
      } else {
        await api.adminCreateDestination(payload);
        flash('Destination published — live users will auto-sync!');
      }
      setDestForm(EMPTY_DEST);
      setEditingDestId(null);
      await loadAdminData();
      await syncContent(true);
    } catch (err) {
      setError(err.message || 'Could not save destination.');
    } finally {
      setBusy(false);
    }
  };

  const deleteDestination = async (id) => {
    if (!hasConfiguredBackend) return;
    setBusy(true);
    try {
      await api.adminDeleteDestination(id);
      flash('Destination deleted.');
      await loadAdminData();
      await syncContent(true);
    } catch (err) {
      setError(err.message || 'Delete failed.');
    } finally {
      setBusy(false);
    }
  };

  const togglePublish = async (d) => {
    if (!hasConfiguredBackend) return;
    try {
      await api.adminUpdateDestination(d.id, { published: d.published === false });
      flash(d.published === false ? 'Destination published!' : 'Destination unpublished.');
      await loadAdminData();
      await syncContent(true);
    } catch (err) {
      setError(err.message || 'Update failed.');
    }
  };

  // --- Banner Handlers ---
  const createBanner = async (e) => {
    e.preventDefault();
    if (!hasConfiguredBackend) {
      setError('Connect VITE_API_URL to save banners to MongoDB.');
      return;
    }
    setBusy(true);
    try {
      await api.adminCreateBanner({ ...bannerForm, order: Number(bannerForm.order) || 0 });
      setBannerForm(EMPTY_BANNER);
      flash('Banner added — live users will auto-sync!');
      await loadAdminData();
      await syncContent(true);
    } catch (err) {
      setError(err.message || 'Could not create banner.');
    } finally {
      setBusy(false);
    }
  };

  const deleteBanner = async (id) => {
    if (!hasConfiguredBackend) return;
    try {
      await api.adminDeleteBanner(id);
      flash('Banner deleted.');
      await loadAdminData();
      await syncContent(true);
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  };

  // --- Route Handlers ---
  const createRoute = async (e) => {
    e.preventDefault();
    if (!hasConfiguredBackend) {
      setError('Connect VITE_API_URL to save routes to MongoDB.');
      return;
    }
    setBusy(true);
    try {
      await api.adminCreateRoute({
        ...routeForm,
        durationHours: Number(routeForm.durationHours) || 0,
        estimatedFare: Number(routeForm.estimatedFare) || 0,
      });
      setRouteForm(EMPTY_ROUTE);
      flash('Travel route added!');
      await loadAdminData();
      await syncContent(true);
    } catch (err) {
      setError(err.message || 'Could not create route.');
    } finally {
      setBusy(false);
    }
  };

  const deleteRoute = async (id) => {
    if (!hasConfiguredBackend) return;
    try {
      await api.adminDeleteRoute(id);
      flash('Route deleted.');
      await loadAdminData();
      await syncContent(true);
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  };

  // --- Branding & App Version ---
  const saveBranding = async (e) => {
    e.preventDefault();
    if (!hasConfiguredBackend) {
      setError('Connect VITE_API_URL to update dynamic branding.');
      return;
    }
    setBusy(true);
    try {
      await api.adminUpdateAppConfig(brandForm);
      flash('Dynamic branding updated! Users receive updates automatically.');
      await syncContent(true);
    } catch (err) {
      setError(err.message || 'Could not update branding.');
    } finally {
      setBusy(false);
    }
  };

  const saveVersion = async (e) => {
    e.preventDefault();
    if (!hasConfiguredBackend) {
      setError('Connect VITE_API_URL to update app version settings.');
      return;
    }
    setBusy(true);
    try {
      await api.adminUpdateAppVersion(versionForm);
      flash('App version rules updated!');
      await syncContent(true);
    } catch (err) {
      setError(err.message || 'Could not update version rules.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ paddingBottom: 60 }}>
      <section className="page-header">
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={24} color="var(--orange)" />
              <h1 style={{ margin: 0 }}>TRUNDET Admin CMS</h1>
            </div>
            <p>Manage destinations, routes, banners, dynamic logos &amp; app versions from one dashboard.</p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-outline btn-sm" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} onClick={() => syncContent(true)}>
              <RefreshCw size={14} /> Sync Now
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleLogout}>
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </section>

      <div className="container" style={{ marginTop: 24 }}>
        {!hasConfiguredBackend && (
          <div style={{ display: 'flex', gap: 10, padding: '12px 16px', borderRadius: 12, background: 'var(--orange-soft)', border: '1px solid var(--orange)', marginBottom: 18, fontSize: '0.88rem' }}>
            <AlertCircle size={18} color="var(--orange)" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Preview Mode (No Backend URL):</strong> Set <code>VITE_API_URL</code> to your Render backend URL to enable live MongoDB saving and automatic syncing to all Android &amp; website users.
            </span>
          </div>
        )}

        {notice && (
          <div className="auth-alert auth-alert-success" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={16} /> <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="auth-alert auth-alert-error">{error}</div>
        )}

        {/* Tabs */}
        <div className="chip-group scroll-x" style={{ marginBottom: 22 }}>
          {[
            ['overview', 'Overview'],
            ['destinations', 'Destinations'],
            ['routes', 'Travel Routes'],
            ['branding', 'Banners & Branding'],
            ['version', 'App Version'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`chip ${tab === key ? 'active' : ''}`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="grid-cards">
            <div className="card" style={{ padding: 22 }}>
              <MapPin size={22} color="var(--orange)" />
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 8 }}>Destinations</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--navy)' }}>{destList.length}</div>
            </div>
            <div className="card" style={{ padding: 22 }}>
              <Train size={22} color="var(--orange)" />
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 8 }}>Travel Routes</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--navy)' }}>{routeList.length}</div>
            </div>
            <div className="card" style={{ padding: 22 }}>
              <ImageIcon size={22} color="var(--orange)" />
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 8 }}>Active Banners</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--navy)' }}>{bannerList.length}</div>
            </div>
            <div className="card" style={{ padding: 22 }}>
              <Smartphone size={22} color="var(--orange)" />
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 8 }}>Content Version / App Version</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy)' }}>
                v{contentVersion} • App v{currentAppVersion}
              </div>
            </div>
          </div>
        )}

        {/* DESTINATIONS */}
        {tab === 'destinations' && (
          <div style={{ display: 'grid', gap: 22 }}>
            <form onSubmit={saveDestination} className="card" style={{ padding: 22, display: 'grid', gap: 12 }}>
              <h3>{editingDestId ? `Edit Destination: ${editingDestId}` : 'Add New Destination'}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
                <input className="form-control" placeholder="Name *" required value={destForm.name} onChange={(e) => setDestForm({ ...destForm, name: e.target.value })} />
                <input className="form-control" placeholder="State *" required value={destForm.state} onChange={(e) => setDestForm({ ...destForm, state: e.target.value })} />
                <input className="form-control" placeholder="Category *" required value={destForm.category} onChange={(e) => setDestForm({ ...destForm, category: e.target.value })} />
                <input className="form-control" type="number" min="0" placeholder="Daily Budget (₹)" value={destForm.dailyBudget} onChange={(e) => setDestForm({ ...destForm, dailyBudget: e.target.value })} />
                <input className="form-control" placeholder="Image URL (https://...)" value={destForm.image} onChange={(e) => setDestForm({ ...destForm, image: e.target.value })} />
                <input className="form-control" placeholder="Best Time" value={destForm.bestTime} onChange={(e) => setDestForm({ ...destForm, bestTime: e.target.value })} />
                <input className="form-control" placeholder="Latitude (optional)" value={destForm.lat} onChange={(e) => setDestForm({ ...destForm, lat: e.target.value })} />
                <input className="form-control" placeholder="Longitude (optional)" value={destForm.lng} onChange={(e) => setDestForm({ ...destForm, lng: e.target.value })} />
                <input className="form-control" placeholder="Stay Cost (e.g. ₹600-₹1200)" value={destForm.stayCost} onChange={(e) => setDestForm({ ...destForm, stayCost: e.target.value })} />
                <input className="form-control" placeholder="Food Cost (e.g. ₹300/day)" value={destForm.foodCost} onChange={(e) => setDestForm({ ...destForm, foodCost: e.target.value })} />
              </div>
              <input className="form-control" placeholder="Short description" value={destForm.shortDesc} onChange={(e) => setDestForm({ ...destForm, shortDesc: e.target.value })} />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
                  <input type="checkbox" checked={Boolean(destForm.published)} onChange={(e) => setDestForm({ ...destForm, published: e.target.checked })} />
                  Published (visible to app &amp; web users)
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {editingDestId && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingDestId(null); setDestForm(EMPTY_DEST); }}>
                      Cancel
                    </button>
                  )}
                  <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
                    <Plus size={14} /> {editingDestId ? 'Update Destination' : 'Publish Destination'}
                  </button>
                </div>
              </div>
            </form>

            <div style={{ display: 'grid', gap: 10 }}>
              {destList.slice(0, 40).map((d) => (
                <div key={d.id} className="card" style={{ padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <strong>{d.name}</strong> <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>• {d.state} • ₹{d.dailyBudget}/day</span>
                    {d.published === false && <span className="badge badge-orange" style={{ marginLeft: 8 }}>Draft</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => togglePublish(d)}>
                      {d.published === false ? 'Publish' : 'Unpublish'}
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingDestId(d.id); setDestForm({ ...EMPTY_DEST, ...d, lat: d.lat ?? '', lng: d.lng ?? '' }); }}>
                      <Pencil size={14} />
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => deleteDestination(d.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRAVEL ROUTES */}
        {tab === 'routes' && (
          <div style={{ display: 'grid', gap: 22 }}>
            <form onSubmit={createRoute} className="card" style={{ padding: 22, display: 'grid', gap: 12 }}>
              <h3>Add Travel Route</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                <input className="form-control" placeholder="From City *" required value={routeForm.from} onChange={(e) => setRouteForm({ ...routeForm, from: e.target.value })} />
                <input className="form-control" placeholder="To City *" required value={routeForm.to} onChange={(e) => setRouteForm({ ...routeForm, to: e.target.value })} />
                <select className="form-control" value={routeForm.type} onChange={(e) => setRouteForm({ ...routeForm, type: e.target.value })}>
                  <option value="Bus">Bus</option>
                  <option value="Train">Train</option>
                  <option value="Aeroplane">Aeroplane</option>
                </select>
                <input className="form-control" placeholder="Operator *" required value={routeForm.operator} onChange={(e) => setRouteForm({ ...routeForm, operator: e.target.value })} />
                <input className="form-control" type="number" min="0" placeholder="Est. Fare (₹)" value={routeForm.estimatedFare} onChange={(e) => setRouteForm({ ...routeForm, estimatedFare: e.target.value })} />
                <input className="form-control" placeholder="Duration (e.g. 6h 30m)" value={routeForm.durationLabel} onChange={(e) => setRouteForm({ ...routeForm, durationLabel: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }} disabled={busy}>
                <Plus size={14} /> Add Route
              </button>
            </form>

            <div style={{ display: 'grid', gap: 10 }}>
              {routeList.map((r) => (
                <div key={r.id} className="card" style={{ padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <div>
                    <strong>{r.from} → {r.to}</strong> ({r.type}) — {r.operator} • ₹{r.estimatedFare}
                  </div>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => deleteRoute(r.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BANNERS & DYNAMIC BRANDING */}
        {tab === 'branding' && (
          <div style={{ display: 'grid', gap: 22 }}>
            <form onSubmit={saveBranding} className="card" style={{ padding: 22, display: 'grid', gap: 12 }}>
              <h3>Dynamic Branding (Updates Without Reinstalling APK)</h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: 0 }}>
                Changes here update the in-app logo, website logo, tagline, and top announcement banner dynamically. Native Android launcher icons &amp; splash screens require a new app build.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                <input className="form-control" placeholder="App Name" value={brandForm.appName} onChange={(e) => setBrandForm({ ...brandForm, appName: e.target.value })} />
                <input className="form-control" placeholder="Tagline" value={brandForm.tagline} onChange={(e) => setBrandForm({ ...brandForm, tagline: e.target.value })} />
                <input className="form-control" placeholder="In-App Logo URL (https://...)" value={brandForm.logoUrl} onChange={(e) => setBrandForm({ ...brandForm, logoUrl: e.target.value })} />
                <input className="form-control" placeholder="Website Logo URL (https://...)" value={brandForm.websiteLogoUrl} onChange={(e) => setBrandForm({ ...brandForm, websiteLogoUrl: e.target.value })} />
              </div>
              <input className="form-control" placeholder="Announcement message (optional)" value={brandForm.announcement} onChange={(e) => setBrandForm({ ...brandForm, announcement: e.target.value })} />
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
                <input type="checkbox" checked={brandForm.announcementActive} onChange={(e) => setBrandForm({ ...brandForm, announcementActive: e.target.checked })} />
                Show announcement bar to all users
              </label>
              <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }} disabled={busy}>
                Save Dynamic Branding
              </button>
            </form>

            <form onSubmit={createBanner} className="card" style={{ padding: 22, display: 'grid', gap: 12 }}>
              <h3>Add Promotional Homepage Banner</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
                <input className="form-control" placeholder="Banner Title *" required value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} />
                <input className="form-control" placeholder="Subtitle" value={bannerForm.subtitle} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} />
                <input className="form-control" placeholder="Banner Image URL (https://...)" value={bannerForm.image} onChange={(e) => setBannerForm({ ...bannerForm, image: e.target.value })} />
                <input className="form-control" placeholder="Link (e.g. /explore)" value={bannerForm.link} onChange={(e) => setBannerForm({ ...bannerForm, link: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }} disabled={busy}>
                <Plus size={14} /> Publish Banner
              </button>
            </form>

            {bannerList.length > 0 && (
              <div style={{ display: 'grid', gap: 10 }}>
                {bannerList.map((b) => (
                  <div key={b._id || b.title} className="card" style={{ padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <div>
                      <strong>{b.title}</strong> — <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>{b.subtitle}</span>
                    </div>
                    {b._id && (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => deleteBanner(b._id)}>
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* APP VERSION MANAGEMENT */}
        {tab === 'version' && (
          <form onSubmit={saveVersion} className="card" style={{ padding: 22, display: 'grid', gap: 12, maxWidth: 680 }}>
            <h3>App Version Management</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: 0 }}>
              Current installed build: <strong>v{currentAppVersion}</strong>. Only prompt an APK/Play Store update for new native features — ordinary content updates sync automatically.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Latest Version</label>
                <input className="form-control" value={versionForm.latestVersion} onChange={(e) => setVersionForm({ ...versionForm, latestVersion: e.target.value })} placeholder="e.g. 1.2.0" />
              </div>
              <div className="form-group">
                <label className="form-label">Minimum Supported Version</label>
                <input className="form-control" value={versionForm.minSupportedVersion} onChange={(e) => setVersionForm({ ...versionForm, minSupportedVersion: e.target.value })} placeholder="e.g. 1.0.0" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Update Announcement</label>
              <input className="form-control" value={versionForm.updateMessage} onChange={(e) => setVersionForm({ ...versionForm, updateMessage: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Google Play Store Update URL</label>
              <input className="form-control" value={versionForm.playStoreUrl} onChange={(e) => setVersionForm({ ...versionForm, playStoreUrl: e.target.value })} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
              <input type="checkbox" checked={versionForm.updateMandatory} onChange={(e) => setVersionForm({ ...versionForm, updateMandatory: e.target.checked })} />
              Mandatory update (blocks app until updated)
            </label>
            <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }} disabled={busy}>
              Save Version Rules
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

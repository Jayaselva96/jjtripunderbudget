import express from 'express';
import Destination from '../models/Destination.js';
import Banner from '../models/Banner.js';
import Route from '../models/Route.js';
import AppConfig from '../models/AppConfig.js';
import { requireAdmin } from '../middleware/auth.js';
import { bumpContentVersion, getOrCreateAppConfig } from '../utils/appConfigHelper.js';

const router = express.Router();
router.use(requireAdmin);

// Helper: sanitize safe URLs (http/https or relative ./)
function isSafeUrl(val) {
  if (!val) return true;
  const s = String(val).trim();
  return s.startsWith('https://') || s.startsWith('http://') || s.startsWith('./') || s.startsWith('/');
}

// --- Overview ---
router.get('/overview', async (_req, res) => {
  try {
    const [destinations, publishedCount, banners, routes, config] = await Promise.all([
      Destination.countDocuments(),
      Destination.countDocuments({ published: { $ne: false } }),
      Banner.countDocuments({ active: true }),
      Route.countDocuments({ active: true }),
      getOrCreateAppConfig(),
    ]);
    res.json({
      destinations,
      publishedDestinations: publishedCount,
      activeBanners: banners,
      activeRoutes: routes,
      contentVersion: config.contentVersion,
      latestVersion: config.latestVersion,
    });
  } catch {
    res.status(500).json({ error: 'Failed to load admin overview.' });
  }
});

// --- Destinations CMS ---
router.get('/destinations', async (_req, res) => {
  try {
    const items = await Destination.find().sort({ name: 1 });
    res.json(items);
  } catch {
    res.status(500).json({ error: 'Failed to load destinations.' });
  }
});

router.post('/destinations', async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.name || !data.state || !data.category) {
      return res.status(400).json({ error: 'Name, state, and category are required.' });
    }
    if (!data.id) {
      data.id = String(data.name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    }
    if (data.image && !isSafeUrl(data.image)) {
      return res.status(400).json({ error: 'Destination image must be a valid http(s) or relative URL.' });
    }
    const created = await Destination.create(data);
    await bumpContentVersion();
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/destinations/:id', async (req, res) => {
  try {
    if (req.body.image && !isSafeUrl(req.body.image)) {
      return res.status(400).json({ error: 'Destination image must be a valid http(s) or relative URL.' });
    }
    const updated = await Destination.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Destination not found' });
    await bumpContentVersion();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/destinations/:id', async (req, res) => {
  try {
    const deleted = await Destination.findOneAndDelete({ id: req.params.id });
    if (!deleted) return res.status(404).json({ error: 'Destination not found' });
    await bumpContentVersion();
    res.json({ message: 'Destination deleted', id: deleted.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Banners CMS ---
router.get('/banners', async (_req, res) => {
  try {
    const items = await Banner.find().sort({ order: 1, createdAt: -1 });
    res.json(items);
  } catch {
    res.status(500).json({ error: 'Failed to load banners.' });
  }
});

router.post('/banners', async (req, res) => {
  try {
    if (!req.body.title) return res.status(400).json({ error: 'Banner title is required.' });
    if (req.body.image && !isSafeUrl(req.body.image)) {
      return res.status(400).json({ error: 'Banner image must be a valid http(s) or relative URL.' });
    }
    const created = await Banner.create(req.body);
    await bumpContentVersion();
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/banners/:id', async (req, res) => {
  try {
    if (req.body.image && !isSafeUrl(req.body.image)) {
      return res.status(400).json({ error: 'Banner image must be a valid http(s) or relative URL.' });
    }
    const updated = await Banner.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: 'Banner not found' });
    await bumpContentVersion();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/banners/:id', async (req, res) => {
  try {
    const deleted = await Banner.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Banner not found' });
    await bumpContentVersion();
    res.json({ message: 'Banner deleted', id: deleted._id });
  } catch {
    res.status(400).json({ error: 'Invalid banner ID.' });
  }
});

// --- Travel Routes CMS ---
router.get('/routes', async (_req, res) => {
  try {
    const items = await Route.find().sort({ from: 1, estimatedFare: 1 });
    res.json(items);
  } catch {
    res.status(500).json({ error: 'Failed to load routes.' });
  }
});

router.post('/routes', async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.id) data.id = `r-${Date.now()}`;
    const created = await Route.create(data);
    await bumpContentVersion();
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/routes/:id', async (req, res) => {
  try {
    const updated = await Route.findOneAndUpdate({ id: req.params.id }, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: 'Route not found' });
    await bumpContentVersion();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/routes/:id', async (req, res) => {
  try {
    const deleted = await Route.findOneAndDelete({ id: req.params.id });
    if (!deleted) return res.status(404).json({ error: 'Route not found' });
    await bumpContentVersion();
    res.json({ message: 'Route deleted', id: deleted.id });
  } catch {
    res.status(400).json({ error: 'Invalid route ID.' });
  }
});

// --- Dynamic Branding / App Config ---
router.put('/app-config', async (req, res) => {
  try {
    const allowed = ['appName', 'tagline', 'logoUrl', 'websiteLogoUrl', 'announcement', 'announcementActive'];
    const updates = {};
    for (const k of allowed) {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    }
    if ((updates.logoUrl && !isSafeUrl(updates.logoUrl)) || (updates.websiteLogoUrl && !isSafeUrl(updates.websiteLogoUrl))) {
      return res.status(400).json({ error: 'Logo URLs must use http(s) or relative paths.' });
    }
    const updated = await AppConfig.findOneAndUpdate(
      { key: 'default' },
      { $set: updates, $inc: { contentVersion: 1 }, $setOnInsert: { key: 'default' } },
      { new: true, upsert: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- App Version Management ---
router.put('/app-version', async (req, res) => {
  try {
    const allowed = ['latestVersion', 'minSupportedVersion', 'updateMessage', 'updateMandatory', 'playStoreUrl'];
    const updates = {};
    for (const k of allowed) {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    }
    if (updates.playStoreUrl && !isSafeUrl(updates.playStoreUrl)) {
      return res.status(400).json({ error: 'Play Store URL must use https:// or http://.' });
    }
    const updated = await AppConfig.findOneAndUpdate(
      { key: 'default' },
      { $set: updates, $inc: { contentVersion: 1 }, $setOnInsert: { key: 'default' } },
      { new: true, upsert: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;

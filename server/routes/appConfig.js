import express from 'express';
import { getOrCreateAppConfig } from '../utils/appConfigHelper.js';

const router = express.Router();

// GET /api/app/config
router.get('/config', async (_req, res) => {
  try {
    const cfg = await getOrCreateAppConfig();
    res.json({
      appName: cfg.appName,
      tagline: cfg.tagline,
      logoUrl: cfg.logoUrl,
      websiteLogoUrl: cfg.websiteLogoUrl,
      announcement: cfg.announcement,
      announcementActive: cfg.announcementActive,
      contentVersion: cfg.contentVersion,
      updatedAt: cfg.updatedAt,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load app config.' });
  }
});

// GET /api/app/version
router.get('/version', async (_req, res) => {
  try {
    const cfg = await getOrCreateAppConfig();
    res.json({
      latestVersion: cfg.latestVersion,
      minSupportedVersion: cfg.minSupportedVersion,
      updateMessage: cfg.updateMessage,
      updateMandatory: cfg.updateMandatory,
      playStoreUrl: cfg.playStoreUrl,
      contentVersion: cfg.contentVersion,
    });
  } catch {
    res.status(500).json({ error: 'Failed to load app version info.' });
  }
});

export default router;

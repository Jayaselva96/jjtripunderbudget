import express from 'express';
import Banner from '../models/Banner.js';

const router = express.Router();

// GET /api/banners (public active banners; supports ?placement=home)
router.get('/', async (req, res) => {
  try {
    const filter = { active: true };
    if (req.query.placement) filter.placement = req.query.placement;
    const items = await Banner.find(filter).sort({ order: 1, createdAt: -1 });
    res.json(items);
  } catch {
    res.status(500).json({ error: 'Failed to load banners.' });
  }
});

export default router;

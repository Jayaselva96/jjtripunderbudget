import express from 'express';
import Route from '../models/Route.js';

const router = express.Router();

// GET /api/routes (public active travel routes; supports ?from=&to=&type=)
router.get('/', async (req, res) => {
  try {
    const filter = { active: true };
    if (req.query.type && req.query.type !== 'All') filter.type = req.query.type;
    if (req.query.from) filter.from = new RegExp(req.query.from.trim(), 'i');
    if (req.query.to) filter.to = new RegExp(req.query.to.trim(), 'i');
    const items = await Route.find(filter).sort({ estimatedFare: 1 });
    res.json(items);
  } catch {
    res.status(500).json({ error: 'Failed to load travel routes.' });
  }
});

export default router;

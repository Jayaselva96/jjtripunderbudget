import express from 'express';
import Destination from '../models/Destination.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET all destinations (optional ?state=...&category=...&popular=true)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.state) filter.state = req.query.state;
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    if (req.query.popular === 'true') filter.popular = true;
    if (req.query.hiddenGem === 'true') filter.hiddenGem = true;

    const items = await Destination.find(filter).sort({ name: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single destination by slug id or Mongo _id
router.get('/:id', async (req, res) => {
  try {
    const item = await Destination.findOne({
      $or: [{ id: req.params.id }, { _id: req.params.id.match(/^[0-9a-fA-F]{24}$/) ? req.params.id : null }],
    });
    if (!item) return res.status(404).json({ error: 'Destination not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create destination
router.post('/', requireAdmin, async (req, res) => {
  try {
    const created = await Destination.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update destination
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const updated = await Destination.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Destination not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE destination
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await Destination.findOneAndDelete({ id: req.params.id });
    if (!deleted) return res.status(404).json({ error: 'Destination not found' });
    res.json({ message: 'Destination deleted', id: deleted.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

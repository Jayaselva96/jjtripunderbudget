import express from 'express';
import SavedTrip from '../models/SavedTrip.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(optionalAuth);

// GET all saved trips (scoped to user if authenticated)
router.get('/', async (req, res) => {
  try {
    const filter = req.user ? { userId: req.user.userId } : {};
    const trips = await SavedTrip.find(filter).sort({ createdAt: -1 });
    res.json(trips);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST save a new trip
router.post('/', async (req, res) => {
  try {
    const payload = { ...req.body, userId: req.user ? req.user.userId : null };
    const created = await SavedTrip.create(payload);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE a saved trip by _id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await SavedTrip.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Saved trip not found' });
    res.json({ message: 'Saved trip deleted', id: deleted._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

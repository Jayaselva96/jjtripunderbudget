import express from 'express';
import SavedTrip from '../models/SavedTrip.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();
router.use(requireAuth);

// GET saved trips for the authenticated user only
router.get('/', async (req, res) => {
  try {
    const trips = await SavedTrip.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json(trips);
  } catch {
    res.status(500).json({ error: 'Failed to load saved trips.' });
  }
});

// POST save a new trip for the authenticated user
router.post('/', async (req, res) => {
  try {
    const { title, destinationId, destination, state, budget, days, travelers, notes, itinerary } = req.body;
    if (!title || !destination || budget === undefined || Number(budget) < 0) {
      return res.status(400).json({ error: 'Valid title, destination, and non-negative budget are required.' });
    }
    const created = await SavedTrip.create({
      userId: req.user.userId,
      title: String(title).trim(),
      destinationId: destinationId ? String(destinationId).trim() : undefined,
      destination: String(destination).trim(),
      state: state ? String(state).trim() : '',
      budget: Number(budget),
      days: Math.max(1, Number(days) || 1),
      travelers: Math.max(1, Number(travelers) || 1),
      notes: notes ? String(notes) : '',
      itinerary: Array.isArray(itinerary) ? itinerary.map(String) : [],
    });
    res.status(201).json(created);
  } catch {
    res.status(400).json({ error: 'Invalid trip data.' });
  }
});

// DELETE a saved trip owned by the authenticated user
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await SavedTrip.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
    if (!deleted) return res.status(404).json({ error: 'Saved trip not found.' });
    res.json({ message: 'Saved trip deleted', id: deleted._id });
  } catch {
    res.status(400).json({ error: 'Invalid trip ID.' });
  }
});

export default router;

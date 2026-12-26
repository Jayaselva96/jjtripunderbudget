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

// PUT update an existing saved trip owned by the authenticated user
router.put('/:id', async (req, res) => {
  try {
    const allowed = ['title', 'destination', 'state', 'budget', 'days', 'travelers', 'notes', 'itinerary'];
    const updates = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) {
        if (field === 'budget') {
          const val = Number(req.body[field]);
          if (Number.isNaN(val) || val < 0) return res.status(400).json({ error: 'Budget must be a non-negative number.' });
          updates[field] = val;
        } else if (field === 'days' || field === 'travelers') {
          updates[field] = Math.max(1, Number(req.body[field]) || 1);
        } else if (field === 'itinerary' && Array.isArray(req.body[field])) {
          updates[field] = req.body[field].map(String);
        } else {
          updates[field] = String(req.body[field]).trim();
        }
      }
    }
    const updated = await SavedTrip.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { $set: updates },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Saved trip not found.' });
    res.json(updated);
  } catch {
    res.status(400).json({ error: 'Invalid trip update data.' });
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

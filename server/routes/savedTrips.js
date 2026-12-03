import express from 'express';
import SavedTrip from '../models/SavedTrip.js';

const router = express.Router();

// GET all saved trips
router.get('/', async (req, res) => {
  try {
    const trips = await SavedTrip.find().sort({ createdAt: -1 });
    res.json(trips);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST save a new trip
router.post('/', async (req, res) => {
  try {
    const created = await SavedTrip.create(req.body);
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

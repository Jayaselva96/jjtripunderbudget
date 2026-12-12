import express from 'express';
import BudgetTrip from '../models/BudgetTrip.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET all budget trips (optional ?maxBudget=5000&tier=...)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.maxBudget) {
      filter.estimatedTotal = { $lte: Number(req.query.maxBudget) };
    }
    if (req.query.tier) filter.tier = req.query.tier;

    const trips = await BudgetTrip.find(filter).sort({ estimatedTotal: 1 });
    res.json(trips);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create budget trip
router.post('/', requireAdmin, async (req, res) => {
  try {
    const created = await BudgetTrip.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE budget trip
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await BudgetTrip.findOneAndDelete({ id: req.params.id });
    if (!deleted) return res.status(404).json({ error: 'Budget trip not found' });
    res.json({ message: 'Budget trip deleted', id: deleted.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

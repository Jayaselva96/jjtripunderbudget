import TempItem from '../models/TempItem.js';

export async function getTempItems(req, res) {
  try {
    const items = await TempItem.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function createTempItem(req, res) {
  try {
    const item = await TempItem.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function createSampleTempItem(req, res) {
  try {
    const item = await TempItem.create({
      name: 'Test Entry',
      message: 'Saved from backend test endpoint',
      data: { source: 'trip-under-budget', timestamp: new Date().toISOString() },
    });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

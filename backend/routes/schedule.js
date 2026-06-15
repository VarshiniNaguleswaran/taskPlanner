const router = require('express').Router();
const auth = require('../middleware/auth');
const Schedule = require('../models/Schedule');

// GET /api/schedule
router.get('/', auth, async (req, res) => {
  try {
    const { start, end, category } = req.query;
    const filter = { user: req.user._id };
    if (start || end) {
      filter.startTime = {};
      if (start) filter.startTime.$gte = new Date(start);
      if (end) filter.startTime.$lte = new Date(end);
    }
    if (category) filter.category = category;
    const events = await Schedule.find(filter).sort({ startTime: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/schedule
router.post('/', auth, async (req, res) => {
  try {
    const event = await Schedule.create({ ...req.body, user: req.user._id });
    res.status(201).json(event);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/schedule/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const event = await Schedule.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/schedule/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    const event = await Schedule.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

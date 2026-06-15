const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// GET /api/users/profile
router.get('/profile', auth, (req, res) => res.json(req.user));

// PUT /api/users/profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, role, department, avatar, preferences } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, role, department, avatar, preferences },
      { new: true, runValidators: true }
    );
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

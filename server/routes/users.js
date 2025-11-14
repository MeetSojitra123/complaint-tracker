const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get users, optionally filtered by role (case-insensitive)
router.get('/', async (req, res) => {
  try {
    const { role } = req.query;
    let query = {};
    if (role) {
      query.role = { $regex: `^${role}$`, $options: 'i' };
    }
    const users = await User.find(query).select('-password');
    res.json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;



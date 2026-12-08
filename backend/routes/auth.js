const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const router = express.Router();

router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email });
  if (existing) {
    return res.status(400).json({ message: 'Email already used' });
  }

  const hashed = await bcrypt.hash(password, 10);

  await User.create({ name, email, password: hashed });

  res.status(201).json({ message: 'Signup success' });
});

module.exports = router;
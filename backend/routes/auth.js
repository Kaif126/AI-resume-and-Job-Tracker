const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');
const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { loginLimit } = require('../middleware/limits');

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

router.post('/login', loginLimit, async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email });
  if (!user) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token });
});

router.get('/me', auth, async (req, res) => {
  const user = await User.findById(req.userId).select('-password');
  res.json(user);
});

module.exports = router;
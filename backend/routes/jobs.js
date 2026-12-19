const express = require('express');
const auth = require('../middleware/auth');
const Job = require('../models/Job');
const Application = require('../models/Application');

const router = express.Router();

router.post('/', auth, async (req, res) => {
  const { title, company, link, description } = req.body;

  if (!title || !company || !description) {
    return res.status(400).json({ message: 'Title, company and description are required' });
  }

  const job = await Job.create({ user: req.userId, title, company, link, description });
  await Application.create({ user: req.userId, job: job.id});

  res.status(201).json(job);
});

router.get('/', auth, async (req, res) => {
  const applications = await Application.find({ user: req.userId })
    .populate('job', 'title company link createdAt')
    .sort({ createdAt: -1 });
  res.json(applications);
});

module.exports = router;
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

router.delete('/:id', auth, async (req, res) => {
  const job = await Job.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }
  await Application.deleteOne({ job: job._id });
  res.json({ message: 'Job deleted' });
});

router.patch('/:id/application', auth, async (req, res) => {
  const { status, appliedDate, followUpDate, notes } = req.body;

  const application = await Application.findOneAndUpdate(
    { job: req.params.id, user: req.userId },
    { status, appliedDate, followUpDate, notes },
    { new: true, runValidators: true }
  );

  if (!application) {
    return res.status(404).json({ message: 'Application not found' });
  }
  res.json(application);
});

router.get('/:id', auth, async (req, res) => {
  const job = await Job.findOne({ _id: req.params.id, user: req.userId });
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }

  const application = await Application.findOne({ job: job._id, user: req.userId });
  res.json({ job, application });
});

module.exports = router;
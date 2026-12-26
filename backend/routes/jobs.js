const express = require('express');
const auth = require('../middleware/auth');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Resume = require('../models/Resume');
const MatchResult = require('../models/MatchResult');
const { runMatch, checkInputs } = require('../services/match');
const { matchLimit } = require('../middleware/limits');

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
  const update = {};
for (const key of ['status', 'appliedDate', 'followUpDate', 'notes']) {
  if (req.body[key] !== undefined) update[key] = req.body[key];
}

const application = await Application.findOneAndUpdate(
  { job: req.params.id, user: req.userId },
  update,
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

router.post('/:id/match', auth, matchLimit, async (req, res) => {
  const { resumeId, rerun } = req.body;
  if (!resumeId) {
    return res.status(400).json({ message: 'resumeId is required' });
  }

  const job = await Job.findOne({ _id: req.params.id, user: req.userId });
  const resume = await Resume.findOne({ _id: resumeId, user: req.userId });
  if (!job || !resume) {
    return res.status(404).json({ message: 'Job or resume not found' });
  }

  const filter = { user: req.userId, resume: resume._id, job: job._id };
  const existing = await MatchResult.findOne(filter);

  if (existing && !rerun) {
    const outdated = existing.updatedAt < job.updatedAt || existing.updatedAt < resume.updatedAt;
    return res.json({ result: existing, cached: true, outdated });
  }

   try {
    checkInputs(resume.text, job.description);
  } catch (err) {
    await MatchResult.deleteOne({ user: req.userId, resume: resume._id, job: job._id });
    return res.status(422).json({ message: err.userMessage || 'This resume and job cannot be matched.' });
  }

  let data;
  try {
    data = await runMatch(resume.text, job.description);
  } catch (err) {
    if (err.userMessage) {
      return res.status(422).json({ message: err.userMessage });
    }
    console.log(err.message);
    return res.status(502).json({ message: 'The AI service is busy. Please try again in a minute.' });
  }

  data.score = Math.min(100, Math.max(0, data.score));
  const result = await MatchResult.findOneAndUpdate(filter, data, { upsert: true, new: true });
  res.json({ result, cached: false, outdated: false });
});

module.exports = router;
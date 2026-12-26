const express = require('express');
const multer = require('multer');
const pdf = require('pdf-parse');
const auth = require('../middleware/auth');
const Resume = require('../models/Resume');
const { checkResume } = require('../services/match');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
});

router.post('/', auth, upload.single('resume'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  const data = await pdf(req.file.buffer);
  const text = data.text.trim();

    try {
    checkResume(text);
  } catch (err) {
    return res.status(400).json({ message: err.userMessage });
  }

  const resume = await Resume.create({
    user: req.userId,
    title: req.body.title || req.file.originalname,
    fileName: req.file.originalname,
    text,
  });

  res.status(201).json({ id: resume._id, title: resume.title, preview: text.slice(0, 200) });
});

router.get('/', auth, async (req, res) => {
  const resumes = await Resume.find({ user: req.userId }).select('-text').sort({ createdAt: -1 });
  res.json(resumes);
});

router.delete('/:id', auth, async (req, res) => {
  const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.userId});
  if (!resume) {
    return res.status(404).json({ message: 'Resume not found' });
  }
  res.json({ message: 'Resume deleted' });
});

module.exports = router;
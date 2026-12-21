const mongoose = require('mongoose');

const matchResultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  score: { type: Number, required: true, min: 0, max: 100 },
  matchedSkills: [String],
  missingSkills: [String],
  summary: String,
  suggestions: [String],
}, { timestamps: true });

matchResultSchema.index({ resume: 1, job: 1 }, { unique: true });

module.exports = mongoose.model('MatchResult', matchResultSchema);
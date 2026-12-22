const mongoose = require('mongoose');

const areaSchema = new mongoose.Schema({ score: Number, note: String }, { _id: false });

const matchResultSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  score: { type: Number, required: true, min: 0, max: 100 },
  breakdown: {
    skills: areaSchema,
    experience: areaSchema,
    projects: areaSchema,
    education: areaSchema,
  },
  matchedSkills: [String],
  missingSkills: [String],
  summary: String,
  suggestions: [String],
}, { timestamps: true });

matchResultSchema.index({ resume: 1, job: 1 }, { unique: true });

module.exports = mongoose.model('MatchResult', matchResultSchema);
const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  status: { type: String, enum: ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'], default: 'Saved' },
  appliedDate: { type:Date  },
followUpDate: { type:Date  },
notes: { type:String  },
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
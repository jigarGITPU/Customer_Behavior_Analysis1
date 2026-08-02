const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  datasetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dataset',
    index: true
  },
  action: {
    type: String,
    required: true
  },
  details: { type: String },
  executionTimeMs: { type: Number },
  status: {
    type: String,
    enum: ['success', 'error'],
    default: 'success'
  },
  error: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);

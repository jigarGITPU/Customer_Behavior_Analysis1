const mongoose = require('mongoose');

const SelfHealingReportSchema = new mongoose.Schema({
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sourceFilePath: { type: String },
  healedFilePath: { type: String },
  repairs: [{
    column: { type: String },
    repairType: { type: String },
    affectedRows: { type: Number },
    details: { type: String }
  }],
  summary: {
    totalRepairs: { type: Number, default: 0 },
    columnsRepaired: { type: Number, default: 0 },
    rowsAffected: { type: Number, default: 0 },
    executionTimeMs: { type: Number, default: 0 }
  },
  recommendations: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('SelfHealingReport', SelfHealingReportSchema);

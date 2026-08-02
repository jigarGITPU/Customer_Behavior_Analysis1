const mongoose = require('mongoose');

const MappingEntrySchema = new mongoose.Schema({
  sourceColumn: { type: String, required: true },
  targetColumn: { type: String },
  confidence: { type: Number, default: 0 },
  method: { type: String, enum: ['exact', 'fuzzy', 'sbert', 'manual', 'alias'], default: 'fuzzy' },
  status: { type: String, enum: ['auto', 'suggested', 'manual', 'unmapped'], default: 'unmapped' }
}, { _id: false });

const SchemaMappingReportSchema = new mongoose.Schema({
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  retentionType: { type: String, enum: ['customer', 'employee'] },
  mappings: [MappingEntrySchema],
  unmappedColumns: [String],
  summary: {
    totalColumns: { type: Number, default: 0 },
    autoMapped: { type: Number, default: 0 },
    suggested: { type: Number, default: 0 },
    manual: { type: Number, default: 0 },
    unmapped: { type: Number, default: 0 },
    executionTimeMs: { type: Number, default: 0 }
  },
  appliedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('SchemaMappingReport', SchemaMappingReportSchema);

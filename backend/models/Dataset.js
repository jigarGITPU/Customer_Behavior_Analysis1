const mongoose = require('mongoose');

const DatasetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a dataset name']
  },
  description: {
    type: String
  },
  originalFileName: {
    type: String
  },
  fileName: {
    type: String
  },
  filePath: {
    type: String
  },
  validatedFilePath: {
    type: String
  },
  cleanedFilePath: {
    type: String
  },
  fileSize: {
    type: Number
  },
  fileType: {
    type: String,
    enum: ['csv', 'xlsx', 'xls']
  },
  mimeType: {
    type: String
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: [
      'uploaded',
      'processing',
      'validated',
      'cleaned',
      'analyzed',
      'ready',
      'needs_improvement',
      'error',
      'schema_mapped',
      'healed',
      'drift_detected',
      'featured',
      'segmented',
      'trained',
      'scored'
    ],
    default: 'uploaded'
  },
  version: {
    type: Number,
    default: 1
  },
  parentDataset: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dataset'
  },
  metadata: {
    rows: Number,
    columns: Number,
    columnNames: [String],
    columnTypes: Object,
    sampleData: Array,
    missingValues: Object,
    basicStats: Object
  },
  tags: [String],
  // === Multi-Domain Retention Fields ===
  retentionType: {
    type: String,
    enum: ['customer', 'employee'],
    default: 'customer'
  },
  analysisName: {
    type: String
  },
  analysisDescription: {
    type: String
  },
  analysisStatus: {
    type: String,
    enum: ['created', 'in_progress', 'completed', 'failed'],
    default: 'created'
  },
  currentPhase: {
    type: String,
    enum: ['upload', 'validation', 'cleaning', 'analysis', 'ml', 'prediction', 'complete'],
    default: 'upload'
  },
  pipelineStatus: {
    validation: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
    cleaning: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
    missingValues: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
    duplicates: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
    statistics: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
    readiness: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
    schemaMapping: { type: String, enum: ['pending', 'running', 'completed', 'failed', 'skipped'], default: 'pending' },
    selfHealing: { type: String, enum: ['pending', 'running', 'completed', 'failed', 'skipped'], default: 'pending' },
    analytics: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
    featureEngineering: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' },
    prediction: { type: String, enum: ['pending', 'running', 'completed', 'failed'], default: 'pending' }
  },
  schemaMapping: { type: Object },
  healedFilePath: { type: String },
  engineeredFilePath: { type: String },
  analysisCreatedDate: { type: Date, default: Date.now },
  // === End Multi-Domain Fields ===
  isActive: {
    type: Boolean,
    default: true
  },
  processingHistory: [{
    action: String,
    timestamp: { type: Date, default: Date.now },
    details: String,
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

DatasetSchema.virtual('downloadUrl').get(function() {
  return `/api/datasets/${this._id}/download`;
});

module.exports = mongoose.model('Dataset', DatasetSchema);

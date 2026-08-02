require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const { uploadPath } = require('./middleware/upload');

connectDB();

const app = express();
const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }));
app.use(cors({
  origin: allowedOrigin,
  credentials: true
}));

app.use('/uploads', express.static(uploadPath));

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'RetentionIQ API is running' });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/datasets', require('./routes/datasetRoutes'));
app.use('/api/validation', require('./routes/validationRoutes'));
app.use('/api/cleaning', require('./routes/cleaningRoutes'));
app.use('/api/missing-values', require('./routes/missingValueRoutes'));
app.use('/api/duplicates', require('./routes/duplicateRoutes'));
app.use('/api/statistics', require('./routes/statisticsRoutes'));
app.use('/api/readiness', require('./routes/readinessRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// Phase 3: AI Intelligence Routes
app.use('/api/schema', require('./routes/schemaRoutes'));
app.use('/api/healing', require('./routes/healingRoutes'));
app.use('/api/model-selector', require('./routes/modelSelectorRoutes'));
app.use('/api/drift', require('./routes/driftRoutes'));

// Phase 4: Machine Learning Routes
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/features', require('./routes/featureRoutes'));
app.use('/api/segmentation', require('./routes/segmentationRoutes'));
app.use('/api/prediction', require('./routes/predictionRoutes'));
app.use('/api/risk', require('./routes/riskRoutes'));
app.use('/api/evaluation', require('./routes/evaluationRoutes'));

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

module.exports = app;

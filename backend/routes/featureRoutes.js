const express = require('express');
const { runFeatureEngineering, getFeatureReport, downloadEngineeredDataset } = require('../controllers/featureController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runFeatureEngineering);
router.get('/:datasetId', getFeatureReport);
router.get('/:datasetId/download', downloadEngineeredDataset);

module.exports = router;

const express = require('express');
const { runDatasetCleaning, getCleaningReport, downloadCleanedDataset } = require('../controllers/cleaningController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runDatasetCleaning);
router.get('/:datasetId', getCleaningReport);
router.get('/:datasetId/download', downloadCleanedDataset);

module.exports = router;

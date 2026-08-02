const express = require('express');
const { runDatasetReadiness, getReadinessReport } = require('../controllers/readinessController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runDatasetReadiness);
router.get('/:datasetId', getReadinessReport);

module.exports = router;

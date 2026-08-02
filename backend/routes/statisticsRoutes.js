const express = require('express');
const { runDatasetStatistics, getStatisticsReport } = require('../controllers/statisticsController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runDatasetStatistics);
router.get('/:datasetId', getStatisticsReport);

module.exports = router;

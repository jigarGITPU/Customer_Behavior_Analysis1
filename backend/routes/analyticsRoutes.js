const express = require('express');
const { runAnalytics, getAnalyticsReport } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runAnalytics);
router.get('/:datasetId', getAnalyticsReport);

module.exports = router;

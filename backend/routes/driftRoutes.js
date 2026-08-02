const express = require('express');
const { runDriftDetection, getDriftReport } = require('../controllers/driftController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runDriftDetection);
router.get('/:datasetId', getDriftReport);

module.exports = router;

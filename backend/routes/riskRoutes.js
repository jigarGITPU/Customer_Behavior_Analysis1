const express = require('express');
const { runRiskScoring, getRiskReport } = require('../controllers/riskController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runRiskScoring);
router.get('/:datasetId', getRiskReport);

module.exports = router;

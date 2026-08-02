const express = require('express');
const { runMissingValueAnalysis, getMissingValueReport } = require('../controllers/missingValueController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runMissingValueAnalysis);
router.get('/:datasetId', getMissingValueReport);

module.exports = router;

const express = require('express');
const { runDuplicateDetection, getDuplicateReport } = require('../controllers/duplicateController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runDuplicateDetection);
router.get('/:datasetId', getDuplicateReport);

module.exports = router;

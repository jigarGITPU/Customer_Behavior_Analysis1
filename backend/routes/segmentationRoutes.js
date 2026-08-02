const express = require('express');
const { runSegmentation, getSegmentationReport } = require('../controllers/segmentationController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runSegmentation);
router.get('/:datasetId', getSegmentationReport);

module.exports = router;

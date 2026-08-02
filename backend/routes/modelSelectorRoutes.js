const express = require('express');
const { runModelSelection, getModelRecommendation } = require('../controllers/modelSelectorController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runModelSelection);
router.get('/:datasetId', getModelRecommendation);

module.exports = router;

const express = require('express');
const { trainModels, predict, getPredictionReport } = require('../controllers/predictionController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/train/:datasetId', trainModels);
router.post('/predict/:datasetId', predict);
router.get('/:datasetId', getPredictionReport);

module.exports = router;

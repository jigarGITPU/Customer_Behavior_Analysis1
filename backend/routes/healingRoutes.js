const express = require('express');
const { runSelfHealing, getSelfHealingReport, downloadHealedDataset } = require('../controllers/healingController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runSelfHealing);
router.get('/:datasetId', getSelfHealingReport);
router.get('/:datasetId/download', downloadHealedDataset);

module.exports = router;

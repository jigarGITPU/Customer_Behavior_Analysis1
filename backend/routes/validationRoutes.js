const express = require('express');
const { runDatasetValidation, getValidationReport } = require('../controllers/validationController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runDatasetValidation);
router.get('/:datasetId', getValidationReport);

module.exports = router;

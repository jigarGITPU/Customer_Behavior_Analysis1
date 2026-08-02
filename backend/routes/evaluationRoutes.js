const express = require('express');
const { runEvaluation, getEvaluationReport } = require('../controllers/evaluationController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runEvaluation);
router.get('/:datasetId', getEvaluationReport);

module.exports = router;

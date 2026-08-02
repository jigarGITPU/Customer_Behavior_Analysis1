const express = require('express');
const { runSchemaMapping, getSchemaReport, applySchemaMapping } = require('../controllers/schemaController');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post('/run/:datasetId', runSchemaMapping);
router.get('/:datasetId', getSchemaReport);
router.post('/apply/:datasetId', applySchemaMapping);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  healthCheck,
  databaseStatus
} = require('../controllers/healthController');

// GET /api/health - General health check
router.get('/', healthCheck);

// GET /api/health/database - Database status check
router.get('/database', databaseStatus);

module.exports = router;

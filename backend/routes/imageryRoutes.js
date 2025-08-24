const express = require('express');
const router = express.Router();
const {
  getScenes,
  getStatistics,
  storeScenes,
  storeStatistics
} = require('../controllers/imageryController');

// GET /api/imagery/aois/:aoiId/scenes - Get scenes for an AOI
router.get('/aois/:aoiId/scenes', getScenes);

// GET /api/imagery/aois/:aoiId/statistics - Get statistics for an AOI
router.get('/aois/:aoiId/statistics', getStatistics);

// POST /api/imagery/aois/:aoiId/scenes - Store scenes data
router.post('/aois/:aoiId/scenes', storeScenes);

// POST /api/imagery/aois/:aoiId/statistics - Store statistics data
router.post('/aois/:aoiId/statistics', storeStatistics);

module.exports = router;

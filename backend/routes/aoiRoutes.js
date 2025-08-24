const express = require('express');
const router = express.Router();
const {
  getAllAois,
  getAoiById,
  createAoi,
  updateAoi,
  deleteAoi
} = require('../controllers/aoiController');

// GET /api/aois - Get all AOIs
router.get('/', getAllAois);

// GET /api/aois/:id - Get AOI by ID
router.get('/:id', getAoiById);

// POST /api/aois - Create new AOI
router.post('/', createAoi);

// PUT /api/aois/:id - Update AOI
router.put('/:id', updateAoi);

// DELETE /api/aois/:id - Delete AOI
router.delete('/:id', deleteAoi);

module.exports = router;

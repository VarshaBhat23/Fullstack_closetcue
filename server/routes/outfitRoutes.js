const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getAllOutfits,
  getOutfitById,
  createOutfit,
  deleteOutfit,
} = require('../controllers/outfitController');

const router = express.Router();

router.use(protect);

router.get('/', getAllOutfits);
router.get('/:id', getOutfitById);
router.post('/', createOutfit);
router.delete('/:id', deleteOutfit);

module.exports = router;

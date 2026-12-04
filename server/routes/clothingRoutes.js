const express = require('express');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const {
  getAllClothes,
  getClothingById,
  createClothing,
  updateClothing,
  deleteClothing,
} = require('../controllers/clothingController');

const router = express.Router();

router.use(protect);

router.get('/', getAllClothes);
router.get('/:id', getClothingById);
router.post('/', upload.single('image'), createClothing);
router.put('/:id', upload.single('image'), updateClothing);
router.delete('/:id', deleteClothing);

module.exports = router;

const mongoose = require('mongoose');

const CLOTHING_CATEGORIES = [
  'Tops',
  'Bottoms',
  'Dresses',
  'Outerwear',
  'Footwear',
  'Accessories',
];

const OCCASIONS = ['Casual', 'College', 'Party', 'Formal'];

const clothingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Clothing name is required'],
    trim: true,
    maxlength: [100, 'Clothing name cannot exceed 100 characters'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: CLOTHING_CATEGORIES,
      message: 'Please select a valid category',
    },
  },
  color: {
    type: String,
    required: [true, 'Color is required'],
    trim: true,
    maxlength: [40, 'Color cannot exceed 40 characters'],
  },
  occasion: {
    type: String,
    required: [true, 'Occasion is required'],
    enum: {
      values: OCCASIONS,
      message: 'Please select a valid occasion',
    },
  },
  image: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Clothing', clothingSchema);
module.exports.CLOTHING_CATEGORIES = CLOTHING_CATEGORIES;
module.exports.OCCASIONS = OCCASIONS;

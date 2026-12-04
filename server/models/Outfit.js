const mongoose = require('mongoose');
const { OCCASIONS } = require('./Clothing');

const outfitSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Outfit name is required'],
    trim: true,
    maxlength: [100, 'Outfit name cannot exceed 100 characters'],
  },
  occasion: {
    type: String,
    required: [true, 'Occasion is required'],
    enum: {
      values: OCCASIONS,
      message: 'Please select a valid occasion',
    },
  },
  top: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clothing',
    default: null,
  },
  bottom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clothing',
    default: null,
  },
  footwear: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clothing',
    default: null,
  },
  accessories: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Clothing',
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Outfit', outfitSchema);

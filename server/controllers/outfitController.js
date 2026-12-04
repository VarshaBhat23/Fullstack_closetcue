const mongoose = require('mongoose');
const Outfit = require('../models/Outfit');
const Clothing = require('../models/Clothing');

const POPULATE_FIELDS = 'top bottom footwear accessories';

// GET /api/outfits
const getAllOutfits = async (req, res, next) => {
  try {
    const outfits = await Outfit.find({ user: req.user._id })
      .populate(POPULATE_FIELDS)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: outfits.length,
      data: outfits,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/outfits/:id
const getOutfitById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid outfit ID',
      });
    }

    const outfit = await Outfit.findOne({ _id: id, user: req.user._id }).populate(
      POPULATE_FIELDS
    );
    if (!outfit) {
      return res.status(404).json({
        success: false,
        message: 'Outfit not found',
      });
    }

    res.status(200).json({
      success: true,
      data: outfit,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/outfits
const createOutfit = async (req, res, next) => {
  try {
    const { name, occasion, top, bottom, footwear, accessories } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Outfit name is required',
      });
    }

    if (!top || !bottom) {
      return res.status(400).json({
        success: false,
        message: 'Please select both a top and a bottom for your outfit',
      });
    }

    const slotEntries = [
      ['top', top],
      ['bottom', bottom],
      ['footwear', footwear || null],
      ['accessories', accessories || null],
    ];

    for (const [slotName, itemId] of slotEntries) {
      if (!itemId) continue;
      if (!mongoose.Types.ObjectId.isValid(itemId)) {
        return res.status(400).json({
          success: false,
          message: `Invalid ID provided for ${slotName}`,
        });
      }
      const exists = await Clothing.exists({ _id: itemId, user: req.user._id });
      if (!exists) {
        return res.status(404).json({
          success: false,
          message: `Selected ${slotName} item was not found in your wardrobe`,
        });
      }
    }

    const outfit = await Outfit.create({
      user: req.user._id,
      name: name.trim(),
      occasion,
      top,
      bottom,
      footwear: footwear || null,
      accessories: accessories || null,
    });

    const populatedOutfit = await Outfit.findById(outfit._id).populate(
      POPULATE_FIELDS
    );

    res.status(201).json({
      success: true,
      message: 'Outfit saved to your collection',
      data: populatedOutfit,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/outfits/:id
const deleteOutfit = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid outfit ID',
      });
    }

    const deletedOutfit = await Outfit.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });
    if (!deletedOutfit) {
      return res.status(404).json({
        success: false,
        message: 'Outfit not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Outfit deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllOutfits,
  getOutfitById,
  createOutfit,
  deleteOutfit,
};

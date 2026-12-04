const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Clothing = require('../models/Clothing');
const Outfit = require('../models/Outfit');

// Helper to safely delete an uploaded image file from disk
const deleteImageFile = (imagePath) => {
  if (!imagePath || !imagePath.startsWith('/uploads/')) return;
  const filename = path.basename(imagePath);
  const fullPath = path.join(__dirname, '..', 'uploads', filename);
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, (err) => {
      if (err) {
        console.error(`Failed to delete file ${fullPath}:`, err.message);
      }
    });
  }
};

// GET /api/clothes
const getAllClothes = async (req, res, next) => {
  try {
    const { search, category, occasion } = req.query;
    const filter = { user: req.user._id };

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (occasion && occasion !== 'All') {
      filter.occasion = occasion;
    }
    if (search && search.trim()) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }

    const clothes = await Clothing.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: clothes.length,
      data: clothes,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/clothes/:id
const getClothingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid clothing item ID',
      });
    }

    const item = await Clothing.findOne({ _id: id, user: req.user._id });
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Clothing item not found',
      });
    }

    res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/clothes
const createClothing = async (req, res, next) => {
  try {
    const { name, category, color, occasion } = req.body;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : '';

    const clothing = await Clothing.create({
      user: req.user._id,
      name,
      category,
      color,
      occasion,
      image: imagePath,
    });

    res.status(201).json({
      success: true,
      message: 'Clothing item added to your wardrobe',
      data: clothing,
    });
  } catch (error) {
    if (req.file) {
      deleteImageFile(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
};

// PUT /api/clothes/:id
const updateClothing = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      if (req.file) deleteImageFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        success: false,
        message: 'Invalid clothing item ID',
      });
    }

    const existingItem = await Clothing.findOne({ _id: id, user: req.user._id });
    if (!existingItem) {
      if (req.file) deleteImageFile(`/uploads/${req.file.filename}`);
      return res.status(404).json({
        success: false,
        message: 'Clothing item not found',
      });
    }

    const { name, category, color, occasion, removeImage } = req.body;
    const updates = {
      name: name !== undefined ? name : existingItem.name,
      category: category !== undefined ? category : existingItem.category,
      color: color !== undefined ? color : existingItem.color,
      occasion: occasion !== undefined ? occasion : existingItem.occasion,
    };

    const previousImage = existingItem.image;
    let shouldDeleteOldImage = false;

    if (req.file) {
      updates.image = `/uploads/${req.file.filename}`;
      shouldDeleteOldImage = Boolean(previousImage);
    } else if (removeImage === 'true' || removeImage === true) {
      updates.image = '';
      shouldDeleteOldImage = Boolean(previousImage);
    }

    const updatedItem = await Clothing.findOneAndUpdate(
      { _id: id, user: req.user._id },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (shouldDeleteOldImage) {
      deleteImageFile(previousImage);
    }

    res.status(200).json({
      success: true,
      message: 'Clothing item updated successfully',
      data: updatedItem,
    });
  } catch (error) {
    if (req.file) {
      deleteImageFile(`/uploads/${req.file.filename}`);
    }
    next(error);
  }
};

// DELETE /api/clothes/:id
const deleteClothing = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid clothing item ID',
      });
    }

    const item = await Clothing.findOne({ _id: id, user: req.user._id });
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Clothing item not found',
      });
    }

    await Clothing.deleteOne({ _id: id, user: req.user._id });
    deleteImageFile(item.image);

    // Clear references to this deleted clothing item in any saved outfits for this user
    await Promise.all([
      Outfit.updateMany({ user: req.user._id, top: id }, { $set: { top: null } }),
      Outfit.updateMany({ user: req.user._id, bottom: id }, { $set: { bottom: null } }),
      Outfit.updateMany({ user: req.user._id, footwear: id }, { $set: { footwear: null } }),
      Outfit.updateMany({ user: req.user._id, accessories: id }, { $set: { accessories: null } }),
    ]);

    // Remove outfits that have no remaining clothing items at all
    await Outfit.deleteMany({
      user: req.user._id,
      top: null,
      bottom: null,
      footwear: null,
      accessories: null,
    });

    res.status(200).json({
      success: true,
      message: 'Clothing item deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllClothes,
  getClothingById,
  createClothing,
  updateClothing,
  deleteClothing,
};

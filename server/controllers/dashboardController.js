const Clothing = require('../models/Clothing');
const { CLOTHING_CATEGORIES } = require('../models/Clothing');
const Outfit = require('../models/Outfit');

// GET /api/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [totalClothes, totalOutfits, categoryAggregation, recentClothes] =
      await Promise.all([
        Clothing.countDocuments({ user: userId }),
        Outfit.countDocuments({ user: userId }),
        Clothing.aggregate([
          { $match: { user: userId } },
          { $group: { _id: '$category', count: { $sum: 1 } } },
        ]),
        Clothing.find({ user: userId }).sort({ createdAt: -1 }).limit(6),
      ]);

    const categoryCounts = CLOTHING_CATEGORIES.reduce((acc, category) => {
      acc[category] = 0;
      return acc;
    }, {});

    for (const row of categoryAggregation) {
      if (row._id in categoryCounts) {
        categoryCounts[row._id] = row.count;
      }
    }

    const topsCount = categoryCounts.Tops || 0;
    const bottomsCount = categoryCounts.Bottoms || 0;
    const otherCount =
      (categoryCounts.Dresses || 0) +
      (categoryCounts.Outerwear || 0) +
      (categoryCounts.Footwear || 0) +
      (categoryCounts.Accessories || 0);

    res.status(200).json({
      success: true,
      data: {
        totalClothes,
        totalOutfits,
        topsCount,
        bottomsCount,
        otherCount,
        categoryCounts,
        recentClothes,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };

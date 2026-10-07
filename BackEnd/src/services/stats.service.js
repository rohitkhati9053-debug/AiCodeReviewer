const Review = require('../models/Review');

const getUserStats = async (userId) => {
  try {
    const [stats] = await Review.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$language',
          count: { $sum: 1 },
          avgScore: { $avg: '$score' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const totals = await Review.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          averageScore: { $avg: '$score' }
        }
      }
    ]);

    return {
      totalReviews: totals[0]?.totalReviews || 0,
      averageScore: Math.round(totals[0]?.averageScore || 0),
      mostReviewedLanguage: stats?._id || 'None'
    };
  } catch (error) {
    throw new Error(`Stats lookup failed: ${error.message}`);
  }
};

module.exports = { getUserStats };

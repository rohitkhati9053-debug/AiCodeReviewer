const express = require('express');
const reviewController = require('../controllers/review.controller');
const validate = require('../middlewares/validate');
const { reviewLimiter } = require('../middlewares/rateLimiter');
const {
  createReviewSchema,
  reviewIdParamSchema
} = require('../validators/review.schema');

const router = express.Router();

router.post('/', reviewLimiter(), validate(createReviewSchema), reviewController.createReview);
router.post('/stream', reviewLimiter(), validate(createReviewSchema), reviewController.streamReview);
router.post('/:reviewId/share', validate(reviewIdParamSchema), reviewController.shareReview);
router.delete('/:reviewId/share', validate(reviewIdParamSchema), reviewController.revokeShare);

module.exports = router;

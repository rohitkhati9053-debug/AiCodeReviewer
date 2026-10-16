const express = require('express');
const reviewController = require('../controllers/review.controller');
const validate = require('../middlewares/validate');
const { publicShareParamSchema } = require('../validators/review.schema');

const router = express.Router();

router.get('/reviews/:shareId', validate(publicShareParamSchema), reviewController.getPublicReview);

module.exports = router;

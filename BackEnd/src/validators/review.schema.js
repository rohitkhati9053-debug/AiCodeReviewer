const { z } = require('zod');

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

const reviewModes = [
  'general',
  'bug-finder',
  'security',
  'performance',
  'clean-code',
  'docs'
];

const createReviewSchema = z.object({
  body: z.object({
    chatId: objectId.optional(),
    code: z.string().trim().min(1, 'Code is required').max(20000, 'Code must be 20k characters or fewer'),
    language: z.string().trim().min(1).max(40),
    mode: z.enum(reviewModes)
  })
});

const reviewIdParamSchema = z.object({
  params: z.object({
    reviewId: objectId
  })
});

const publicShareParamSchema = z.object({
  params: z.object({
    shareId: z.string().min(24).max(80)
  })
});

module.exports = { createReviewSchema, reviewIdParamSchema, publicShareParamSchema, reviewModes };

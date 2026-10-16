const { nanoid } = require('nanoid');
const Chat = require('../models/Chat');
const Message = require('../models/Message');
const Review = require('../models/Review');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const env = require('../config/env');
const { buildReviewCacheKey, getJson, setJson } = require('../services/cache.service');
const { generateReview } = require('../services/ai.service');

const buildTitle = (language, code) => {
  const firstLine = code.split('\n').find((line) => line.trim())?.trim() || 'Code review';
  return `${language}: ${firstLine}`.slice(0, 100);
};

const ensureChat = async (userId, chatId, language, code) => {
  try {
    if (chatId) {
      const chat = await Chat.findOne({ _id: chatId, user: userId });
      if (!chat) {
        throw new AppError('Chat not found', 404, 'CHAT_NOT_FOUND');
      }
      return chat;
    }

    return await Chat.create({ user: userId, title: buildTitle(language, code) });
  } catch (error) {
    throw error;
  }
};

const saveReview = async ({ userId, chat, code, language, mode, review }) => {
  try {
    const userMessage = await Message.create({
      user: userId,
      chat: chat._id,
      role: 'user',
      content: { code, language, mode }
    });

    const assistantMessage = await Message.create({
      user: userId,
      chat: chat._id,
      role: 'assistant',
      content: review
    });

    const savedReview = await Review.create({
      user: userId,
      chat: chat._id,
      message: assistantMessage._id,
      language,
      mode,
      originalCode: code,
      improvedCode: review.improvedCode,
      summary: review.summary,
      score: review.score,
      issues: review.issues
    });

    chat.updatedAt = new Date();
    if (chat.title === 'New review chat') {
      chat.title = buildTitle(language, code);
    }
    await chat.save();

    return { userMessage, assistantMessage, review: savedReview };
  } catch (error) {
    throw error;
  }
};

const createReview = asyncHandler(async (req, res) => {
  try {
    const { chatId, code, language, mode } = req.body;
    const chat = await ensureChat(req.user._id, chatId, language, code);
    const cacheKey = buildReviewCacheKey({ code, mode, language, model: env.GEMINI_MODEL });
    const cached = await getJson(cacheKey);
    const review = cached || (await generateReview({ code, language, mode }));

    if (!cached) {
      await setJson(cacheKey, review, 86400);
    }

    const saved = await saveReview({ userId: req.user._id, chat, code, language, mode, review });
    res.set('X-Cache', cached ? 'HIT' : 'MISS');
    res.status(201).json({ success: true, data: { chat, review: saved.review, result: review } });
  } catch (error) {
    throw error;
  }
});

const streamReview = asyncHandler(async (req, res) => {
  try {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      Connection: 'keep-alive',
      'Cache-Control': 'no-cache'
    });
    res.write(`event: status\ndata: ${JSON.stringify({ message: 'Review started' })}\n\n`);

    const { chatId, code, language, mode } = req.body;
    const chat = await ensureChat(req.user._id, chatId, language, code);
    const cacheKey = buildReviewCacheKey({ code, mode, language, model: env.GEMINI_MODEL });
    const cached = await getJson(cacheKey);
    const review = cached || (await generateReview({ code, language, mode }));

    if (!cached) {
      await setJson(cacheKey, review, 86400);
    }

    const saved = await saveReview({ userId: req.user._id, chat, code, language, mode, review });
    res.write(`event: complete\ndata: ${JSON.stringify({ cache: cached ? 'HIT' : 'MISS', chat, review: saved.review, result: review })}\n\n`);
    res.end();
  } catch (error) {
    res.write(`event: error\ndata: ${JSON.stringify({ message: error.message || 'Review failed' })}\n\n`);
    res.end();
  }
});

const shareReview = asyncHandler(async (req, res) => {
  try {
    const review = await Review.findOne({ _id: req.params.reviewId, user: req.user._id });

    if (!review) {
      throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
    }

    review.shareId = review.shareId || nanoid(32);
    review.shareRevokedAt = undefined;
    await review.save();

    res.json({ success: true, data: { shareId: review.shareId } });
  } catch (error) {
    throw error;
  }
});

const revokeShare = asyncHandler(async (req, res) => {
  try {
    const review = await Review.findOneAndUpdate(
      { _id: req.params.reviewId, user: req.user._id },
      { shareRevokedAt: new Date(), $unset: { shareId: 1 } },
      { new: true }
    );

    if (!review) {
      throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
    }

    res.json({ success: true, data: null });
  } catch (error) {
    throw error;
  }
});

const getPublicReview = asyncHandler(async (req, res) => {
  try {
    const review = await Review.findOne({ shareId: req.params.shareId, shareRevokedAt: { $exists: false } }).lean();

    if (!review) {
      throw new AppError('Shared review not found', 404, 'SHARE_NOT_FOUND');
    }

    res.json({ success: true, data: { review } });
  } catch (error) {
    throw error;
  }
});

module.exports = { createReview, streamReview, shareReview, revokeShare, getPublicReview };

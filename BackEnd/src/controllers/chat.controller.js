const Chat = require('../models/Chat');
const Message = require('../models/Message');
const Review = require('../models/Review');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getUserStats } = require('../services/stats.service');

const listChats = asyncHandler(async (req, res) => {
  try {
    const { search, page, limit } = req.query;
    const filter = { user: req.user._id };

    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }

    const skip = (page - 1) * limit;
    const [items, total, stats] = await Promise.all([
      Chat.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
      Chat.countDocuments(filter),
      getUserStats(req.user._id)
    ]);

    res.json({
      success: true,
      data: { chats: items, pagination: { page, limit, total, hasMore: skip + items.length < total }, stats }
    });
  } catch (error) {
    throw error;
  }
});

const createChat = asyncHandler(async (req, res) => {
  try {
    const chat = await Chat.create({
      user: req.user._id,
      title: req.body.title || 'New review chat'
    });

    res.status(201).json({ success: true, data: { chat } });
  } catch (error) {
    throw error;
  }
});

const getChat = asyncHandler(async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.chatId, user: req.user._id }).lean();

    if (!chat) {
      throw new AppError('Chat not found', 404, 'CHAT_NOT_FOUND');
    }

    res.json({ success: true, data: { chat } });
  } catch (error) {
    throw error;
  }
});

const renameChat = asyncHandler(async (req, res) => {
  try {
    const chat = await Chat.findOneAndUpdate(
      { _id: req.params.chatId, user: req.user._id },
      { title: req.body.title },
      { new: true }
    );

    if (!chat) {
      throw new AppError('Chat not found', 404, 'CHAT_NOT_FOUND');
    }

    res.json({ success: true, data: { chat } });
  } catch (error) {
    throw error;
  }
});

const deleteChat = asyncHandler(async (req, res) => {
  try {
    const chat = await Chat.findOneAndDelete({ _id: req.params.chatId, user: req.user._id });

    if (!chat) {
      throw new AppError('Chat not found', 404, 'CHAT_NOT_FOUND');
    }

    await Promise.all([
      Message.deleteMany({ chat: chat._id, user: req.user._id }),
      Review.deleteMany({ chat: chat._id, user: req.user._id })
    ]);

    res.json({ success: true, data: null });
  } catch (error) {
    throw error;
  }
});

const listMessages = asyncHandler(async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.chatId, user: req.user._id });

    if (!chat) {
      throw new AppError('Chat not found', 404, 'CHAT_NOT_FOUND');
    }

    const { page, limit } = req.query;
    const skip = (page - 1) * limit;
    const [messages, total] = await Promise.all([
      Message.find({ chat: chat._id, user: req.user._id }).sort({ createdAt: 1 }).skip(skip).limit(limit).lean(),
      Message.countDocuments({ chat: chat._id, user: req.user._id })
    ]);

    res.json({
      success: true,
      data: { messages, pagination: { page, limit, total, hasMore: skip + messages.length < total } }
    });
  } catch (error) {
    throw error;
  }
});

module.exports = { listChats, createChat, getChat, renameChat, deleteChat, listMessages };

const mongoose = require('mongoose');
const asyncHandler = require('../utils/asyncHandler');
const { isRedisReady } = require('../config/redis');

const health = asyncHandler(async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        uptime: process.uptime(),
        db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        redis: isRedisReady() ? 'connected' : 'degraded',
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    throw error;
  }
});

module.exports = { health };

const mongoose = require('mongoose');
const env = require('./env');
const logger = require('../utils/logger');

const connectDb = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);
    logger.info('MongoDB connected');
  } catch (error) {
    logger.error({ err: error }, 'MongoDB connection failed');
    throw error;
  }
};

const closeDb = async () => {
  try {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed');
  } catch (error) {
    logger.error({ err: error }, 'MongoDB close failed');
  }
};

module.exports = { connectDb, closeDb };

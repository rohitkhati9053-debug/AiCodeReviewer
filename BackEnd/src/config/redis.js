const Redis = require('ioredis');
const env = require('./env');
const logger = require('../utils/logger');

let redis = null;
let redisReady = false;

const connectRedis = async () => {
  try {
    if (!env.REDIS_URL) {
      logger.warn('REDIS_URL missing; cache and Redis rate limits disabled');
      return null;
    }

    redis = new Redis(env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false
    });

    redis.on('ready', () => {
      redisReady = true;
      logger.info('Redis connected');
    });

    redis.on('error', (error) => {
      redisReady = false;
      logger.warn({ err: error }, 'Redis unavailable; continuing without Redis features');
    });

    await redis.connect();
    return redis;
  } catch (error) {
    redisReady = false;
    logger.warn({ err: error }, 'Redis connection failed; continuing without Redis');
    return null;
  }
};

const getRedis = () => redis;
const isRedisReady = () => Boolean(redis && redisReady);

const closeRedis = async () => {
  try {
    if (redis) {
      await redis.quit();
      redisReady = false;
      logger.info('Redis connection closed');
    }
  } catch (error) {
    logger.warn({ err: error }, 'Redis close failed');
  }
};

module.exports = { connectRedis, getRedis, isRedisReady, closeRedis };

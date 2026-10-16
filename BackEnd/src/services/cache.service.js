const { getRedis, isRedisReady } = require('../config/redis');
const { stableHash } = require('../utils/hash');
const logger = require('../utils/logger');

const buildReviewCacheKey = ({ code, mode, language, model }) =>
  `review:${stableHash(JSON.stringify({ code, mode, language, model }))}`;

const getJson = async (key) => {
  try {
    if (!isRedisReady()) {
      return null;
    }
    const value = await getRedis().get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    logger.warn({ err: error, key }, 'Cache read failed');
    return null;
  }
};

const setJson = async (key, value, ttlSeconds = 86400) => {
  try {
    if (!isRedisReady()) {
      return false;
    }
    await getRedis().set(key, JSON.stringify(value), 'EX', ttlSeconds);
    return true;
  } catch (error) {
    logger.warn({ err: error, key }, 'Cache write failed');
    return false;
  }
};

module.exports = { buildReviewCacheKey, getJson, setJson };

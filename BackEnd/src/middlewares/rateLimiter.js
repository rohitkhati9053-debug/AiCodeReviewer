const rateLimit = require('express-rate-limit');
const { RedisStore } = require('rate-limit-redis');
const { getRedis, isRedisReady } = require('../config/redis');

const handler = (req, res) => {
  const retryAfter = Math.ceil((req.rateLimit?.resetTime?.getTime() - Date.now()) / 1000) || 60;
  res.set('Retry-After', String(retryAfter));
  res.status(429).json({
    success: false,
    message: 'Too many requests. Please try again later.',
    code: 'RATE_LIMITED'
  });
};

const makeStore = (prefix) => {
  if (!isRedisReady()) {
    return undefined;
  }
  return new RedisStore({
    sendCommand: (...args) => getRedis().call(...args),
    prefix
  });
};

const testAwareLimit = (limit) => (req) => {
  if (process.env.NODE_ENV === 'test' && !req.headers['x-test-rate-limit']) {
    return 10000;
  }
  return limit;
};

const createLimiter = ({ windowMs, limit, keyGenerator, prefix }) =>
  rateLimit({
    windowMs,
    limit: testAwareLimit(limit),
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator,
    handler,
    skipFailedRequests: false,
    store: makeStore(prefix)
  });

const globalLimiter = () =>
  createLimiter({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    prefix: 'rl:global:'
  });

const authLimiter = () =>
  createLimiter({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    prefix: 'rl:auth:'
  });

const reviewLimiter = () =>
  createLimiter({
    windowMs: 60 * 60 * 1000,
    limit: 20,
    keyGenerator: (req) => req.user?._id?.toString() || req.ip,
    prefix: 'rl:review:'
  });

module.exports = { globalLimiter, authLimiter, reviewLimiter };

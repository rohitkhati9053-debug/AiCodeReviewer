const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyAccessToken } = require('../services/token.service');

const authenticate = asyncHandler(async (req, res, next) => {
  try {
    const headerToken = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null;
    const token = req.cookies.accessToken || headerToken;

    if (!token) {
      throw new AppError('Authentication required', 401, 'AUTH_REQUIRED');
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);

    if (!user) {
      throw new AppError('Session user no longer exists', 401, 'AUTH_INVALID');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.isOperational) {
      throw error;
    }
    throw new AppError('Invalid or expired session', 401, 'AUTH_INVALID');
  }
});

module.exports = authenticate;

const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const {
  stableHash,
  signRefreshToken,
  verifyRefreshToken,
  setAuthCookies,
  clearAuthCookies
} = require('../services/token.service');

const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email
});

const issueSession = async (res, user) => {
  try {
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = stableHash(refreshToken);
    await user.save();
    setAuthCookies(res, user, refreshToken);
  } catch (error) {
    throw new AppError(`Could not create session: ${error.message}`, 500, 'SESSION_CREATE_FAILED');
  }
};

const signup = asyncHandler(async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });

    if (existing) {
      throw new AppError('Email is already registered', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({ name, email, passwordHash });
    await issueSession(res, user);

    res.status(201).json({ success: true, data: { user: publicUser(user) } });
  } catch (error) {
    throw error;
  }
});

const login = asyncHandler(async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+passwordHash +refreshTokenHash');

    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    await issueSession(res, user);
    res.json({ success: true, data: { user: publicUser(user) } });
  } catch (error) {
    throw error;
  }
});

const refresh = asyncHandler(async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (!token) {
      throw new AppError('Refresh token is required', 401, 'REFRESH_REQUIRED');
    }

    const payload = verifyRefreshToken(token);
    const user = await User.findById(payload.sub).select('+refreshTokenHash');

    if (!user || user.refreshTokenHash !== stableHash(token)) {
      throw new AppError('Refresh token is invalid', 401, 'REFRESH_INVALID');
    }

    await issueSession(res, user);
    res.json({ success: true, data: { user: publicUser(user) } });
  } catch (error) {
    if (error.isOperational) {
      throw error;
    }
    throw new AppError('Refresh token is invalid or expired', 401, 'REFRESH_INVALID');
  }
});

const logout = asyncHandler(async (req, res) => {
  try {
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { $unset: { refreshTokenHash: 1 } });
    }
    clearAuthCookies(res);
    res.json({ success: true, data: null });
  } catch (error) {
    throw error;
  }
});

const me = asyncHandler(async (req, res) => {
  try {
    res.json({ success: true, data: { user: publicUser(req.user) } });
  } catch (error) {
    throw error;
  }
});

module.exports = { signup, login, refresh, logout, me, publicUser };

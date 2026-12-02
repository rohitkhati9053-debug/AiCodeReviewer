const jwt = require('jsonwebtoken');
const { stableHash } = require('../utils/hash');
const env = require('../config/env');

<<<<<<< HEAD
const accessCookieOptions = () => ({
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
=======
const authCookieOptions = (path) => ({
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
  ...(path ? { path } : {})
});

const accessCookieOptions = () => ({
  ...authCookieOptions(),
>>>>>>> secondcommit
  maxAge: 15 * 60 * 1000
});

const refreshCookieOptions = () => ({
<<<<<<< HEAD
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/api/v1/auth'
=======
  ...authCookieOptions('/api/v1/auth'),
  maxAge: 7 * 24 * 60 * 60 * 1000,
>>>>>>> secondcommit
});

const signAccessToken = (user) =>
  jwt.sign({ sub: user._id.toString(), email: user.email }, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });

const signRefreshToken = (user) =>
  jwt.sign({ sub: user._id.toString(), tokenVersion: Date.now() }, env.JWT_REFRESH_SECRET, {
    expiresIn: '7d'
  });

const verifyAccessToken = (token) => jwt.verify(token, env.JWT_ACCESS_SECRET);
const verifyRefreshToken = (token) => jwt.verify(token, env.JWT_REFRESH_SECRET);

const setAuthCookies = (res, user, refreshToken) => {
  try {
    const accessToken = signAccessToken(user);
    res.cookie('accessToken', accessToken, accessCookieOptions());
    res.cookie('refreshToken', refreshToken, refreshCookieOptions());
    return accessToken;
  } catch (error) {
    throw new Error(`Token cookie creation failed: ${error.message}`);
  }
};

const clearAuthCookies = (res) => {
<<<<<<< HEAD
  res.clearCookie('accessToken', accessCookieOptions());
  res.clearCookie('refreshToken', refreshCookieOptions());
=======
  res.clearCookie('accessToken', authCookieOptions());
  res.clearCookie('refreshToken', authCookieOptions('/api/v1/auth'));
>>>>>>> secondcommit
};

module.exports = {
  stableHash,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  setAuthCookies,
  clearAuthCookies
};

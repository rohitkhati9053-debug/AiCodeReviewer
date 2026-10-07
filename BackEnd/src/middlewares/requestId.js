const crypto = require('crypto');

const requestId = (req, res, next) => {
  try {
    req.id = req.headers['x-request-id'] || crypto.randomUUID();
    res.setHeader('X-Request-Id', req.id);
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = requestId;

const logger = require('../utils/logger');

const errorHandler = (error, req, res, _next) => {
  const statusCode = error.statusCode || 500;
  const code = error.code || 'INTERNAL_ERROR';
  const message = error.isOperational ? error.message : 'Something went wrong';

  logger.error(
    {
      err: error,
      requestId: req.id,
      method: req.method,
      path: req.originalUrl
    },
    'Request failed'
  );

  res.status(statusCode).json({
    success: false,
    message,
    code
  });
};

module.exports = errorHandler;

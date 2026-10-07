const AppError = require('../utils/AppError');

const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params
    });

    req.body = parsed.body || req.body;
    req.query = parsed.query || req.query;
    req.params = parsed.params || req.params;
    next();
  } catch (error) {
    const message = error.issues?.map((issue) => issue.message).join(', ') || 'Invalid request';
    next(new AppError(message, 400, 'VALIDATION_ERROR'));
  }
};

module.exports = validate;

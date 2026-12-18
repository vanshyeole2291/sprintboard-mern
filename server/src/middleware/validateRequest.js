const { validationResult } = require('express-validator');

function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed.',
      errors: result.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  return next();
}

module.exports = validateRequest;

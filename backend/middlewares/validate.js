const { validationResult } = require('express-validator');
const { errorResponse } = require('../utils/response');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return errorResponse(res, 400, 'Validation failed', extractedErrors);
  }

  next();
};

module.exports = validate;

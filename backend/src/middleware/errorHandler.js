const multer = require('multer');
const mongoose = require('mongoose');
const { maxImageSizeBytes } = require('../config');

const MAX_IMAGE_MB = maxImageSizeBytes / (1024 * 1024);

const MULTER_MESSAGES = {
  LIMIT_FILE_SIZE: `Image is too large. Maximum allowed size is ${MAX_IMAGE_MB} MB.`,
  LIMIT_FILE_COUNT: "Only one image file is allowed, sent in the form-data field 'image'.",
  LIMIT_UNEXPECTED_FILE: "Only one image file is allowed, sent in the form-data field 'image'.",
  LIMIT_FIELD_COUNT: 'Too many form fields. Send only email and image.',
};

/** 404 for any route that is not defined. */
function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

/** Central error handler - turns every thrown error into a clean JSON response. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  // Upload problems (file too large, wrong field name, more than one file, ...)
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: 'Validation failed.', details: [MULTER_MESSAGES[err.code] || err.message] });
  }

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Validation failed.', details: ['Request body contains invalid JSON.'] });
  }

  // Unique index violation (two requests creating the same email at once)
  if (err.code === 11000) {
    return res.status(409).json({ error: 'A user with this email already exists.' });
  }

  // Schema rules that the request validators did not catch (safety net)
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: 'Validation failed.', details: Object.values(err.errors).map((e) => e.message) });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: 'Validation failed.', details: [`Invalid value for ${err.path}.`] });
  }

  // Other client errors raised by Express / body parsers (413, 415, ...)
  const status = err.status || err.statusCode;
  if (status >= 400 && status < 500) {
    return res.status(status).json({ error: err.expose ? err.message : 'Bad request.' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error.' });
}

module.exports = { notFound, errorHandler };

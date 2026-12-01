/** Helpers shared by the request validators. */

const isBlank = (value) => value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

/** Sends the API's standard validation error: 400 { error: 'Validation failed.', details: [...] }. */
function sendValidationError(res, details) {
  return res.status(400).json({ error: 'Validation failed.', details });
}

module.exports = { isBlank, sendValidationError };

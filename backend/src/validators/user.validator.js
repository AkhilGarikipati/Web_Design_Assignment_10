const validator = require('validator');
const { getValidImageExtension } = require('../utils/imageFiles');
const { USER_TYPES } = require('../models/User');
const { isBlank, sendValidationError } = require('./common');

// ---------------------------------------------------------------------------
// Validation rules
// ---------------------------------------------------------------------------

// Letters only; words may be separated by single spaces (e.g. "John Doe").
const FULL_NAME_REGEX = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
const FULL_NAME_MAX_LENGTH = 50;

const PASSWORD_MIN_LENGTH = 8;
// bcrypt only uses the first 72 bytes of a password, so longer ones are rejected.
const PASSWORD_MAX_BYTES = 72;

const UPDATABLE_FIELDS = ['fullName', 'password'];

const normalizeEmail = (email) => email.trim().toLowerCase();
const normalizeFullName = (fullName) => fullName.trim();

/** Each rule returns an array of human-readable error messages (empty = valid). */
function validateEmail(email) {
  if (isBlank(email)) return ['Email is required.'];
  if (typeof email !== 'string') return ['Email must be a string.'];
  if (!validator.isEmail(email.trim())) return ['Email must be a valid email address (e.g. john.doe@example.com).'];
  return [];
}

function validateFullName(fullName) {
  if (isBlank(fullName)) return ['Full name is required.'];
  if (typeof fullName !== 'string') return ['Full name must be a string.'];
  const name = fullName.trim();
  if (!FULL_NAME_REGEX.test(name)) {
    return ['Full name must contain only alphabetic characters (A-Z, a-z), with single spaces between words.'];
  }
  if (name.length > FULL_NAME_MAX_LENGTH) return [`Full name must be at most ${FULL_NAME_MAX_LENGTH} characters long.`];
  return [];
}

function validatePassword(password) {
  if (password === undefined || password === null || password === '') return ['Password is required.'];
  if (typeof password !== 'string') return ['Password must be a string.'];

  const errors = [];
  if (password.length < PASSWORD_MIN_LENGTH) {
    errors.push(`Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`);
  }
  if (Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES) {
    errors.push(`Password must be at most ${PASSWORD_MAX_BYTES} bytes long.`);
  }
  if (!/[A-Z]/.test(password)) errors.push('Password must contain at least one uppercase letter.');
  if (!/[a-z]/.test(password)) errors.push('Password must contain at least one lowercase letter.');
  if (!/\d/.test(password)) errors.push('Password must contain at least one digit.');
  if (!/[^A-Za-z0-9\s]/.test(password)) {
    errors.push('Password must contain at least one special character (e.g. ! @ # $ % ^ & *).');
  }
  return errors;
}

/**
 * Assignment 10: the account type is required and must be exactly "admin" or "employee".
 * Anything else (other words, different casing such as "Admin", numbers, booleans, arrays) is rejected.
 */
function validateType(type) {
  if (isBlank(type)) return ['Type is required.'];
  if (typeof type !== 'string' || !USER_TYPES.includes(type)) {
    return [`Type must be either ${USER_TYPES.map((t) => `"${t}"`).join(' or ')}.`];
  }
  return [];
}

// ---------------------------------------------------------------------------
// Express middleware - one per endpoint. On success the cleaned values are
// placed on req.validated for the controller; on failure a 400 is returned.
// ---------------------------------------------------------------------------

function validateCreateUser(req, res, next) {
  const { fullName, email, password, type } = req.body ?? {};
  const details = [
    ...validateFullName(fullName),
    ...validateEmail(email),
    ...validatePassword(password),
    ...validateType(type),
  ];
  if (details.length) return sendValidationError(res, details);

  req.validated = { fullName: normalizeFullName(fullName), email: normalizeEmail(email), password, type };
  return next();
}

function validateUpdateUser(req, res, next) {
  const body = req.body ?? {};
  const { email, fullName, password } = body;
  const details = [...validateEmail(email)];

  const unsupportedFields = Object.keys(body).filter((key) => key !== 'email' && !UPDATABLE_FIELDS.includes(key));
  if (unsupportedFields.length) {
    details.push(
      `Only fullName and password can be updated (email identifies the user and cannot be changed). ` +
        `Unsupported field(s): ${unsupportedFields.join(', ')}.`
    );
  }

  const hasFullName = fullName !== undefined;
  const hasPassword = password !== undefined;
  if (!hasFullName && !hasPassword) details.push('Provide at least one field to update: fullName or password.');
  if (hasFullName) details.push(...validateFullName(fullName));
  if (hasPassword) details.push(...validatePassword(password));

  if (details.length) return sendValidationError(res, details);

  const updates = {};
  if (hasFullName) updates.fullName = normalizeFullName(fullName);
  if (hasPassword) updates.password = password;
  req.validated = { email: normalizeEmail(email), updates };
  return next();
}

/** Delete accepts the email in the JSON body or as a query parameter (?email=...). */
function validateDeleteUser(req, res, next) {
  const email = req.body?.email ?? req.query?.email;
  const details = validateEmail(email);
  if (details.length) return sendValidationError(res, details);

  req.validated = { email: normalizeEmail(email) };
  return next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body ?? {};
  const details = [...validateEmail(email)];
  if (isBlank(password)) details.push('Password is required.');
  else if (typeof password !== 'string') details.push('Password must be a string.');
  if (details.length) return sendValidationError(res, details);

  req.validated = { email: normalizeEmail(email), password };
  return next();
}

/** Runs after multer has parsed the multipart form (req.body.email + req.file). */
function validateImageUpload(req, res, next) {
  const email = req.body?.email;
  const details = [...validateEmail(email)];
  if (!req.file) details.push("Image file is required (send it in the form-data field 'image').");
  if (details.length) return sendValidationError(res, details);

  const extension = getValidImageExtension(req.file);
  if (!extension) {
    return res.status(400).json({ error: 'Invalid file format. Only JPEG, PNG, and GIF are allowed.' });
  }

  req.validated = { email: normalizeEmail(email), extension };
  return next();
}

module.exports = {
  validateCreateUser,
  validateUpdateUser,
  validateDeleteUser,
  validateLogin,
  validateImageUpload,
};

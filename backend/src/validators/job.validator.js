const mongoose = require('mongoose');
const { JOB_LIMITS } = require('../models/Job');
const { isBlank, sendValidationError } = require('./common');

// ---------------------------------------------------------------------------
// Validation rules for job postings (Assignment 10)
// ---------------------------------------------------------------------------

const LIST_DEFAULT_LIMIT = 6;
const LIST_MAX_LIMIT = 50;
const SEARCH_MAX_LENGTH = 100;

const formatNumber = (value) => value.toLocaleString('en-US');

/** Trims and collapses repeated whitespace ("  Acme   Corp " -> "Acme Corp"). */
const normalizeLine = (value) => value.trim().replace(/\s+/g, ' ');

/** Required single-line text field with a length range. */
function validateTextField(value, label, { min, max }, normalize = normalizeLine) {
  if (isBlank(value)) return [`${label} is required.`];
  if (typeof value !== 'string') return [`${label} must be a string.`];
  const text = normalize(value);
  if (text.length < min || text.length > max) {
    return [`${label} must be between ${min} and ${formatNumber(max)} characters long.`];
  }
  return [];
}

/**
 * Salary: annual salary in US dollars as a whole number, e.g. 85000.
 * A JSON number or a numeric string ("85000" or "85,000") is accepted.
 * Returns { errors, value } where value is the parsed number when valid.
 */
function parseSalary(salary) {
  const { min, max } = JOB_LIMITS.salary;
  const rangeMessage = `Salary must be between ${formatNumber(min)} and ${formatNumber(max)} US dollars per year.`;

  if (isBlank(salary)) return { errors: ['Salary is required.'] };

  let amount;
  if (typeof salary === 'number') {
    amount = salary;
  } else if (typeof salary === 'string' && /^(\d+|\d{1,3}(,\d{3})+)$/.test(salary.trim())) {
    amount = Number(salary.trim().replace(/,/g, ''));
  } else {
    return { errors: ['Salary must be a whole number of US dollars (e.g. 85000).'] };
  }

  if (!Number.isSafeInteger(amount)) return { errors: ['Salary must be a whole number of US dollars (e.g. 85000).'] };
  if (amount < min || amount > max) return { errors: [rangeMessage] };
  return { errors: [], value: amount };
}

/** Optional positive-integer query parameter (?page=2). */
function parsePositiveIntParam(raw, name, { defaultValue, max }) {
  if (raw === undefined || raw === '') return { errors: [], value: defaultValue };
  if (typeof raw !== 'string' || !/^\d+$/.test(raw)) return { errors: [`${name} must be a positive whole number.`] };
  const value = Number(raw);
  if (value < 1) return { errors: [`${name} must be a positive whole number.`] };
  if (max !== undefined && value > max) return { errors: [`${name} must be at most ${max}.`] };
  return { errors: [], value };
}

// ---------------------------------------------------------------------------
// Express middleware. On success the cleaned values are placed on req.validated.
// ---------------------------------------------------------------------------

/** POST /create/job - body: { companyName, title, description, salary } */
function validateCreateJob(req, res, next) {
  const { companyName, title, description, salary } = req.body ?? {};
  const salaryResult = parseSalary(salary);

  const details = [
    ...validateTextField(companyName, 'Company name', JOB_LIMITS.companyName),
    ...validateTextField(title, 'Job title', JOB_LIMITS.title),
    // Descriptions may contain line breaks, so only the ends are trimmed.
    ...validateTextField(description, 'Description', JOB_LIMITS.description, (value) => value.trim()),
    ...salaryResult.errors,
  ];
  if (details.length) return sendValidationError(res, details);

  req.validated = {
    companyName: normalizeLine(companyName),
    title: normalizeLine(title),
    description: description.trim(),
    salary: salaryResult.value,
  };
  return next();
}

/** GET /jobs - optional query: ?page=1&limit=6&search=react */
function validateListJobs(req, res, next) {
  const { page: rawPage, limit: rawLimit, search: rawSearch } = req.query ?? {};

  const page = parsePositiveIntParam(rawPage, 'page', { defaultValue: 1 });
  const limit = parsePositiveIntParam(rawLimit, 'limit', { defaultValue: LIST_DEFAULT_LIMIT, max: LIST_MAX_LIMIT });
  const details = [...page.errors, ...limit.errors];

  let search = '';
  if (rawSearch !== undefined) {
    if (typeof rawSearch !== 'string') details.push('search must be a single text value.');
    else if (rawSearch.trim().length > SEARCH_MAX_LENGTH) details.push(`search must be at most ${SEARCH_MAX_LENGTH} characters.`);
    else search = normalizeLine(rawSearch);
  }

  if (details.length) return sendValidationError(res, details);

  req.validated = { page: page.value, limit: limit.value, search };
  return next();
}

/** DELETE /jobs/:id */
function validateJobId(req, res, next) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id) || String(new mongoose.Types.ObjectId(id)) !== id) {
    return sendValidationError(res, ['Job id must be a valid id.']);
  }
  req.validated = { id };
  return next();
}

module.exports = { validateCreateJob, validateListJobs, validateJobId };

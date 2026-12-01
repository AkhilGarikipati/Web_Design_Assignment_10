const Job = require('../models/Job');

const { toPublicJob } = Job;

// Inputs are validated and normalized by ../validators/job.validator.js (req.validated).
// Access control (admin / employee) is enforced in the routes with requireRole().

/** Escapes text so it can be used literally inside a regular expression. */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** POST /create/job (admin only) - creates a job posting. */
async function createJob(req, res) {
  const { companyName, title, description, salary } = req.validated;

  const job = await Job.create({ companyName, title, description, salary, postedBy: req.currentUser._id });
  return res.status(201).json({ message: 'Job created successfully.', job: toPublicJob(job) });
}

/**
 * GET /jobs (employee only) - job postings, newest first, with pagination.
 * Query: page (default 1), limit (default 6, max 50), search (matches company, title or description).
 */
async function getJobs(req, res) {
  const { page, limit, search } = req.validated;

  const filter = {};
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ companyName: pattern }, { title: pattern }, { description: pattern }];
  }

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Job.countDocuments(filter),
  ]);

  return res.status(200).json({
    jobs: jobs.map(toPublicJob),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

/** DELETE /jobs/:id (admin only) - removes a job posting. */
async function deleteJob(req, res) {
  const job = await Job.findByIdAndDelete(req.validated.id);
  if (!job) return res.status(404).json({ error: 'Job not found.' });
  return res.status(200).json({ message: 'Job deleted successfully.' });
}

module.exports = { createJob, getJobs, deleteJob };

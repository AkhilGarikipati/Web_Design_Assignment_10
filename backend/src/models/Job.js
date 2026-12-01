const mongoose = require('mongoose');

/** Limits for the job fields - shared with validators/job.validator.js. */
const JOB_LIMITS = Object.freeze({
  companyName: { min: 2, max: 100 },
  title: { min: 2, max: 100 },
  description: { min: 20, max: 2000 },
  salary: { min: 1000, max: 10000000 }, // annual salary in US dollars
});

/** A job posting. Created by admins (POST /create/job), listed for employees (GET /jobs). */
const jobSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true, maxlength: JOB_LIMITS.companyName.max },
    title: { type: String, required: true, trim: true, maxlength: JOB_LIMITS.title.max },
    description: { type: String, required: true, trim: true, maxlength: JOB_LIMITS.description.max },
    // Annual salary in US dollars (whole number).
    salary: { type: Number, required: true, min: JOB_LIMITS.salary.min, max: JOB_LIMITS.salary.max },
    // The admin who created the posting.
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

// GET /jobs lists the newest postings first.
jobSchema.index({ createdAt: -1, _id: -1 });

/** Public shape of a job in API responses (works for documents and .lean() objects). */
function toPublicJob(job) {
  return {
    id: job._id.toString(),
    companyName: job.companyName,
    title: job.title,
    description: job.description,
    salary: job.salary,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}

module.exports = mongoose.model('Job', jobSchema);
module.exports.toPublicJob = toPublicJob;
module.exports.JOB_LIMITS = JOB_LIMITS;

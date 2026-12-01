const express = require('express');
const { createJob, getJobs, deleteJob } = require('../controllers/job.controller');
const { validateCreateJob, validateListJobs, validateJobId } = require('../validators/job.validator');
const { requireRole } = require('../middleware/requireAuth');

const router = express.Router();

// Assignment 10 - job postings
router.post('/create/job', requireRole('admin'), validateCreateJob, createJob); // Add Job page (admins)
router.get('/jobs', requireRole('employee'), validateListJobs, getJobs); // Jobs page (employees)
router.delete('/jobs/:id', requireRole('admin'), validateJobId, deleteJob); // clean-up (admins)

module.exports = router;

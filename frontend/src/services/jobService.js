import apiClient from './apiClient';

/**
 * GET /jobs (employee session) - one page of job postings, newest first.
 *
 * @param {{ page: number, limit: number, search?: string }} params
 * @param {AbortSignal} [signal] cancels the request when the page is left
 * @returns {Promise<{ jobs: Array<object>, pagination: { page, limit, total, totalPages } }>}
 */
export async function getJobs({ page, limit, search }, signal) {
  const params = { page, limit };
  if (search) params.search = search;
  const { data } = await apiClient.get('/jobs', { params, signal });
  return data;
}

/**
 * POST /create/job (admin session) - creates a job posting.
 *
 * @param {{ companyName: string, title: string, description: string, salary: number }} job
 * @returns {Promise<object>} the created job
 */
export async function createJob(job) {
  const { data } = await apiClient.post('/create/job', job);
  return data.job;
}

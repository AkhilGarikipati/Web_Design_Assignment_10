import apiClient from './apiClient';

/**
 * GET /users (admin session) - every user's details except the password.
 *
 * @param {AbortSignal} [signal] cancels the request when the page is left
 * @returns {Promise<Array<{ id, fullName, email, type, imagePath, createdAt, updatedAt }>>}
 */
export async function getUsers(signal) {
  const { data } = await apiClient.get('/users', { signal });
  return data.users;
}

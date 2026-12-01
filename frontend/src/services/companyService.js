import apiClient, { toApiUrl } from './apiClient';

/**
 * GET /user/images - the company images stored by the backend (uploaded with the
 * Assignment 8 POST /user/uploadImage endpoint), each with the owner's name.
 * Requires an employee session.
 *
 * @param {AbortSignal} [signal] cancels the request when the page is left
 * @returns {Promise<Array<{ id: string, name: string, imageUrl: string }>>}
 */
export async function getCompanies(signal) {
  const { data } = await apiClient.get('/user/images', { signal });
  return data.images.map(({ name, imagePath }) => ({
    id: imagePath,
    name,
    imageUrl: toApiUrl(imagePath),
  }));
}

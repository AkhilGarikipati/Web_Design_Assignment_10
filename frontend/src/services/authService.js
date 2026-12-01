import apiClient from './apiClient';

/**
 * Authentication calls to the Node.js API. The session itself lives on the server;
 * the browser only holds the httpOnly session cookie (sent automatically by Axios).
 * The logged-in user is kept in the Redux store (store/slices/authSlice.js).
 *
 * Users look like { fullName, email, type } where type is "admin" or "employee".
 */

/** POST /user/login - checks the email/password stored in MongoDB and starts a session. */
export async function login(email, password) {
  const { data } = await apiClient.post('/user/login', { email, password });
  return data.user; // { fullName, email, type }
}

/** POST /user/logout - destroys the session on the server and clears the cookie. */
export async function logout() {
  await apiClient.post('/user/logout');
}

/** GET /user/session - returns the logged-in user if the session cookie is still valid, otherwise null. */
export async function getCurrentSession() {
  const { data } = await apiClient.get('/user/session');
  return data.authenticated ? data.user : null; // { fullName, email, type } | null
}

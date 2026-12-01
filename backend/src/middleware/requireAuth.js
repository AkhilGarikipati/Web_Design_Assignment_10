const User = require('../models/User');
const { destroySession, clearSessionCookie } = require('../utils/session');

const NOT_AUTHENTICATED = { error: 'Not authenticated. Please log in.' };

/**
 * Protects a route: only requests that carry a valid session cookie (i.e. the
 * user has logged in and not logged out / timed out) are allowed through.
 */
function requireAuth(req, res, next) {
  if (!req.session?.user) return res.status(401).json(NOT_AUTHENTICATED);
  return next();
}

/**
 * Assignment 10 - role-based access control.
 * Allows the request only when the logged-in user's type is one of `allowedTypes`.
 *   - no session                       -> 401 Not authenticated
 *   - account deleted since login      -> 401 (and the session is ended)
 *   - wrong account type               -> 403 Access denied
 *
 * The type is read from MongoDB (not only from the session), so a deleted account
 * loses access immediately. The current user is available to handlers as req.currentUser.
 *
 * Usage: router.get('/users', requireRole('admin'), handler)
 */
function requireRole(...allowedTypes) {
  const label = allowedTypes.join(' or ');

  return async function checkRole(req, res, next) {
    const sessionUser = req.session?.user;
    if (!sessionUser) return res.status(401).json(NOT_AUTHENTICATED);

    const user = await User.findById(sessionUser.id, { fullName: 1, email: 1, type: 1 }).lean();
    if (!user) {
      await destroySession(req);
      clearSessionCookie(res);
      return res.status(401).json(NOT_AUTHENTICATED);
    }

    if (!allowedTypes.includes(user.type)) {
      return res.status(403).json({ error: `Access denied. This action is only available to ${label} accounts.` });
    }

    req.currentUser = user;
    return next();
  };
}

module.exports = requireAuth;
module.exports.requireAuth = requireAuth;
module.exports.requireRole = requireRole;

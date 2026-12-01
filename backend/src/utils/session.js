const { session: sessionConfig } = require('../config');
const { sessionCookieOptions } = require('../config/session');

// express-session's regenerate/destroy use callbacks; these wrappers let the
// controllers use async/await (errors reach the central error handler).

/** Replaces the session with a brand-new one (new id). Used on login to prevent session fixation. */
function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()));
  });
}

/** Deletes the session from the store. */
function destroySession(req) {
  return new Promise((resolve, reject) => {
    if (!req.session) return resolve();
    return req.session.destroy((err) => (err ? reject(err) : resolve()));
  });
}

/** Tells the browser to delete the session cookie. */
function clearSessionCookie(res) {
  res.clearCookie(sessionConfig.cookieName, sessionCookieOptions);
}

module.exports = { regenerateSession, destroySession, clearSessionCookie };

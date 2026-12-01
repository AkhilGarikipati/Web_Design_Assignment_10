const session = require('express-session');
const mongoose = require('mongoose');
const { MongoStore } = require('connect-mongo');
const { isProduction, session: sessionConfig } = require('./index');

/**
 * Options for the session cookie. Exported so logout can clear the cookie with
 * exactly the same attributes it was created with.
 */
const sessionCookieOptions = {
  httpOnly: true, // not readable from JavaScript (protects against XSS token theft)
  sameSite: 'lax', // not sent on cross-site sub-requests (CSRF protection)
  secure: isProduction, // HTTPS only in production
  path: '/',
};

/**
 * Resolves with Mongoose's MongoClient once the database connection is open, so the
 * session store shares Mongoose's connection pool. (The app is created before
 * server.js connects to MongoDB, so we must wait for the "open" event.)
 */
function getMongooseClient() {
  const { connection } = mongoose;
  if (connection.readyState === 1) return Promise.resolve(connection.getClient());
  return new Promise((resolve) => {
    connection.once('open', () => resolve(connection.getClient()));
  });
}

/**
 * Server-side sessions (express-session) stored in MongoDB (connect-mongo).
 *
 * - Nothing is stored and no cookie is sent until a user logs in (saveUninitialized: false).
 * - The browser only receives a random, signed session id in the "jobportal.sid" cookie;
 *   the user data lives in the "sessions" collection.
 * - rolling: true renews the expiry on every request, so the session ends after
 *   SESSION_MAX_AGE_MINUTES of inactivity. MongoDB removes expired sessions automatically (TTL index).
 * - The store reuses Mongoose's connection, so the API keeps a single connection pool.
 */
function createSessionMiddleware() {
  return session({
    name: sessionConfig.cookieName,
    secret: sessionConfig.secret,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    store: MongoStore.create({
      clientPromise: getMongooseClient(),
      collectionName: 'sessions',
      ttl: Math.round(sessionConfig.maxAgeMs / 1000),
    }),
    cookie: { ...sessionCookieOptions, maxAge: sessionConfig.maxAgeMs },
  });
}

module.exports = { createSessionMiddleware, sessionCookieOptions };

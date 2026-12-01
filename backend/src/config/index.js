const path = require('path');

const DEFAULT_SESSION_SECRET = 'dev-only-session-secret-change-me';

/** Splits a comma separated env value ("a, b") into a clean array. */
const toList = (value) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

/**
 * Central place for all runtime configuration.
 * Values come from environment variables (see .env.example) with safe defaults.
 */
module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',

  port: Number(process.env.PORT) || 3000,
  // Same database as Assignment 8, so the users created there can log in to the job portal.
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/assignment8',
  bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 10,

  // Uploaded images are stored on disk in <project root>/images
  imagesDir: path.join(__dirname, '..', '..', 'images'),
  maxImageSizeBytes: 5 * 1024 * 1024, // 5 MB

  // Browser origins (the React app) that may call the API with the session cookie.
  clientOrigins: toList(process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:4173'),

  session: {
    secret: process.env.SESSION_SECRET || DEFAULT_SESSION_SECRET,
    usingDefaultSecret: !process.env.SESSION_SECRET,
    cookieName: 'jobportal.sid',
    // Idle timeout: the session ends after this many minutes without a request.
    maxAgeMs: (Number(process.env.SESSION_MAX_AGE_MINUTES) || 60) * 60 * 1000,
  },
};

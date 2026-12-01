// Load .env before anything reads process.env
require('dotenv').config({ quiet: true });

const fs = require('fs');
const config = require('./src/config');
const connectDB = require('./src/config/db');
const User = require('./src/models/User');
const Job = require('./src/models/Job');
const { migrateLegacyUsers } = require('./src/utils/migrations');
const app = require('./src/app');

async function start() {
  if (config.session.usingDefaultSecret) {
    if (config.isProduction) throw new Error('SESSION_SECRET must be set in production.');
    console.warn('Warning: SESSION_SECRET is not set - using a development-only secret (see .env.example).');
  }

  fs.mkdirSync(config.imagesDir, { recursive: true });

  await connectDB(config.mongoUri);
  await Promise.all([User.init(), Job.init()]); // make sure the indexes exist

  // Users from Assignments 8/9 have no "type" yet -> they become employees.
  const migrated = await migrateLegacyUsers();
  if (migrated) console.log(`Migrated ${migrated} existing user(s) without a type to "employee".`);

  app.listen(config.port, () => {
    console.log(`Server running at http://localhost:${config.port}`);
    console.log(`Swagger docs at  http://localhost:${config.port}/api-docs`);
    console.log(`Accepting requests from: ${config.clientOrigins.join(', ')}`);
  });
}

start().catch((err) => {
  console.error('Failed to start the server:', err.message);
  process.exit(1);
});

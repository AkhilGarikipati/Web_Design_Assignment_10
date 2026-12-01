const mongoose = require('mongoose');

/**
 * Opens the MongoDB connection used by all Mongoose models.
 * Fails fast (5s) if the database is unreachable so the error is obvious on startup.
 */
async function connectDB(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const { host, port, name } = mongoose.connection;
  console.log(`MongoDB connected: ${host}:${port}/${name}`);
}

module.exports = connectDB;

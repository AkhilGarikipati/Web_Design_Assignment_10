const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { bcryptSaltRounds } = require('../config');

/** The two account types (roles). They decide which API endpoints and React pages a user can use. */
const USER_TYPES = Object.freeze(['admin', 'employee']);

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Always a bcrypt hash - the plain-text password is never stored.
    password: { type: String, required: true },
    // Assignment 10: account type. Only "admin" or "employee" can be stored.
    type: { type: String, required: true, enum: USER_TYPES },
    // Path of the user's single uploaded image, e.g. "/images/<file>.png"
    imagePath: { type: String, default: null },
  },
  { timestamps: true }
);

// Hash the password with bcrypt whenever it is created or changed.
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, bcryptSaltRounds);
});

// Compares a plain-text candidate against the stored bcrypt hash.
userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
module.exports.USER_TYPES = USER_TYPES;

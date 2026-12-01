const User = require('../models/User');

/**
 * Assignment 10 made "type" a required field. Accounts created in Assignments 8/9
 * have no type yet, so they become "employee" accounts (they keep the previous
 * assignment's pages). Safe to run repeatedly: it only touches users without a valid type.
 *
 * @returns {Promise<number>} how many users were updated
 */
async function migrateLegacyUsers() {
  const { modifiedCount } = await User.updateMany({ type: { $nin: User.USER_TYPES } }, { $set: { type: 'employee' } });
  return modifiedCount;
}

module.exports = { migrateLegacyUsers };

const User = require('../models/User');
const { saveImageFile, removeImageFile } = require('../utils/imageFiles');
const { regenerateSession, destroySession, clearSessionCookie } = require('../utils/session');

// All inputs reaching these handlers have already been validated and
// normalized by the middleware in ../validators/user.validator.js and are
// available on req.validated. Async errors are forwarded to the central
// error handler automatically by Express 5.

const USER_NOT_FOUND = { error: 'User not found.' };

/** The user fields sent to the React app after login / on a session check. */
const toSessionUser = (user) => ({ fullName: user.fullName, email: user.email, type: user.type });

/** POST /user/create - type ("admin" | "employee") is required since Assignment 10. */
async function createUser(req, res) {
  const { fullName, email, password, type } = req.validated;

  if (await User.exists({ email })) {
    return res.status(409).json({ error: 'A user with this email already exists.' });
  }

  // The password is hashed with bcrypt by the model's pre-save hook.
  await User.create({ fullName, email, password, type });
  return res.status(201).json({ message: 'User created successfully.' });
}

/**
 * POST /user/login - authenticates a user with email + password and starts a session.
 * On success the response sets the httpOnly "jobportal.sid" session cookie.
 * Assignment 10: the response (and the session) include the account type, which the
 * React app uses to decide which pages the user can open.
 */
async function loginUser(req, res) {
  const { email, password } = req.validated;

  const user = await User.findOne({ email });
  const passwordMatches = user ? await user.comparePassword(password) : false;
  if (!passwordMatches) {
    // Same message for unknown email and wrong password so accounts can't be enumerated.
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  // New session id on every login (prevents session fixation), then remember who logged in.
  await regenerateSession(req);
  req.session.user = { id: user._id.toString(), ...toSessionUser(user) };

  return res.status(200).json({ message: 'Login successful.', user: toSessionUser(user) });
}

/** POST /user/logout - ends the session (removed from the store) and clears the cookie. */
async function logoutUser(req, res) {
  await destroySession(req);
  clearSessionCookie(res);
  return res.status(200).json({ message: 'Logout successful.' });
}

/**
 * GET /user/session - session status check.
 * The React app calls this on start-up to restore the session after a page refresh.
 * Always 200: { authenticated: true, user, expiresAt } or { authenticated: false }.
 */
async function getSession(req, res) {
  const sessionUser = req.session?.user;
  if (!sessionUser) return res.status(200).json({ authenticated: false });

  const user = await User.findById(sessionUser.id, { _id: 0, fullName: 1, email: 1, type: 1 }).lean();

  // The account was deleted after logging in - the session is no longer valid.
  if (!user) {
    await destroySession(req);
    clearSessionCookie(res);
    return res.status(200).json({ authenticated: false });
  }

  // Pick up changes made since login (e.g. a name changed through PUT /user/edit).
  Object.assign(req.session.user, toSessionUser(user));
  return res.status(200).json({ authenticated: true, user: toSessionUser(user), expiresAt: req.session.cookie.expires });
}

/** PUT /user/edit - updates fullName and/or password. Email can never change. */
async function updateUser(req, res) {
  const { email, updates } = req.validated;

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json(USER_NOT_FOUND);

  if (updates.fullName !== undefined) user.fullName = updates.fullName;
  if (updates.password !== undefined) user.password = updates.password; // re-hashed on save
  await user.save();

  return res.status(200).json({ message: 'User updated successfully.' });
}

/** DELETE /user/delete - removes the user (and their image file) by email. */
async function deleteUser(req, res) {
  const { email } = req.validated;

  const user = await User.findOneAndDelete({ email });
  if (!user) return res.status(404).json(USER_NOT_FOUND);

  await removeImageFile(user.imagePath);
  return res.status(200).json({ message: 'User deleted successfully.' });
}

/**
 * GET /users (Assignment 10, admin only) - every user's details EXCEPT the password.
 * The password hash is excluded in the database query itself, so it never leaves MongoDB.
 * The older GET /user/getAll path uses the same handler, so it no longer exposes passwords either.
 */
async function getAllUsers(req, res) {
  const users = await User.find({}, { password: 0, __v: 0 }).sort({ createdAt: 1, _id: 1 }).lean();
  return res.status(200).json({
    users: users.map(({ _id, fullName, email, type, imagePath, createdAt, updatedAt }) => ({
      id: _id.toString(),
      fullName,
      email,
      type,
      imagePath,
      createdAt,
      updatedAt,
    })),
  });
}

/** POST /user/uploadImage - stores one JPEG/PNG/GIF per user. */
async function uploadImage(req, res) {
  const { email, extension } = req.validated;

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json(USER_NOT_FOUND);
  if (user.imagePath) return res.status(400).json({ error: 'Image already exists for this user.' });

  const fileName = `${user._id}-${Date.now()}${extension}`;
  const filePath = `/images/${fileName}`;
  await saveImageFile(fileName, req.file.buffer);

  try {
    // Only set the path if the user still has no image. This guards against two
    // uploads for the same user arriving at the same time.
    const { matchedCount } = await User.updateOne({ _id: user._id, imagePath: null }, { $set: { imagePath: filePath } });
    if (matchedCount === 0) {
      await removeImageFile(filePath);
      return res.status(400).json({ error: 'Image already exists for this user.' });
    }
  } catch (err) {
    await removeImageFile(filePath);
    throw err;
  }

  return res.status(201).json({ message: 'Image uploaded successfully.', filePath });
}

/**
 * GET /user/images - every image uploaded through POST /user/uploadImage, with the
 * name of the account that owns it. Used by the employee portal's Company Showcase gallery.
 * Requires an employee session (Assignment 10).
 */
async function getAllImages(req, res) {
  const owners = await User.find({ imagePath: { $ne: null } }, { _id: 0, fullName: 1, imagePath: 1 })
    .sort({ fullName: 1 })
    .lean();

  const images = owners.map(({ fullName, imagePath }) => ({ name: fullName, imagePath }));
  return res.status(200).json({ images });
}

module.exports = {
  createUser,
  loginUser,
  logoutUser,
  getSession,
  updateUser,
  deleteUser,
  getAllUsers,
  uploadImage,
  getAllImages,
};

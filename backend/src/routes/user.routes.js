const express = require('express');
const {
  createUser,
  loginUser,
  logoutUser,
  getSession,
  updateUser,
  deleteUser,
  getAllUsers,
  uploadImage,
  getAllImages,
} = require('../controllers/user.controller');
const {
  validateCreateUser,
  validateUpdateUser,
  validateDeleteUser,
  validateLogin,
  validateImageUpload,
} = require('../validators/user.validator');
const { uploadSingleImage } = require('../middleware/upload');
const { requireRole } = require('../middleware/requireAuth');

const router = express.Router();

// Assignment 8 - user management (Assignment 10: create requires "type": "admin" | "employee")
router.post('/create', validateCreateUser, createUser);
router.put('/edit', validateUpdateUser, updateUser);
router.delete('/delete', validateDeleteUser, deleteUser);
router.post('/uploadImage', uploadSingleImage, validateImageUpload, uploadImage);

// Older path of GET /users - same handler (no passwords, admins only) since Assignment 10
router.get('/getAll', requireRole('admin'), getAllUsers);

// Assignment 9 - authentication & session management (cookie based)
router.post('/login', validateLogin, loginUser);
router.post('/logout', logoutUser);
router.get('/session', getSession);

// Assignment 9 - images for the Company Showcase (an employee page since Assignment 10)
router.get('/images', requireRole('employee'), getAllImages);

module.exports = router;

const express = require('express');
const { getAllUsers } = require('../controllers/user.controller');
const { requireRole } = require('../middleware/requireAuth');

const router = express.Router();

// Assignment 10 - GET /users: all user details except passwords (Employees page, admins only)
router.get('/', requireRole('admin'), getAllUsers);

module.exports = router;

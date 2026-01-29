/**
 * Auth Routes
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');

// Login page
router.get('/login', authController.loginPage.bind(authController));

// Login submission
router.post('/login', authController.login.bind(authController));

// Logout
router.get('/logout', authMiddleware, authController.logout.bind(authController));

// Get current user (API)
router.get('/api/user', authMiddleware, authController.getCurrentUser.bind(authController));

module.exports = router;
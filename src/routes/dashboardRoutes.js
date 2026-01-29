/**
 * Dashboard Routes
 */

const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middlewares/authMiddleware');

// Dashboard page
router.get('/', authMiddleware, dashboardController.dashboard.bind(dashboardController));

// Get activity logs (API)
router.get('/api/logs', authMiddleware, dashboardController.getActivityLogs.bind(dashboardController));

module.exports = router;
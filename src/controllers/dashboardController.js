/**
 * Dashboard Controller
 * Shows overview and statistics
 */

const productService = require('../services/productService');
const categoryService = require('../services/categoryService');
const productLogRepository = require('../repositories/productLogRepository');

class DashboardController {
    /**
     * Show dashboard
     */
    dashboard(req, res) {
        const stats = productService.getStatistics();
        const categories = categoryService.getAllCategories();
        const recentLogs = productLogRepository.getActivitySummary();
        const recentProducts = productService.getAllProducts().slice(-5).reverse();

        res.render('dashboard', {
            title: 'Dashboard',
            stats,
            categories,
            recentLogs,
            recentProducts,
            isAdmin: req.session.user.role === 'admin',
            currentUser: req.session.user
        });
    }

    /**
     * Get activity logs (API)
     */
    getActivityLogs(req, res) {
        const summary = productLogRepository.getActivitySummary();
        res.json({
            success: true,
            data: summary
        });
    }
}

module.exports = new DashboardController();
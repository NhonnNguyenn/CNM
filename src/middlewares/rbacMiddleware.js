/**
 * Role-Based Access Control Middleware
 * Verifies if user has required role
 * Used to restrict admin-only operations
 */

const authService = require('../services/authService');

/**
 * Check if user is admin
 */
const adminOnly = (req, res, next) => {
    if (!req.session || !req.session.user) {
        if (req.xhr || req.path.startsWith('/api/')) {
            return res.status(401).json({
                success: false,
                message: 'Bạn cần đăng nhập'
            });
        }
        return res.redirect('/login');
    }

    if (!authService.isAdmin(req.session.user)) {
        if (req.xhr || req.path.startsWith('/api/')) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền truy cập'
            });
        }
        return res.status(403).render('error', {
            message: 'Bạn không có quyền truy cập. Chỉ admin mới có thể thực hiện hành động này.'
        });
    }

    next();
};

/**
 * Check if user can edit products (admin)
 */
const canEditProducts = (req, res, next) => {
    if (!req.session || !req.session.user) {
        if (req.xhr || req.path.startsWith('/api/')) {
            return res.status(401).json({
                success: false,
                message: 'Bạn cần đăng nhập'
            });
        }
        return res.redirect('/login');
    }

    if (!authService.canEditProducts(req.session.user)) {
        if (req.xhr || req.path.startsWith('/api/')) {
            return res.status(403).json({
                success: false,
                message: 'Bạn không có quyền chỉnh sửa sản phẩm'
            });
        }
        return res.status(403).render('error', {
            message: 'Chỉ admin mới có thể chỉnh sửa sản phẩm'
        });
    }

    next();
};

module.exports = {
    adminOnly,
    canEditProducts
};
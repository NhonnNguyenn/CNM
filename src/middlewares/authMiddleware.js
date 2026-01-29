/**
 * Authentication Middleware
 * Checks if user is logged in
 * Prevents unauthorized access
 */

const authMiddleware = (req, res, next) => {
    // Check if user is in session
    if (!req.session || !req.session.user) {
        // If API request, return JSON
        if (req.xhr || req.path.startsWith('/api/')) {
            return res.status(401).json({
                success: false,
                message: 'Bạn cần đăng nhập'
            });
        }

        // Otherwise redirect to login
        return res.redirect('/login');
    }

    // User is logged in, continue
    next();
};

module.exports = authMiddleware;
/**
 * Auth Controller
 * Handles login/logout requests
 */

const authService = require('../services/authService');

class AuthController {
    /**
     * Render login page
     */
    loginPage(req, res) {
        res.render('login', {
            title: 'Đăng nhập',
            message: null,
            messageType: null
        });
    }

    /**
     * Handle login submission
     */
    login(req, res) {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.render('login', {
                title: 'Đăng nhập',
                message: 'Vui lòng nhập tên đăng nhập và mật khẩu',
                messageType: 'danger'
            });
        }

        const result = authService.login(username, password);

        if (!result.success) {
            return res.render('login', {
                title: 'Đăng nhập',
                message: result.message,
                messageType: 'danger'
            });
        }

        // Store user in session
        req.session.user = result.user;

        res.redirect('/dashboard');
    }

    /**
     * Handle logout
     */
    logout(req, res) {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Không thể đăng xuất'
                });
            }
            res.redirect('/login');
        });
    }

    /**
     * Get current user info (API)
     */
    getCurrentUser(req, res) {
        if (!req.session.user) {
            return res.status(401).json({
                success: false,
                message: 'Không có người dùng đang đăng nhập'
            });
        }

        res.json({
            success: true,
            user: req.session.user
        });
    }
}

module.exports = new AuthController();
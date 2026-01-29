/**
 * Authentication Service
 * Handles login, logout, role verification
 */

const userRepository = require('../repositories/userRepository');

class AuthService {
    /**
     * Login user
     * Validates credentials and returns user data
     */
    login(username, password) {
        const user = userRepository.findByUsername(username);

        if (!user) {
            return {
                success: false,
                message: 'Tên đăng nhập không tồn tại'
            };
        }

        const isPasswordValid = userRepository.verifyPassword(user.password, password);

        if (!isPasswordValid) {
            return {
                success: false,
                message: 'Mật khẩu không chính xác'
            };
        }

        return {
            success: true,
            message: 'Đăng nhập thành công',
            user: {
                userId: user.userId,
                username: user.username,
                role: user.role,
                createdAt: user.createdAt
            }
        };
    }

    /**
     * Register new user (admin only)
     */
    register(username, password, role = 'staff') {
        const existingUser = userRepository.findByUsername(username);

        if (existingUser) {
            return {
                success: false,
                message: 'Tên đăng nhập đã tồn tại'
            };
        }

        const newUser = userRepository.createUser(username, password, role);
        return {
            success: true,
            message: 'Đăng ký thành công',
            user: {
                userId: newUser.userId,
                username: newUser.username,
                role: newUser.role
            }
        };
    }

    /**
     * Check if user has required role
     */
    hasRole(user, requiredRole) {
        if (!user) return false;

        if (Array.isArray(requiredRole)) {
            return requiredRole.includes(user.role);
        }

        return user.role === requiredRole;
    }

    /**
     * Check if user is admin
     */
    isAdmin(user) {
        return this.hasRole(user, 'admin');
    }

    /**
     * Check if user can edit products (admin or staff with permission)
     */
    canEditProducts(user) {
        return this.hasRole(user, 'admin');
    }

    /**
     * Get user info
     */
    getUserInfo(userId) {
        return userRepository.findById(userId);
    }

    /**
     * Get all users (admin only)
     */
    getAllUsers() {
        return userRepository.getAllUsers();
    }
}

module.exports = new AuthService();
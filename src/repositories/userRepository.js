/**
 * User Repository
 * Data access layer for Users table
 */

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const db = require('../models/database');

class UserRepository {
    /**
     * Find user by username
     * Uses Query pattern - efficient
     */
    findByUsername(username) {
        return db.query('users', user => user.username === username)[0];
    }

    /**
     * Find user by userId
     * Direct query - O(1) equivalent
     */
    findById(userId) {
        return db.query('users', user => user.userId === userId)[0];
    }

    /**
     * Get all users
     * Uses Scan - shows all users
     */
    getAllUsers() {
        return db.scan('users');
    }

    /**
     * Create new user
     */
    createUser(username, password, role = 'staff') {
        const salt = bcrypt.genSaltSync(10);
        const hashedPassword = bcrypt.hashSync(password, salt);

        const newUser = {
            userId: uuidv4(),
            username,
            password: hashedPassword,
            role,
            createdAt: new Date().toISOString()
        };

        db.users.push(newUser);
        return newUser;
    }

    /**
     * Verify password
     */
    verifyPassword(storedHash, plainPassword) {
        return bcrypt.compareSync(plainPassword, storedHash);
    }

    /**
     * Update user role (admin only)
     */
    updateUserRole(userId, newRole) {
        const user = this.findById(userId);
        if (user) {
            user.role = newRole;
            return user;
        }
        return null;
    }

    /**
     * Delete user (soft delete in real system)
     */
    deleteUser(userId) {
        const index = db.users.findIndex(u => u.userId === userId);
        if (index > -1) {
            db.users.splice(index, 1);
            return true;
        }
        return false;
    }
}

module.exports = new UserRepository();
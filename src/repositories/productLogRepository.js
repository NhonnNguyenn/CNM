/**
 * Product Log Repository
 * Handles audit trail and logging
 */

const db = require('../models/database');

class ProductLogRepository {
    /**
     * Get all logs
     */
    getAllLogs() {
        return db.scan('productLogs');
    }

    /**
     * Get logs by product
     */
    getLogsByProduct(productId) {
        return db.query('productLogs', log => log.productId === productId);
    }

    /**
     * Get logs by user
     */
    getLogsByUser(userId) {
        return db.query('productLogs', log => log.userId === userId);
    }

    /**
     * Get logs by action type
     */
    getLogsByAction(action) {
        return db.query('productLogs', log => log.action === action);
    }

    /**
     * Log product creation
     */
    logProductCreation(productId, userId) {
        db.log(productId, 'CREATE', userId);
    }

    /**
     * Log product update
     */
    logProductUpdate(productId, userId) {
        db.log(productId, 'UPDATE', userId);
    }

    /**
     * Log product deletion
     */
    logProductDeletion(productId, userId) {
        db.log(productId, 'DELETE', userId);
    }

    /**
     * Get activity summary
     */
    getActivitySummary() {
        const logs = this.getAllLogs();
        const summary = {
            totalOperations: logs.length,
            createCount: logs.filter(l => l.action === 'CREATE').length,
            updateCount: logs.filter(l => l.action === 'UPDATE').length,
            deleteCount: logs.filter(l => l.action === 'DELETE').length,
            recentActivity: logs.slice(-10).reverse()
        };
        return summary;
    }
}

module.exports = new ProductLogRepository();
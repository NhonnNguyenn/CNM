/**
 * In-memory Database using Arrays
 * Replaces AWS DynamoDB with array-based storage
 * Tables: Users, Categories, Products, ProductLogs
 */

const { v4: uuidv4 } = require('uuid');

class Database {
    constructor() {
        // Users Table
        this.users = [{
                userId: uuidv4(),
                username: 'admin',
                password: '$2a$10$CKE6NduEB3ttDG.SxJOEZ.UmeEwHBXgN/ksEqspRrjc5o6eA4jsri', // admin123 hashed
                role: 'admin',
                createdAt: new Date().toISOString()
            },
            {
                userId: uuidv4(),
                username: 'staff',
                password: '$2a$10$CKE6NduEB3ttDG.SxJOEZ.isKLyFmtLCa1Kt8XFcAyOPMWUeWL0jO', // staff123 hashed
                role: 'staff',
                createdAt: new Date().toISOString()
            }
        ];

        // Categories Table
        this.categories = [{
                categoryId: uuidv4(),
                name: 'Điện thoại',
                description: 'Các sản phẩm điện thoại di động'
            },
            {
                categoryId: uuidv4(),
                name: 'Laptop',
                description: 'Các sản phẩm máy tính xách tay'
            },
            {
                categoryId: uuidv4(),
                name: 'Phụ kiện',
                description: 'Các phụ kiện công nghệ'
            }
        ];

        // Products Table
        this.products = [{
                id: uuidv4(),
                name: 'iPhone 15 Pro',
                price: 25000000,
                quantity: 10,
                categoryId: this.categories[0].categoryId,
                url_image: '/images/iphone15.jpg',
                s3_key: null, // S3 object key (null nếu ảnh cũ)
                isDeleted: false,
                createdAt: new Date().toISOString()
            },
            {
                id: uuidv4(),
                name: 'MacBook Pro 14"',
                price: 40000000,
                quantity: 3,
                categoryId: this.categories[1].categoryId,
                url_image: '/images/macbook.jpg',
                s3_key: null,
                isDeleted: false,
                createdAt: new Date().toISOString()
            },
            {
                id: uuidv4(),
                name: 'Samsung Galaxy S24',
                price: 22000000,
                quantity: 7,
                categoryId: this.categories[0].categoryId,
                url_image: '/images/galaxy.jpg',
                s3_key: null,
                isDeleted: false,
                createdAt: new Date().toISOString()
            },
            {
                id: uuidv4(),
                name: 'USB-C Cable',
                price: 150000,
                quantity: 2,
                categoryId: this.categories[2].categoryId,
                url_image: '/images/usb.jpg',
                s3_key: null,
                isDeleted: false,
                createdAt: new Date().toISOString()
            }
        ];

        // ProductLogs Table (Audit Trail)
        this.productLogs = [];

        // Sessions data
        this.sessions = {};
    }

    // Query vs Scan Explanation:
    // Query: Efficient lookup using PK/SK - O(log n) or direct access
    // Scan: Full table scan - O(n) - much more expensive
    // We'll implement both patterns for demonstration

    /**
     * Query operation - efficient lookup
     * Filters based on specific criteria (simulating Query operation)
     */
    query(table, filterFn) {
        const data = this[table];
        if (!data) return [];
        return data.filter(filterFn);
    }

    /**
     * Scan operation - full table scan (expensive)
     * For demonstration: shows why Scan is costly
     */
    scan(table, filterFn = null) {
        const data = this[table];
        if (!data) return [];
        if (!filterFn) return [...data];
        return data.filter(filterFn);
    }

    /**
     * Log operation for audit trail
     */
    log(productId, action, userId) {
        this.productLogs.push({
            logId: uuidv4(),
            productId,
            action, // CREATE, UPDATE, DELETE
            userId,
            time: new Date().toISOString()
        });
    }

    /**
     * Get inventory status
     */
    getInventoryStatus(quantity) {
        if (quantity === 0) return 'Hết hàng';
        if (quantity < 5) return 'Sắp hết';
        return 'Còn hàng';
    }
}

// Singleton instance
const db = new Database();

module.exports = db;
/**
 * Product Repository
 * Data access layer for Products table
 * Implements soft delete pattern
 */

const { v4: uuidv4 } = require('uuid');
const db = require('../models/database');

class ProductRepository {
    /**
     * Get all active products (not deleted)
     * Uses Query pattern - filters by isDeleted = false
     */
    getAllProducts() {
        return db.query('products', p => !p.isDeleted);
    }

    /**
     * Find product by ID (excluding deleted)
     */
    findById(productId) {
        return db.query('products', p =>
            p.id === productId && !p.isDeleted
        )[0];
    }

    /**
     * Find products by category
     * Query pattern - efficient filtering by categoryId
     */
    findByCategory(categoryId) {
        return db.query('products', p =>
            p.categoryId === categoryId && !p.isDeleted
        );
    }

    /**
     * Search products by name (contains)
     * Scan pattern - searches full table (demonstrates Scan usage)
     */
    searchByName(keyword) {
        return db.scan('products', p =>
            !p.isDeleted && p.name.toLowerCase().includes(keyword.toLowerCase())
        );
    }

    /**
     * Filter products by price range
     * Scan pattern - filters full table by price
     */
    filterByPriceRange(minPrice, maxPrice) {
        return db.scan('products', p =>
            !p.isDeleted && p.price >= minPrice && p.price <= maxPrice
        );
    }

    /**
     * Advanced filter: combine multiple criteria
     * Demonstrates efficient Query vs inefficient Scan
     */
    advancedFilter(categoryId = null, minPrice = 0, maxPrice = Infinity, keyword = '') {
        return db.scan('products', p => {
            if (p.isDeleted) return false;
            if (categoryId && p.categoryId !== categoryId) return false;
            if (p.price < minPrice || p.price > maxPrice) return false;
            if (keyword && !p.name.toLowerCase().includes(keyword.toLowerCase())) return false;
            return true;
        });
    }

    /**
     * Create new product
     * @param {string} name - Product name
     * @param {number} price - Product price
     * @param {number} quantity - Product quantity
     * @param {string} categoryId - Category ID
     * @param {string} url_image - Image URL (deprecated, use s3_key)
     * @param {string} s3_key - S3 object key for image
     */
    createProduct(name, price, quantity, categoryId, url_image = '', s3_key = null) {
        const newProduct = {
            id: uuidv4(),
            name,
            price,
            quantity,
            categoryId,
            url_image,
            s3_key: s3_key || null, // S3 object key
            isDeleted: false,
            createdAt: new Date().toISOString()
        };
        db.products.push(newProduct);
        return newProduct;
    }

    /**
     * Update product
     */
    updateProduct(productId, updates) {
        const product = this.findById(productId);
        if (product) {
            Object.assign(product, updates);
            return product;
        }
        return null;
    }

    /**
     * Soft delete product
     * Marks isDeleted = true instead of removing from database
     * Preserves audit trail and history
     */
    softDeleteProduct(productId) {
        const product = this.findById(productId);
        if (product) {
            product.isDeleted = true;
            return true;
        }
        return false;
    }

    /**
     * Hard delete product (dangerous operation)
     * Completely removes from database
     */
    hardDeleteProduct(productId) {
        const index = db.products.findIndex(p => p.id === productId);
        if (index > -1) {
            db.products.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * Update inventory quantity
     */
    updateQuantity(productId, newQuantity) {
        const product = this.findById(productId);
        if (product) {
            product.quantity = Math.max(0, newQuantity);
            return product;
        }
        return null;
    }

    /**
     * Pagination helper
     */
    getPaginatedProducts(page = 1, pageSize = 10, filters = {}) {
        let products = this.advancedFilter(
            filters.categoryId,
            filters.minPrice || 0,
            filters.maxPrice || Infinity,
            filters.keyword || ''
        );

        const totalProducts = products.length;
        const totalPages = Math.ceil(totalProducts / pageSize);
        const startIndex = (page - 1) * pageSize;
        const paginatedProducts = products.slice(startIndex, startIndex + pageSize);

        return {
            data: paginatedProducts,
            pagination: {
                currentPage: page,
                pageSize,
                totalProducts,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1
            }
        };
    }
}

module.exports = new ProductRepository();
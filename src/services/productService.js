/**
 * Product Service
 * Business logic for product management
 * Integrated with AWS S3 for image storage
 */

const productRepository = require('../repositories/productRepository');
const productLogRepository = require('../repositories/productLogRepository');
const s3StorageService = require('./s3StorageService');

class ProductService {
    /**
     * Get all products with inventory status
     */
    getAllProducts() {
        const products = productRepository.getAllProducts();
        return products.map(p => this.enrichProductData(p));
    }

    /**
     * Get product by ID
     */
    getProductById(productId) {
        const product = productRepository.findById(productId);
        return product ? this.enrichProductData(product) : null;
    }

    /**
     * Get products by category
     */
    getProductsByCategory(categoryId) {
        const products = productRepository.findByCategory(categoryId);
        return products.map(p => this.enrichProductData(p));
    }

    /**
     * Search products with multiple filters
     */
    searchProducts(filters = {}, page = 1, pageSize = 10) {
        const result = productRepository.getPaginatedProducts(page, pageSize, filters);

        return {
            data: result.data.map(p => this.enrichProductData(p)),
            pagination: result.pagination,
            note: 'Note: Advanced filtering uses SCAN operation for demonstration. In production, would use GSI/indexes'
        };
    }

    /**
     * Create product (admin only)
     * @param {string} name - Product name
     * @param {number} price - Product price
     * @param {number} quantity - Product quantity
     * @param {string} categoryId - Category ID
     * @param {string} url_image - Local image URL (deprecated)
     * @param {string} userId - User creating the product
     * @param {Buffer} imageBuffer - Image file buffer (optional, for S3 upload)
     * @param {string} imageName - Image original filename (for S3 upload)
     */
    async createProduct(name, price, quantity, categoryId, url_image, userId, imageBuffer = null, imageName = null) {
        // Validation
        if (!name || !price || !categoryId) {
            return {
                success: false,
                message: 'Thiếu thông tin bắt buộc'
            };
        }

        if (price < 0) {
            return {
                success: false,
                message: 'Giá không hợp lệ'
            };
        }

        let s3_key = null;
        let s3_url = url_image;

        // Upload to S3 nếu có file
        if (imageBuffer && imageName) {
            const uploadResult = await s3StorageService.uploadImage(imageBuffer, imageName);
            if (uploadResult.success) {
                s3_key = uploadResult.key;
                s3_url = uploadResult.url;
            } else {
                console.error('S3 upload failed:', uploadResult.error);
                // Tiếp tục mà không cần S3 nếu upload fail
            }
        }

        const product = productRepository.createProduct(
            name,
            price,
            quantity || 0,
            categoryId,
            s3_url,
            s3_key
        );

        // Log the action
        productLogRepository.logProductCreation(product.id, userId);

        return {
            success: true,
            message: 'Tạo sản phẩm thành công',
            product: this.enrichProductData(product)
        };
    }

    /**
     * Update product (admin only)
     */
    updateProduct(productId, updates, userId) {
        const product = productRepository.findById(productId);

        if (!product) {
            return {
                success: false,
                message: 'Sản phẩm không tồn tại'
            };
        }

        // Validation
        if (updates.price && updates.price < 0) {
            return {
                success: false,
                message: 'Giá không hợp lệ'
            };
        }

        const updated = productRepository.updateProduct(productId, updates);

        // Log the action
        productLogRepository.logProductUpdate(productId, userId);

        return {
            success: true,
            message: 'Cập nhật sản phẩm thành công',
            product: this.enrichProductData(updated)
        };
    }

    /**
     * Delete product (soft delete) - admin only
     * Xóa file ảnh từ S3 nếu có
     */
    async deleteProduct(productId, userId) {
        const product = productRepository.findById(productId);

        if (!product) {
            return {
                success: false,
                message: 'Sản phẩm không tồn tại'
            };
        }

        // Delete image from S3 nếu có s3_key
        if (product.s3_key) {
            const deleteResult = await s3StorageService.deleteImage(product.s3_key);
            if (!deleteResult.success) {
                console.error('S3 delete failed:', deleteResult.error);
                // Tiếp tục xóa product dù S3 delete fail
            }
        }

        productRepository.softDeleteProduct(productId);

        // Log the action
        productLogRepository.logProductDeletion(productId, userId);

        return {
            success: true,
            message: 'Xóa sản phẩm thành công (soft delete)'
        };
    }

    /**
     * Restore deleted product
     */
    restoreProduct(productId, userId) {
        const product = productRepository.updateProduct(productId, { isDeleted: false });

        if (!product) {
            return {
                success: false,
                message: 'Không thể khôi phục sản phẩm'
            };
        }

        productLogRepository.logProductUpdate(productId, userId);

        return {
            success: true,
            message: 'Khôi phục sản phẩm thành công',
            product: this.enrichProductData(product)
        };
    }

    /**
     * Enrich product data with inventory status
     */
    enrichProductData(product) {
        return {
            ...product,
            inventoryStatus: this.getInventoryStatus(product.quantity),
            formattedPrice: this.formatPrice(product.price)
        };
    }

    /**
     * Get inventory status
     */
    getInventoryStatus(quantity) {
        if (quantity === 0) return 'Hết hàng';
        if (quantity < 5) return 'Sắp hết';
        return 'Còn hàng';
    }

    /**
     * Get status color for UI
     */
    getStatusColor(quantity) {
        if (quantity === 0) return 'danger';
        if (quantity < 5) return 'warning';
        return 'success';
    }

    /**
     * Format price for display
     */
    formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    }

    /**
     * Get product statistics
     */
    getStatistics() {
        const products = productRepository.getAllProducts();
        const totalProducts = products.length;
        const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
        const outOfStock = products.filter(p => p.quantity === 0).length;
        const lowStock = products.filter(p => p.quantity > 0 && p.quantity < 5).length;

        return {
            totalProducts,
            totalValue,
            outOfStock,
            lowStock,
            inStock: totalProducts - outOfStock
        };
    }
}

module.exports = new ProductService();
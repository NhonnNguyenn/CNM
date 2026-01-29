/**
 * Category Service
 * Business logic for category management
 */

const categoryRepository = require('../repositories/categoryRepository');

class CategoryService {
    /**
     * Get all categories
     */
    getAllCategories() {
        return categoryRepository.getAllCategories();
    }

    /**
     * Get category by ID
     */
    getCategoryById(categoryId) {
        return categoryRepository.findById(categoryId);
    }

    /**
     * Create category (admin only)
     */
    createCategory(name, description) {
        if (!name) {
            return {
                success: false,
                message: 'Tên danh mục không được để trống'
            };
        }

        const category = categoryRepository.createCategory(name, description);

        return {
            success: true,
            message: 'Tạo danh mục thành công',
            category
        };
    }

    /**
     * Update category (admin only)
     */
    updateCategory(categoryId, name, description) {
        if (!name) {
            return {
                success: false,
                message: 'Tên danh mục không được để trống'
            };
        }

        const category = categoryRepository.updateCategory(categoryId, name, description);

        if (!category) {
            return {
                success: false,
                message: 'Danh mục không tồn tại'
            };
        }

        return {
            success: true,
            message: 'Cập nhật danh mục thành công',
            category
        };
    }

    /**
     * Delete category (admin only)
     * Business Rule: Do NOT delete associated products
     * They remain with orphaned categoryId
     */
    deleteCategory(categoryId) {
        const category = categoryRepository.findById(categoryId);

        if (!category) {
            return {
                success: false,
                message: 'Danh mục không tồn tại'
            };
        }

        const productCount = categoryRepository.getProductCountByCategory(categoryId);

        categoryRepository.deleteCategory(categoryId);

        return {
            success: true,
            message: `Xóa danh mục thành công. ${productCount} sản phẩm vẫn được giữ trong hệ thống.`,
            productCount
        };
    }

    /**
     * Get categories with product counts
     */
    getCategoriesWithStats() {
        const categories = categoryRepository.getAllCategories();

        return categories.map(cat => ({
            ...cat,
            productCount: categoryRepository.getProductCountByCategory(cat.categoryId)
        }));
    }
}

module.exports = new CategoryService();
/**
 * Category Controller
 * Handles category CRUD operations
 */

const categoryService = require('../services/categoryService');

class CategoryController {
    /**
     * List all categories
     */
    listCategories(req, res) {
        const categories = categoryService.getCategoriesWithStats();

        res.render('categories', {
            title: 'Quản lý danh mục',
            categories,
            currentUser: req.session.user
        });
    }

    /**
     * Show create category form
     */
    createForm(req, res) {
        res.render('categoryForm', {
            title: 'Thêm danh mục',
            category: null,
            action: 'create',
            currentUser: req.session.user
        });
    }

    /**
     * Create new category
     */
    create(req, res) {
        const { name, description } = req.body;

        const result = categoryService.createCategory(name, description);

        if (!result.success) {
            return res.render('categoryForm', {
                title: 'Thêm danh mục',
                message: result.message,
                messageType: 'danger',
                category: req.body,
                action: 'create',
                currentUser: req.session.user
            });
        }

        res.redirect('/categories');
    }

    /**
     * Show edit category form
     */
    editForm(req, res) {
        const category = categoryService.getCategoryById(req.params.id);

        if (!category) {
            return res.status(404).render('error', {
                message: 'Danh mục không tồn tại'
            });
        }

        res.render('categoryForm', {
            title: 'Chỉnh sửa danh mục',
            category,
            action: 'edit',
            currentUser: req.session.user
        });
    }

    /**
     * Update category
     */
    update(req, res) {
        const { name, description } = req.body;

        const result = categoryService.updateCategory(
            req.params.id,
            name,
            description
        );

        if (!result.success) {
            const category = categoryService.getCategoryById(req.params.id);
            return res.render('categoryForm', {
                title: 'Chỉnh sửa danh mục',
                message: result.message,
                messageType: 'danger',
                category,
                action: 'edit',
                currentUser: req.session.user
            });
        }

        res.redirect('/categories');
    }

    /**
     * Delete category
     */
    delete(req, res) {
        const result = categoryService.deleteCategory(req.params.id);

        if (!result.success) {
            return res.status(400).json(result);
        }

        res.json(result);
    }

    /**
     * Get categories as JSON (API)
     */
    getCategoriesJSON(req, res) {
        const categories = categoryService.getAllCategories();
        res.json({
            success: true,
            categories
        });
    }
}

module.exports = new CategoryController();
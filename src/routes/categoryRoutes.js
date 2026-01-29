/**
 * Category Routes
 */

const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const authMiddleware = require('../middlewares/authMiddleware');
const { adminOnly } = require('../middlewares/rbacMiddleware');

// List categories
router.get('/', authMiddleware, categoryController.listCategories.bind(categoryController));

// Get categories as JSON
router.get('/api/list', authMiddleware, categoryController.getCategoriesJSON.bind(categoryController));

// Create category form (admin only)
router.get('/create/form', authMiddleware, adminOnly, categoryController.createForm.bind(categoryController));

// Create category (admin only)
router.post('/', authMiddleware, adminOnly, categoryController.create.bind(categoryController));

// Edit category form (admin only)
router.get('/:id/edit', authMiddleware, adminOnly, categoryController.editForm.bind(categoryController));

// Update category (admin only)
router.put('/:id', authMiddleware, adminOnly, categoryController.update.bind(categoryController));

// Delete category (admin only)
router.delete('/:id', authMiddleware, adminOnly, categoryController.delete.bind(categoryController));

module.exports = router;
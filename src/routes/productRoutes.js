/**
 * Product Routes
 * Integrated with AWS S3 for image upload
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const productController = require('../controllers/productController');
const authMiddleware = require('../middlewares/authMiddleware');
const { canEditProducts } = require('../middlewares/rbacMiddleware');

// Multer setup - for image upload (memory storage)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const path = require('path');
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Chỉ hỗ trợ file ảnh (jpeg, jpg, png, gif, webp)'));
        }
    }
});

// List products
router.get('/', authMiddleware, productController.listProducts.bind(productController));

// Get products as JSON
router.get('/api/list', authMiddleware, productController.getProductsJSON.bind(productController));

// Get statistics
router.get('/api/stats', authMiddleware, productController.getStatistics.bind(productController));

// View product detail
router.get('/:id', authMiddleware, productController.viewProduct.bind(productController));

// Create product form (admin only)
router.get('/create/form', authMiddleware, canEditProducts, productController.createForm.bind(productController));

// Create product (admin only) - with S3 image upload
router.post('/', authMiddleware, canEditProducts, upload.single('image'), productController.create.bind(productController));

// Edit product form (admin only)
router.get('/:id/edit', authMiddleware, canEditProducts, productController.editForm.bind(productController));

// Update product (admin only)
router.put('/:id', authMiddleware, canEditProducts, upload.single('image'), productController.update.bind(productController));

// Delete product (admin only)
router.delete('/:id', authMiddleware, canEditProducts, productController.delete.bind(productController));

module.exports = router;
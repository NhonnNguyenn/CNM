/**
 * Product Controller
 * Handles product CRUD operations
 * Integrated with AWS S3 for image management
 */

const productService = require('../services/productService');
const categoryService = require('../services/categoryService');

class ProductController {
    /**
     * List all products with filters
     */
    listProducts(req, res) {
        const page = parseInt(req.query.page) || 1;
        const pageSize = 10;
        const filters = {
            categoryId: req.query.categoryId || null,
            minPrice: parseInt(req.query.minPrice) || 0,
            maxPrice: parseInt(req.query.maxPrice) || Infinity,
            keyword: req.query.keyword || ''
        };

        const result = productService.searchProducts(filters, page, pageSize);
        const categories = categoryService.getCategoriesWithStats();
        const stats = productService.getStatistics();

        res.render('products', {
            title: 'Danh sách sản phẩm',
            products: result.data,
            pagination: result.pagination,
            categories,
            stats,
            filters,
            isAdmin: req.session.user.role === 'admin',
            currentUser: req.session.user
        });
    }

    /**
     * View product detail
     */
    viewProduct(req, res) {
        const product = productService.getProductById(req.params.id);

        if (!product) {
            return res.status(404).render('error', {
                message: 'Sản phẩm không tồn tại'
            });
        }

        res.render('productDetail', {
            title: product.name,
            product,
            isAdmin: req.session.user.role === 'admin',
            currentUser: req.session.user
        });
    }

    /**
     * Show create product form
     */
    createForm(req, res) {
        const categories = categoryService.getAllCategories();

        res.render('productForm', {
            title: 'Thêm sản phẩm',
            product: null,
            categories,
            action: 'create',
            currentUser: req.session.user
        });
    }

    /**
     * Create new product
     * Xử lý upload ảnh lên S3
     */
    async create(req, res) {
        const { name, price, quantity, categoryId, url_image } = req.body;

        // Get image file từ multer middleware (nếu có)
        let imageBuffer = null;
        let imageName = null;
        if (req.file) {
            imageBuffer = req.file.buffer;
            imageName = req.file.originalname;
        }

        const result = await productService.createProduct(
            name,
            parseFloat(price),
            parseInt(quantity),
            categoryId,
            url_image,
            req.session.user.userId,
            imageBuffer,
            imageName
        );

        if (!result.success) {
            const categories = categoryService.getAllCategories();
            return res.render('productForm', {
                title: 'Thêm sản phẩm',
                message: result.message,
                messageType: 'danger',
                product: req.body,
                categories,
                action: 'create',
                currentUser: req.session.user
            });
        }

        res.redirect(`/products/${result.product.id}`);
    }

    /**
     * Show edit product form
     */
    editForm(req, res) {
        const product = productService.getProductById(req.params.id);

        if (!product) {
            return res.status(404).render('error', {
                message: 'Sản phẩm không tồn tại'
            });
        }

        const categories = categoryService.getAllCategories();

        res.render('productForm', {
            title: 'Chỉnh sửa sản phẩm',
            product,
            categories,
            action: 'edit',
            currentUser: req.session.user
        });
    }

    /**
     * Update product
     */
    update(req, res) {
        const { name, price, quantity, categoryId, url_image } = req.body;

        const result = productService.updateProduct(
            req.params.id, {
                name,
                price: parseFloat(price),
                quantity: parseInt(quantity),
                categoryId,
                url_image
            },
            req.session.user.userId
        );

        if (!result.success) {
            const categories = categoryService.getAllCategories();
            const product = productService.getProductById(req.params.id);
            return res.render('productForm', {
                title: 'Chỉnh sửa sản phẩm',
                message: result.message,
                messageType: 'danger',
                product,
                categories,
                action: 'edit',
                currentUser: req.session.user
            });
        }

        res.redirect(`/products/${req.params.id}`);
    }

    /**
     * Delete product (soft delete)
     * Xóa ảnh từ S3 nếu có
     */
    async delete(req, res) {
        const result = await productService.deleteProduct(req.params.id, req.session.user.userId);

        if (!result.success) {
            return res.status(400).json(result);
        }

        res.json(result);
    }

    /**
     * Get products as JSON (API)
     */
    getProductsJSON(req, res) {
        const page = parseInt(req.query.page) || 1;
        const filters = {
            categoryId: req.query.categoryId || null,
            minPrice: parseInt(req.query.minPrice) || 0,
            maxPrice: parseInt(req.query.maxPrice) || Infinity,
            keyword: req.query.keyword || ''
        };

        const result = productService.searchProducts(filters, page, 10);

        res.json(result);
    }

    /**
     * Get product statistics
     */
    getStatistics(req, res) {
        const stats = productService.getStatistics();
        res.json({
            success: true,
            stats
        });
    }
}

module.exports = new ProductController();
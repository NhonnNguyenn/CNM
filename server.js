/**
 * E-Commerce Management System
 * Advanced Extension (Lab 04)
 * 
 * Database: In-memory Arrays (instead of AWS DynamoDB)
 * Architecture: MVC with clean separation of concerns
 * Cloud: AWS S3 for image storage + IAM Role for EC2
 */

const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

// Initialize express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware setup
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Multer setup - for image upload (store in memory)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Chỉ hỗ trợ file ảnh (jpeg, jpg, png, gif, webp)'));
        }
    }
});

app.use(express.static(path.join(__dirname, 'public')));

// Make upload middleware available to routes
app.locals.upload = upload;

// Session configuration
app.use(session({
    secret: 'your-secret-key-change-in-production',
    resave: false,
    saveUninitialized: true,
    cookie: {
        secure: false, // Set to true in production with HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Custom middleware for rendering with layout
app.use((req, res, next) => {
    const originalRender = res.render;

    res.render = function(view, options = {}) {
        // Store body content for layout
        const viewPath = path.join(__dirname, 'views', view + '.ejs');

        // Add session user to all views
        if (req.session && req.session.user) {
            options.currentUser = req.session.user;
        }

        // Special handling for views using layout
        if (['dashboard', 'products', 'productDetail', 'productForm', 'categories', 'categoryForm'].includes(view)) {
            // Render the view and store in body
            originalRender.call(this, view, {
                ...options,
                layout: false
            }, (err, html) => {
                if (err) return res.send(err);

                // Render with layout
                originalRender.call(this, 'layout', {
                    ...options,
                    body: html
                });
            });
        } else {
            // Direct render for other views
            originalRender.call(this, view, options);
        }
    };

    next();
});

// Routes
const authRoutes = require('./src/routes/authRoutes');
const productRoutes = require('./src/routes/productRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const dashboardRoutes = require('./src/routes/dashboardRoutes');

// Mount routes
app.use('/', authRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/products', productRoutes);
app.use('/categories', categoryRoutes);

// Home redirect
app.get('/', (req, res) => {
    if (req.session && req.session.user) {
        res.redirect('/dashboard');
    } else {
        res.redirect('/login');
    }
});

// 404 handler
app.use((req, res) => {
    res.status(404).render('error', {
        message: 'Trang không tìm thấy (404)',
        currentUser: req.session && req.session.user ? req.session.user : null
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).render('error', {
        message: 'Lỗi máy chủ (500): ' + err.message,
        currentUser: req.session && req.session.user ? req.session.user : null
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════╗
║         E-Commerce Management System                    ║
║         Lab 04 - Advanced Extension                     ║
║                                                          ║
║  Database: In-memory Arrays                             ║
║  Cloud: AWS S3 + IAM Role (EC2)                         ║
║  Port: ${PORT}                                              ║
║                                                          ║
║  Access: http://localhost:${PORT}                           ║
║                                                          ║
║  AWS Configuration:                                     ║
║  - Region: ${process.env.AWS_REGION || 'ap-southeast-1'}                     ║
║  - S3 Bucket: ${process.env.S3_BUCKET_NAME || 'ecommerce-lab04-images'}      ║
║  - Using IAM Role (no hardcoded credentials)           ║
║                                                          ║
║  Demo Credentials:                                      ║
║  - Admin: admin / admin123                              ║
║  - Staff: staff / staff123                              ║
╚════════════════════════════════════════════════════════╝
  `);
});
const express = require('express');
const router = express.Router();
const db = require('../db/mysql');

// Home - Get all products
router.get('/', async(req, res) => {
    const [rows] = await db.query('SELECT * FROM products');
    res.render('products', { products: rows, keyword: '' });
});

// Search products
router.get('/search', async(req, res) => {
    const keyword = req.query.keyword || '';
    if (keyword.trim() === '') {
        return res.redirect('/');
    }
    const [rows] = await db.query(
        'SELECT * FROM products WHERE name LIKE ?', [`%${keyword}%`]
    );
    res.render('products', { products: rows, keyword: keyword });
});

// Add product
router.post('/add', async(req, res) => {
    const { name, price, quantity } = req.body;
    await db.query(
        'INSERT INTO products(name, price, quantity) VALUES (?, ?, ?)', [name, price, quantity]
    );
    res.redirect('/');
});

// Get product by ID for editing
router.get('/edit/:id', async(req, res) => {
    const id = req.params.id;
    const [rows] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
    if (rows.length === 0) {
        return res.redirect('/');
    }
    res.render('edit', { product: rows[0] });
});

// Update product
router.post('/update/:id', async(req, res) => {
    const id = req.params.id;
    const { name, price, quantity } = req.body;
    await db.query(
        'UPDATE products SET name = ?, price = ?, quantity = ? WHERE id = ?', [name, price, quantity, id]
    );
    res.redirect('/');
});

// Delete product
router.get('/delete/:id', async(req, res) => {
    const id = req.params.id;
    await db.query('DELETE FROM products WHERE id = ?', [id]);
    res.redirect('/');
});

module.exports = router;
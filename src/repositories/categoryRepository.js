/**
 * Category Repository
 * Data access layer for Categories table
 */

const { v4: uuidv4 } = require('uuid');
const db = require('../models/database');

class CategoryRepository {
    /**
     * Get all categories
     */
    getAllCategories() {
        return db.scan('categories');
    }

    /**
     * Find category by ID
     */
    findById(categoryId) {
        return db.query('categories', cat => cat.categoryId === categoryId)[0];
    }

    /**
     * Create new category
     */
    createCategory(name, description) {
        const newCategory = {
            categoryId: uuidv4(),
            name,
            description
        };
        db.categories.push(newCategory);
        return newCategory;
    }

    /**
     * Update category
     */
    updateCategory(categoryId, name, description) {
        const category = this.findById(categoryId);
        if (category) {
            category.name = name;
            category.description = description;
            return category;
        }
        return null;
    }

    /**
     * Delete category
     * Business Rule: Do NOT delete products when category is deleted
     * This is a soft foreign key reference
     */
    deleteCategory(categoryId) {
        const index = db.categories.findIndex(c => c.categoryId === categoryId);
        if (index > -1) {
            // Just remove the category - products remain with orphaned categoryId
            db.categories.splice(index, 1);
            return true;
        }
        return false;
    }

    /**
     * Get products count for a category
     */
    getProductCountByCategory(categoryId) {
        return db.query('products', p =>
            p.categoryId === categoryId && !p.isDeleted
        ).length;
    }
}

module.exports = new CategoryRepository();
# 💻 Code Examples & Usage

## Các ví dụ code quan trọng

### 1. Password Hashing (bcryptjs)

```javascript
// Registration - Hash password
const authService = require('./services/authService');

const result = authService.register(
  'newuser',
  'mypassword123',
  'staff'
);

// Internally in userRepository.createUser():
const salt = bcryptjs.genSaltSync(10);
const hashedPassword = bcryptjs.hashSync(password, salt);
// Kết quả: "$2a$10$XYZ..." (không thể reverse)
```

### 2. Query vs Scan - Ví dụ thực tế

```javascript
// ❌ SCAN - Tốn kém (phải quét tất cả)
findByNameScan(keyword) {
  return db.scan('products', p => 
    !p.isDeleted && p.name.toLowerCase().includes(keyword)
  );
  // Chi phí: ~2,500 RCU cho 10,000 items
}

// ✅ QUERY - Hiệu quả (dùng index)
findByCategory(categoryId) {
  return db.query('products', p => 
    p.categoryId === categoryId && !p.isDeleted
  );
  // Chi phí: ~100 RCU cho 100 items
}

// 💡 Cách dùng:
const searchResults = productRepository.searchByName('iPhone');
const categoryProducts = productRepository.findByCategory('cat-123');
```

### 3. Soft Delete

```javascript
// Xóa sản phẩm (không phải xóa thực)
softDeleteProduct(productId) {
  const product = this.findById(productId);
  if (product) {
    product.isDeleted = true;  // ← Chỉ đánh dấu
    return true;
  }
  return false;
}

// Khôi phục sản phẩm
restoreProduct(productId, userId) {
  const product = productRepository.updateProduct(productId, { 
    isDeleted: false 
  });
  // ...
  return { success: true, product };
}

// Lấy sản phẩm - luôn filter isDeleted
getAllProducts() {
  return db.query('products', p => !p.isDeleted);
}
```

### 4. Middleware - Authentication

```javascript
// authMiddleware.js
const authMiddleware = (req, res, next) => {
  if (!req.session || !req.session.user) {
    if (req.xhr || req.path.startsWith('/api/')) {
      return res.status(401).json({ 
        success: false, 
        message: 'Unauthorized' 
      });
    }
    return res.redirect('/login');
  }
  next();
};

// Sử dụng:
app.get('/products', authMiddleware, productController.list);
```

### 5. Middleware - RBAC

```javascript
// rbacMiddleware.js
const adminOnly = (req, res, next) => {
  if (!authService.isAdmin(req.session.user)) {
    return res.status(403).render('error', { 
      message: 'Admin only' 
    });
  }
  next();
};

// Sử dụng:
app.delete('/products/:id', authMiddleware, adminOnly, controller.delete);
```

### 6. Pagination

```javascript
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
  const paginatedProducts = products.slice(
    startIndex, 
    startIndex + pageSize
  );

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

// Sử dụng:
const result = productRepository.getPaginatedProducts(2, 10, {
  categoryId: 'cat-123',
  minPrice: 1000000,
  maxPrice: 50000000
});
// Kết quả: { data: [products...], pagination: {...} }
```

### 7. Audit Logging

```javascript
// Ghi log khi tạo sản phẩm
createProduct(name, price, quantity, categoryId, userId) {
  const product = productRepository.createProduct(
    name, price, quantity, categoryId
  );
  
  // Log the action
  productLogRepository.logProductCreation(product.id, userId);
  
  return { success: true, product };
}

// productLogRepository.js
logProductCreation(productId, userId) {
  db.log(productId, 'CREATE', userId);
  // Tự động ghi: logId, action='CREATE', time=now
}

// Database query để xem history
getLogsByProduct(productId) {
  return db.query('productLogs', log => 
    log.productId === productId
  );
}
```

### 8. Session Management

```javascript
// Lưu user vào session (khi login thành công)
POST /login
  ├─ Validate credentials
  ├─ req.session.user = { userId, username, role }
  └─ Redirect /dashboard

// Truy cập user từ session
GET /dashboard
  ├─ if (!req.session.user) redirect /login
  ├─ const user = req.session.user
  └─ Render dashboard with user info

// Logout - xóa session
GET /logout
  ├─ req.session.destroy()
  └─ Redirect /login
```

### 9. Service Layer - Business Logic

```javascript
// productService.js
searchProducts(filters = {}, page = 1, pageSize = 10) {
  const result = productRepository.getPaginatedProducts(
    page, 
    pageSize, 
    filters
  );
  
  // Enrich with business logic
  return {
    data: result.data.map(p => this.enrichProductData(p)),
    pagination: result.pagination
  };
}

enrichProductData(product) {
  return {
    ...product,
    inventoryStatus: this.getInventoryStatus(product.quantity),
    formattedPrice: this.formatPrice(product.price),
    statusColor: this.getStatusColor(product.quantity)
  };
}

getInventoryStatus(quantity) {
  if (quantity === 0) return 'Hết hàng';
  if (quantity < 5) return 'Sắp hết';
  return 'Còn hàng';
}
```

### 10. Controller Layer - HTTP Handling

```javascript
// productController.js
listProducts(req, res) {
  const page = parseInt(req.query.page) || 1;
  const filters = {
    categoryId: req.query.categoryId || null,
    minPrice: parseInt(req.query.minPrice) || 0,
    maxPrice: parseInt(req.query.maxPrice) || Infinity,
    keyword: req.query.keyword || ''
  };

  const result = productService.searchProducts(filters, page, 10);
  const categories = categoryService.getCategoriesWithStats();
  const stats = productService.getStatistics();

  res.render('products', {
    title: 'Product List',
    products: result.data,
    pagination: result.pagination,
    categories,
    stats,
    filters,
    isAdmin: req.session.user.role === 'admin'
  });
}

// POST - Create
create(req, res) {
  const { name, price, quantity, categoryId } = req.body;

  const result = productService.createProduct(
    name,
    parseFloat(price),
    parseInt(quantity),
    categoryId,
    req.session.user.userId  // Who created
  );

  if (!result.success) {
    return res.render('productForm', {
      message: result.message,
      messageType: 'danger'
    });
  }

  res.redirect(`/products/${result.product.id}`);
}

// DELETE
delete(req, res) {
  const result = productService.deleteProduct(
    req.params.id,
    req.session.user.userId
  );

  res.json(result);
}
```

### 11. Repository Pattern

```javascript
// productRepository.js
class ProductRepository {
  findById(productId) {
    return db.query('products', p => 
      p.id === productId && !p.isDeleted
    )[0];
  }

  create(name, price, quantity, categoryId, url_image) {
    const product = {
      id: uuidv4(),
      name,
      price,
      quantity,
      categoryId,
      url_image,
      isDeleted: false,
      createdAt: new Date().toISOString()
    };
    db.products.push(product);
    return product;
  }

  update(productId, updates) {
    const product = this.findById(productId);
    if (product) {
      Object.assign(product, updates);
    }
    return product;
  }

  delete(productId) {
    const product = this.findById(productId);
    if (product) {
      product.isDeleted = true;
    }
    return !!product;
  }
}

module.exports = new ProductRepository();
```

### 12. EJS Template Example

```html
<!-- products.ejs -->
<table class="table">
  <thead>
    <tr>
      <th>Name</th>
      <th>Price</th>
      <th>Stock</th>
      <th>Status</th>
      <th>Actions</th>
    </tr>
  </thead>
  <tbody>
    <% products.forEach(product => { %>
      <tr>
        <td><%= product.name %></td>
        <td><%= product.formattedPrice %></td>
        <td><%= product.quantity %></td>
        <td>
          <span class="badge bg-<%= product.statusColor %>">
            <%= product.inventoryStatus %>
          </span>
        </td>
        <td>
          <a href="/products/<%= product.id %>" class="btn btn-sm btn-info">View</a>
          <% if (isAdmin) { %>
            <a href="/products/<%= product.id %>/edit" class="btn btn-sm btn-warning">Edit</a>
            <button onclick="deleteProduct('<%= product.id %>')" class="btn btn-sm btn-danger">Delete</button>
          <% } %>
        </td>
      </tr>
    <% }); %>
  </tbody>
</table>

<script>
function deleteProduct(id) {
  if (confirm('Are you sure?')) {
    fetch('/products/' + id, { method: 'DELETE' })
      .then(r => r.json())
      .then(data => {
        alert(data.message);
        location.reload();
      });
  }
}
</script>
```

### 13. API Response Format

```javascript
// Success response
{
  success: true,
  message: "Sản phẩm được tạo thành công",
  product: {
    id: "uuid-123",
    name: "iPhone 15",
    price: 25000000,
    quantity: 10,
    inventoryStatus: "Còn hàng",
    formattedPrice: "25.000.000 ₫",
    createdAt: "2024-01-29T10:30:00Z"
  }
}

// Error response
{
  success: false,
  message: "Giá không hợp lệ"
}

// List with pagination
{
  success: true,
  data: [{...}, {...}],
  pagination: {
    currentPage: 1,
    pageSize: 10,
    totalProducts: 25,
    totalPages: 3,
    hasNextPage: true,
    hasPreviousPage: false
  }
}
```

### 14. Rate Inventory Status

```javascript
function displayInventoryAlert(product) {
  const { quantity, inventoryStatus } = product;
  
  if (quantity === 0) {
    return `
      <div class="alert alert-danger">
        <i class="bi bi-exclamation-triangle"></i> 
        Out of stock - Please order more
      </div>
    `;
  }
  
  if (quantity < 5) {
    return `
      <div class="alert alert-warning">
        <i class="bi bi-exclamation-circle"></i> 
        Low stock (${quantity} items left)
      </div>
    `;
  }
  
  return `
    <div class="alert alert-success">
      <i class="bi bi-check-circle"></i> 
      In stock (${quantity} items available)
    </div>
  `;
}
```

### 15. Date Formatting

```javascript
// In view
<%= new Date(product.createdAt).toLocaleDateString('vi-VN') %>
<!-- Output: 29/1/2024 -->

<%= new Date(product.createdAt).toLocaleString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
}) %>
<!-- Output: 29 tháng 1, 2024 10:30 -->

// In controller
function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}
```

---

## Cách chạy các API từ Postman/curl

### 1. Login
```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=admin&password=admin123"
```

### 2. Get Current User
```bash
curl -X GET http://localhost:3000/api/user \
  -H "Cookie: connect.sid=<session-id>"
```

### 3. List Products
```bash
curl -X GET "http://localhost:3000/products/api/list?page=1&categoryId=cat-123" \
  -H "Cookie: connect.sid=<session-id>"
```

### 4. Get Statistics
```bash
curl -X GET http://localhost:3000/products/api/stats \
  -H "Cookie: connect.sid=<session-id>"
```

### 5. Create Product
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "Cookie: connect.sid=<session-id>" \
  -d "name=iPhone 15&price=25000000&quantity=10&categoryId=cat-123"
```

### 6. Delete Product
```bash
curl -X DELETE http://localhost:3000/products/product-id-123 \
  -H "Cookie: connect.sid=<session-id>"
```

---

## Environment Setup

```bash
# Install dependencies
npm install

# Start server
npm start

# Dev with auto-reload
npm run dev

# Default port
PORT=3000
```

---

**Cập nhật**: 2024-01-29

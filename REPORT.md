# 📊 Báo cáo Bổ sung Lab 3 - Advanced Extension

## I. TỔNG QUAN DỰ ÁN

### Mục tiêu
Xây dựng hệ thống **quản lý e-commerce** hoàn chỉnh với các yêu cầu nâng cao:
- Quản lý người dùng với phân quyền
- CRUD sản phẩm & danh mục
- Tìm kiếm & lọc nâng cao
- Quản lý tồn kho
- Audit trail

### Công nghệ sử dụng
```
Backend: Node.js + Express
Database: In-memory Arrays (thay AWS DynamoDB)
Frontend: EJS + Bootstrap 5
Authentication: Session-based + bcryptjs
Utilities: UUID, body-parser
```

---

## II. SƠ ĐỒ QUAN HỆ BẢNG DỮ LIỆU

```
┌─────────────────────────────────────┐
│          Users Table                │
├─────────────────────────────────────┤
│ ⚙️  userId (PK)                     │
│ - username                          │
│ - password (bcrypt hash)            │
│ - role (admin | staff)              │
│ - createdAt                         │
└──────────────────┬──────────────────┘
                   │
                   │ (created_by)
                   ↓
┌──────────────────────────────────────┐
│    ProductLogs Table (Audit)         │
├──────────────────────────────────────┤
│ ⚙️  logId (PK)                       │
│ - productId (FK → Products)          │
│ - action (CREATE/UPDATE/DELETE)      │
│ - userId (FK → Users)                │
│ - time (ISO datetime)                │
└──────────────────────────────────────┘

┌─────────────────────────────────────┐
│    Categories Table                 │
├─────────────────────────────────────┤
│ ⚙️  categoryId (PK)                 │
│ - name                              │
│ - description                       │
└──────────────────┬──────────────────┘
                   │
                   │ (FK: categoryId)
                   ↓
┌──────────────────────────────────────┐
│      Products Table                  │
├──────────────────────────────────────┤
│ ⚙️  id (PK)                         │
│ - name                              │
│ - price (VND)                       │
│ - quantity                          │
│ - categoryId (FK → Categories)      │
│ - url_image                         │
│ - isDeleted (Soft Delete Flag)      │
│ - createdAt                         │
└──────────────────────────────────────┘
```

### Quan hệ dữ liệu:
- **Products ← FK → Categories**: Many-to-One (n:1)
- **ProductLogs ← FK → Products**: Many-to-One (n:1)
- **ProductLogs ← FK → Users**: Many-to-One (n:1)
- **Soft Delete**: Xóa không xóa database, chỉ đánh dấu `isDeleted = true`

---

## III. LUỒNG XỬ LÝ CHÍNH

### A. Luồng Đăng nhập

```
1. User truy cập /login
   ↓
2. GET /login
   ├─ authController.loginPage()
   └─ Render login.ejs
   ↓
3. User nhập username & password
   ↓
4. POST /login
   ├─ authController.login()
   │  ├─ Validate input
   │  └─ authService.login(username, password)
   │     ├─ userRepository.findByUsername()
   │     │  └─ db.query('users', ...)
   │     ├─ userRepository.verifyPassword()
   │     │  └─ bcryptjs.compareSync()
   │     └─ Return { success, user }
   ├─ Nếu thành công:
   │  ├─ req.session.user = user
   │  └─ Redirect /dashboard
   └─ Nếu thất bại:
      └─ Render login + error message
```

### B. Luồng Tạo sản phẩm (Admin only)

```
1. Admin click "Thêm sản phẩm"
   ↓
2. GET /products/create/form
   ├─ authMiddleware ✓ (check session)
   ├─ canEditProducts ✓ (check admin role)
   ├─ productController.createForm()
   │  ├─ categoryService.getAllCategories()
   │  └─ Render productForm.ejs
   ↓
3. Admin fill form & submit
   ↓
4. POST /products
   ├─ authMiddleware ✓
   ├─ canEditProducts ✓
   ├─ productController.create()
   │  ├─ Validate input
   │  ├─ Parse price, quantity
   │  └─ productService.createProduct()
   │     ├─ productRepository.createProduct()
   │     │  ├─ Generate UUID
   │     │  ├─ Create product object
   │     │  └─ db.products.push(product)
   │     ├─ productLogRepository.logProductCreation()
   │     │  ├─ db.log(productId, 'CREATE', userId)
   │     │  └─ db.productLogs.push(log)
   │     └─ Return { success, product }
   ├─ Enrich with inventory status
   └─ Redirect /products/:id
```

### C. Luồng Tìm kiếm sản phẩm

```
1. User điền filters:
   - keyword: "iPhone"
   - categoryId: "cat-123"
   - minPrice: 10000000
   - maxPrice: 30000000
   - page: 1
   ↓
2. GET /products?keyword=...&categoryId=...&minPrice=...&maxPrice=...&page=1
   ├─ authMiddleware ✓
   ├─ productController.listProducts()
   │  ├─ Parse query params
   │  ├─ productService.searchProducts(filters, page, pageSize)
   │  │  ├─ productRepository.getPaginatedProducts()
   │  │  │  ├─ advancedFilter() [*** USES SCAN - EXPENSIVE! **]
   │  │  │  │  ├─ db.scan('products', filterFn)
   │  │  │  │  ├─ Filter isDeleted = false
   │  │  │  │  ├─ Filter categoryId (if provided)
   │  │  │  │  ├─ Filter price range (minPrice, maxPrice)
   │  │  │  │  ├─ Filter name contains keyword
   │  │  │  │  └─ Return matching results
   │  │  │  ├─ Pagination calculation
   │  │  │  │  ├─ startIndex = (page - 1) * pageSize
   │  │  │  │  ├─ paginatedProducts = slice(startIndex, startIndex + pageSize)
   │  │  │  │  └─ totalPages = ceil(totalProducts / pageSize)
   │  │  │  └─ Return { data, pagination }
   │  │  ├─ Enrich each product with inventory status
   │  │  └─ Return { data, pagination, note }
   │  ├─ categoryService.getCategoriesWithStats()
   │  ├─ productService.getStatistics()
   │  └─ Render products.ejs with data
   ↓
3. Display:
   ├─ Product list with columns:
   │  ├─ Tên sản phẩm
   │  ├─ Danh mục (badge)
   │  ├─ Giá (formatted VND)
   │  ├─ Tồn kho
   │  ├─ Trạng thái (color-coded)
   │  └─ Hành động (xem, sửa, xóa)
   ├─ Pagination controls
   └─ Filter form for new search
```

**⚠️ LƯU Ý QUAN TRỌNG:**
- Tìm kiếm sử dụng **SCAN operation** (quét toàn bộ bảng)
- Chi phí: O(n) - phải kiểm tra TẤT CẢ sản phẩm
- Trong DynamoDB thực: ~2,500 RCU cho 10,000 items!
- **Giải pháp**: Dùng **Global Secondary Index (GSI)** → Query instead

---

## IV. SO SÁNH DynamoDB vs MySQL vs In-Memory Arrays

### 📊 Bảng so sánh chi tiết

| Tiêu chí | DynamoDB | MySQL | In-Memory Arrays |
|---------|----------|-------|-----------------|
| **Loại Database** | NoSQL | SQL | RAM-based |
| **Join** | ❌ Không | ✅ Có | ❌ Thủ công |
| **Consistency** | Eventually | ACID | In-process |
| **Scalability** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐ |
| **Độ trễ (latency)** | < 10ms | 1-50ms | < 1ms |
| **Chi phí** | Pay-per-request | Instance fixed | Miễn phí |
| **Data Persistence** | ✅ Permanent | ✅ Permanent | ❌ Volatile |
| **Concurrency** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐ |

### Query vs Scan (DynamoDB specific)

```
QUERY (Hiệu quả - O(k))
├─ Dùng Primary Key hoặc GSI
├─ Chi phí: RCU = |items_returned| / 4 KB
├─ VD Query: products by categoryId
│  └─ 100 items × 1 KB = 25 RCU
├─ Độ trễ: 1-50ms
└─ ⭐⭐⭐⭐⭐ Nên dùng

SCAN (Tốn kém - O(n))
├─ Quét TOÀN BỘ bảng
├─ Chi phí: RCU = |all_items| / 4 KB
├─ VD Scan: products search by name
│  └─ 10,000 items × 1 KB = 2,500 RCU ⚠️
├─ Độ trễ: 100-1000ms+
└─ ❌ Tránh dùng cho large tables
```

### Khi nào dùng gì?

```
✅ DynamoDB khi:
  - E-commerce lớn (1M+ items)
  - Cần auto-scale
  - Traffic cao (1000+ req/s)
  - Real-time data (IoT, gaming)
  - Budget có, cần managed service

✅ MySQL khi:
  - Data có quan hệ phức tạp (JOIN nhiều bảng)
  - Cần transaction ACID
  - Business logic yêu cầu consistency
  - Query analytics phức tạp
  - Startup (chi phí thấp)

✅ In-Memory Arrays khi:
  - Development & testing
  - Demo & prototyping
  - Dữ liệu nhỏ (< 1000 items)
  - Không cần persistence
```

---

## V. GIẢI THÍCH: Tại sao DynamoDB không JOIN?

### 1. Kiến trúc phân tán

```
DynamoDB là distributed database
├─ Dữ liệu chia nhỏ (partitioned) theo hash key
├─ Mỗi partition tách biệt
└─ → Không thể scan nhiều partitions để join

MySQL là single-machine (hoặc replicated)
├─ Dữ liệu tập trung
├─ Có index trên cả table
└─ → Có thể join dễ dàng
```

### 2. Model NoSQL vs SQL

```
SQL (Normalization)
├─ Users table: userId, name
├─ Orders table: orderId, userId, amount
│
SQL Query:
SELECT u.name, o.amount FROM users u
JOIN orders o ON u.userId = o.userId;

NoSQL (Denormalization)
├─ users:123: { userId, name, ... }
├─ orders: { orderId, userId, amount, userName, ... }
│
NoSQL Query:
// Phải query 2 lần:
users = db.get(userId)
orders = db.query(userId)
// Rồi join trong code
result = orders.map(o => ({...o, userName: users.name}))
```

### 3. Giải pháp trong DynamoDB

```
Option A: Denormalization (khuyến cáo)
├─ Lưu category name trong product
├─ Sản phẩm: { id, name, price, categoryName, ... }
├─ Ưu: 1 query
└─ Nhược: Update category → update tất cả products

Option B: Global Secondary Index (GSI)
├─ Tạo GSI trên categoryId
├─ Query GSI by categoryId + categoryName
├─ Ưu: Nhanh, không denormalize
└─ Nhược: Chi phí GSI

Option C: Application-side join (tôi xấu)
├─ Query products by categoryId
├─ Loop mỗi product, query categories
├─ Ưu: Flexible
└─ Nhược: N+1 queries, rất chậm
```

---

## VI. PHÂN QUYỀN & AUTHENTICATION

### Role-Based Access Control (RBAC)

```
┌─────────────────────────────────────┐
│       ADMIN Permissions             │
├─────────────────────────────────────┤
│ ✅ CRUD Products                    │
│ ✅ CRUD Categories                  │
│ ✅ View Dashboard & Statistics      │
│ ✅ View Audit Logs                  │
│ ✅ Manage Users (future)            │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│       STAFF Permissions             │
├─────────────────────────────────────┤
│ ✅ View Products                    │
│ ✅ View Categories                  │
│ ✅ Search & Filter                  │
│ ✅ View Dashboard (limited)         │
│ ❌ CANNOT Edit Products             │
│ ❌ CANNOT Delete Products           │
│ ❌ CANNOT Manage Categories         │
└─────────────────────────────────────┘
```

### Middleware kiểm tra quyền

```javascript
// In authMiddleware.js
if (!req.session.user) {
  return res.redirect('/login');
}
next();

// In rbacMiddleware.js
if (!authService.isAdmin(req.session.user)) {
  return res.status(403).render('error');
}
next();
```

---

## VII. SOFT DELETE & AUDIT TRAIL

### Soft Delete Pattern

```
Thay vì: DELETE FROM products WHERE id = '123';

Làm: UPDATE products SET isDeleted = true WHERE id = '123';

Lợi ích:
✅ Giữ dữ liệu lịch sử
✅ Khôi phục khi xóa nhầm
✅ Giữ nguyên audit trail & foreign keys
✅ Compliance (yêu cầu luật pháp)
```

### Audit Trail

```
ProductLogs table ghi:
├─ Khi CREATE sản phẩm
├─ Khi UPDATE sản phẩm
├─ Khi DELETE sản phẩm
│
Thông tin ghi:
├─ logId (UUID)
├─ productId (sản phẩm nào)
├─ action (CREATE/UPDATE/DELETE)
├─ userId (ai thực hiện)
└─ time (khi nào)

Ứng dụng:
├─ Xem lịch sử chỉnh sửa sản phẩm
├─ Theo dõi ai xóa cái gì
├─ Khôi phục dữ liệu bị xóa
└─ Compliance & security audit
```

---

## VIII. INVENTORY MANAGEMENT

### Trạng thái tồn kho

```
quantity = 0
  ↓
┌───────────────────────┐
│  🔴 Hết hàng          │
│  Status: out_of_stock │
│  Color: red (#dc3545) │
│  Action: Nhập hàng    │
└───────────────────────┘

0 < quantity < 5
  ↓
┌───────────────────────┐
│  🟡 Sắp hết           │
│  Status: low_stock    │
│  Color: yellow        │
│  Action: Cảnh báo     │
└───────────────────────┘

quantity >= 5
  ↓
┌───────────────────────┐
│  🟢 Còn hàng          │
│  Status: in_stock     │
│  Color: green         │
│  Action: Bình thường  │
└───────────────────────┘
```

### Xác định trạng thái

```javascript
getInventoryStatus(quantity) {
  if (quantity === 0) return '🔴 Hết hàng';
  if (quantity < 5) return '🟡 Sắp hết';
  return '🟢 Còn hàng';
}

getStatusColor(quantity) {
  if (quantity === 0) return 'danger';
  if (quantity < 5) return 'warning';
  return 'success';
}
```

---

## IX. KIẾN TRÚC SẠCH (CLEAN ARCHITECTURE)

### Tách lớp rõ ràng

```
Request
   ↓
┌──────────────┐
│   Routes     │ (Định tuyến)
└──────┬───────┘
       ↓
┌──────────────┐
│ Middlewares  │ (Auth, RBAC)
└──────┬───────┘
       ↓
┌──────────────┐
│ Controllers  │ (Xử lý HTTP request/response)
│ - authController.js
│ - productController.js
│ - categoryController.js
└──────┬───────┘
       ↓
┌──────────────────┐
│ Services (Logic) │ (Business logic)
│ - authService.js
│ - productService.js
│ - categoryService.js
└──────┬───────────┘
       ↓
┌──────────────────┐
│ Repositories     │ (Data access)
│ - userRepository.js
│ - productRepository.js
│ - categoryRepository.js
└──────┬───────────┘
       ↓
┌──────────────┐
│  Database    │ (In-memory arrays)
└──────────────┘
       ↓
Response

Lợi ích:
✅ Single Responsibility
✅ Dễ test (mock layers)
✅ Dễ maintain (change 1 layer)
✅ Reusable (share services)
✅ Clear separation of concerns
```

---

## X. FEATURES TRIỂN KHAI

### ✅ Core Features

| # | Feature | Status | Notes |
|---|---------|--------|-------|
| 1 | Login/Logout | ✅ | Session-based |
| 2 | RBAC (Admin/Staff) | ✅ | Role middleware |
| 3 | CRUD Products | ✅ | Soft delete |
| 4 | CRUD Categories | ✅ | No cascade delete |
| 5 | Search by name | ✅ | SCAN operation |
| 6 | Filter by category | ✅ | QUERY operation |
| 7 | Filter by price range | ✅ | SCAN operation |
| 8 | Pagination | ✅ | 10 items/page |
| 9 | Inventory status | ✅ | Color-coded |
| 10 | Audit logs | ✅ | ProductLogs table |

### 📋 Views (Templates)

| File | Purpose | Accessible |
|------|---------|-----------|
| login.ejs | Login page | Public |
| dashboard.ejs | Dashboard overview | Authenticated |
| products.ejs | Product list + filters | Authenticated |
| productDetail.ejs | Product detail | Authenticated |
| productForm.ejs | Add/Edit product form | Admin only |
| categories.ejs | Category list | Admin only |
| categoryForm.ejs | Add/Edit category form | Admin only |
| layout.ejs | Main layout | All pages |
| error.ejs | Error page | All |

---

## XI. ƯUTHUYẾT ĐIỂM & NHƯỢC ĐIỂM

### ✅ Ưu điểm mô hình NoSQL (DynamoDB)

| Ưu điểm | Giải thích |
|---------|-----------|
| **Horizontal Scalability** | Thêm servers, dữ liệu tự chia nhỏ |
| **High Performance** | Truy cập < 10ms, optimize cho reads |
| **Flexible Schema** | Không cần migration khi thay đổi fields |
| **Real-time capability** | Tốt cho streaming, live data |
| **JSON-native** | Lưu document/object trực tiếp |
| **Managed service** | AWS quản lý, không lo downtime |
| **Cost-effective (sometimes)** | Trả tiền theo dùng, không waste |

### ❌ Nhược điểm mô hình NoSQL

| Nhược điểm | Giải thích |
|-----------|-----------|
| **No JOINs** | Phải join code, phức tạp |
| **Data Duplication** | Denormalize → tốn space, update phức tạp |
| **Complex Queries** | Aggregate, analytics khó |
| **Eventually Consistent** | Dữ liệu có thể không nhất quán lúc đó |
| **Learning Curve** | Cách nghĩ khác so với SQL |
| **Cost overhead** | Có thể tốn hơn (scan expensive) |
| **Limited transactions** | Chỉ single-item transactions |

### 🆚 So sánh ngắn gọn

```
Chọn NoSQL (DynamoDB) khi:
✅ High traffic (1000+ req/s)
✅ Need horizontal scaling
✅ Real-time requirements
✅ Document-based data
✅ Can accept eventual consistency

Chọn SQL (MySQL) khi:
✅ Complex JOINs needed
✅ ACID transactions required
✅ Data strongly related
✅ Analytics queries
✅ Smaller scale (< 1M items)
```

---

## XII. CÔNG NGHỆ & STACK

```
Frontend
├─ EJS (Template Engine)
├─ Bootstrap 5 (CSS Framework)
└─ Bootstrap Icons

Backend
├─ Node.js (Runtime)
├─ Express.js (Web Framework)
├─ express-session (Session Management)
├─ bcryptjs (Password Hashing)
├─ uuid (UUID Generation)
└─ body-parser (Request Parsing)

Database
└─ In-memory Arrays (JSON objects)

Development
├─ nodemon (Auto-reload)
├─ npm (Package Manager)
└─ Git (Version Control)
```

---

## XIII. HƯỚNG PHÁT TRIỂN TƯƠNG LAI

### 🚀 Nâng cấp có thể

1. **Database thực**
   - MySQL/PostgreSQL (SQL)
   - MongoDB/DynamoDB (NoSQL)

2. **Authentication advanced**
   - JWT tokens
   - OAuth 2.0 (Google, GitHub login)
   - Two-factor authentication

3. **API security**
   - Rate limiting
   - CORS configuration
   - Input validation/sanitization
   - HTTPS/TLS

4. **Caching**
   - Redis cache
   - Browser caching
   - API response caching

5. **Search advanced**
   - Elasticsearch
   - Full-text search
   - Faceted search

6. **Messaging**
   - Email notifications
   - SMS alerts
   - Push notifications

7. **File upload**
   - S3/Cloud storage
   - Image optimization
   - Virus scanning

8. **Testing**
   - Unit tests (Jest)
   - Integration tests
   - E2E tests (Selenium, Cypress)

9. **Monitoring**
   - Application logs
   - Performance monitoring
   - Error tracking (Sentry)

10. **DevOps**
    - Docker containerization
    - CI/CD pipelines
    - Kubernetes deployment

---

## XIV. KẾT LUẬN

### Điểm nổi bật

✅ **Kiến trúc sạch**: MVC + Repository pattern  
✅ **Separation of concerns**: Controllers, Services, Repositories tách biệt  
✅ **Role-based access**: Admin vs Staff permissions  
✅ **Data integrity**: Soft delete, audit logs, foreign keys  
✅ **User experience**: Responsive UI, pagination, status indicators  
✅ **Database optimization**: Query vs Scan awareness  

### Thích hợp cho

🎓 **Học tập**: Node.js, Express, MVC architecture  
🎓 **Thực hành**: Phân quyền, authentication, business logic  
🎓 **Hiểu DynamoDB**: Query vs Scan cost, NoSQL design patterns  
🎓 **Mini e-commerce**: Prototype system hoàn chỉnh  

### Không nên dùng production

❌ **In-memory storage**: Mất dữ liệu khi restart  
❌ **Single server**: Không horizontal scaling  
❌ **Bảo mật nhẹ**: Thiếu HTTPS, rate limiting, etc.  
❌ **Không clustering**: Chỉ hoạt động trên 1 process  

---

## TÀI LIỆU THAM KHẢO

1. **Express.js**: https://expressjs.com
2. **EJS**: https://ejs.co
3. **bcryptjs**: https://github.com/dcodeIO/bcrypt.js
4. **AWS DynamoDB Design**: https://docs.aws.amazon.com/amazondynamodb
5. **NoSQL Patterns**: https://nosql-patterns.org

---

**Ngày cập nhật**: 2024-01-29  
**Phiên bản**: 1.0.0  
**Tác giả**: Lab 04 - Advanced Extension Group

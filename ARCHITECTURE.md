# ARCHITECTURE & IMPLEMENTATION DETAILS

## 📐 Sơ đồ quan hệ bảng

```
┌─────────────────────────────────────┐
│          Users Table                │
├─────────────────────────────────────┤
│ userId (PK)                         │
│ username                            │
│ password (hashed)                   │
│ role (admin | staff)                │
│ createdAt                           │
└──────────────────┬──────────────────┘
                   │
                   │ createdBy
                   ↓
┌─────────────────────────────────────┐
│      ProductLogs Table              │
├─────────────────────────────────────┤
│ logId (PK)                          │
│ productId (FK → Products)           │
│ action (CREATE/UPDATE/DELETE)       │
│ userId (FK → Users)                 │
│ time                                │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│    Categories Table                 │
├─────────────────────────────────────┤
│ categoryId (PK)                     │
│ name                                │
│ description                         │
└──────────────────┬──────────────────┘
                   │
                   │ FK
                   ↓
┌─────────────────────────────────────┐
│      Products Table                 │
├─────────────────────────────────────┤
│ id (PK)                             │
│ name                                │
│ price                               │
│ quantity                            │
│ categoryId (FK → Categories)        │
│ url_image                           │
│ isDeleted (Soft Delete Flag)        │
│ createdAt                           │
└─────────────────────────────────────┘
```

**Quan hệ:**
- Products **n** ↔ **1** Categories (Many-to-One)
- ProductLogs **n** ↔ **1** Users (Many-to-One)
- ProductLogs **n** ↔ **1** Products (Many-to-One)
- Products không xóa khi Category bị xóa ✓

---

## 🔄 Luồng xử lý chi tiết

### A. Luồng Đăng nhập

```
┌─────────────────────────────────────────────┐
│  User truy cập http://localhost:3000        │
│  → Redirect /login                          │
└────────────────────┬────────────────────────┘
                     ↓
┌─────────────────────────────────────────────┐
│  GET /login                                 │
│  authController.loginPage()                 │
│  → Render login.ejs                         │
└────────────────────┬────────────────────────┘
                     ↓
┌─────────────────────────────────────────────┐
│  User nhập username & password              │
│  Submit form                                │
└────────────────────┬────────────────────────┘
                     ↓
┌─────────────────────────────────────────────┐
│  POST /login                                │
│  authController.login()                     │
│  ├─ Validate input                          │
│  └─ Call authService.login()                │
└────────────────────┬────────────────────────┘
                     ↓
┌─────────────────────────────────────────────┐
│  authService.login(username, password)      │
│  ├─ userRepository.findByUsername()         │
│  │  └─ db.query('users', ...)               │
│  ├─ userRepository.verifyPassword()         │
│  │  └─ bcryptjs.compareSync()               │
│  └─ Return { success, user }                │
└────────────────────┬────────────────────────┘
                     ↓
             ┌───────┴────────┐
             ↓                ↓
      ✓ Thành công    ✗ Thất bại
             │                │
             ↓                ↓
    req.session.user    Render login
    Redirect /dashboard  + error message
```

### B. Luồng Tạo sản phẩm

```
┌──────────────────────────────────────┐
│  Admin click "Thêm sản phẩm"         │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│  GET /products/create/form            │
│  canEditProducts middleware            │
│  → Check admin role ✓                 │
│  productController.createForm()       │
│  → Fetch categories                   │
│  → Render productForm.ejs             │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│  Admin fill form & submit             │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│  POST /products                       │
│  canEditProducts middleware ✓         │
│  productController.create()           │
│  ├─ Validate input                    │
│  ├─ Parse price, quantity to numbers  │
│  └─ Call productService.createProduct │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│  productService.createProduct()       │
│  ├─ Validate (name, price, category) │
│  ├─ productRepository.createProduct() │
│  │  └─ Generate UUID                  │
│  │  └─ Add to db.products array       │
│  ├─ productLogRepository.log()        │
│  │  ├─ db.log(productId, CREATE)      │
│  │  └─ Add to db.productLogs          │
│  └─ Return { success, product }       │
└────────────┬─────────────────────────┘
             ↓
             ✓
             │
    Redirect /products/:id
    → productDetail.ejs
```

### C. Luồng Tìm kiếm sản phẩm

```
┌──────────────────────────────────────┐
│  User nhập filters:                  │
│  - keyword: "iPhone"                 │
│  - categoryId: "phone-cat-id"        │
│  - minPrice: 10000000               │
│  - maxPrice: 30000000               │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│  GET /products?keyword=iPhone&...     │
│  authMiddleware ✓                     │
│  productController.listProducts()     │
│  ├─ Parse query params                │
│  ├─ Get page number                   │
│  └─ productService.searchProducts()   │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│  productService.searchProducts()      │
│  ├─ productRepository.                │
│  │  getPaginatedProducts()            │
│  └─ Enrich with inventory status      │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│  productRepository.getPaginatedProducts│
│  └─ advancedFilter()                  │
│     ├─ db.scan('products', filter)    │
│     ├─ Filter isDeleted = false       │
│     ├─ Filter categoryId              │
│     ├─ Filter price range             │
│     ├─ Filter name (contains)         │
│     └─ Return all matching            │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│  Thực hiện SCAN (⚠️ Tốn chi phí!)    │
│  - Quét TẤT CẢ products              │
│  - Áp dụng filter từng item           │
│  - Trả về matching results            │
│                                       │
│  💡 Cải thiện: Dùng GSI index        │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│  Phân trang (page 1, pageSize 10)     │
│  ├─ totalProducts = 25                │
│  ├─ totalPages = 3                    │
│  ├─ startIndex = 0                    │
│  └─ Return items [0:10]               │
└────────────┬─────────────────────────┘
             ↓
┌──────────────────────────────────────┐
│  Render products.ejs                  │
│  ├─ Hiển thị danh sách                │
│  ├─ Pagination controls               │
│  └─ Filter form                       │
└──────────────────────────────────────┘
```

---

## 🔐 Quá trình xác thực mật khẩu

```
┌────────────────────────────────┐
│  Đăng ký: register()           │
├────────────────────────────────┤
│  plainPassword = "admin123"    │
│           ↓                    │
│  bcryptjs.genSaltSync(10)      │
│  → salt = "$2a$10$..."        │
│           ↓                    │
│  bcryptjs.hashSync(pwd, salt)  │
│  → hash = "$2a$10$XXXX..."    │
│           ↓                    │
│  Lưu vào database              │
│  users[0].password = hash      │
└────────────────────────────────┘

┌────────────────────────────────┐
│  Đăng nhập: login()            │
├────────────────────────────────┤
│  plainPassword = "admin123"    │
│  storedHash = "$2a$10$XXXX..."│
│           ↓                    │
│  bcryptjs.compareSync(         │
│    plainPassword,              │
│    storedHash                  │
│  )                             │
│           ↓                    │
│    ┌──────┴──────┐             │
│    ↓             ↓             │
│   TRUE        FALSE            │
│    │             │             │
│  ✓ OK      ✗ Wrong password    │
└────────────────────────────────┘
```

---

## 📊 Query vs Scan - Chi phí DynamoDB

```
QUERY (Hiệu quả)
├─ Dùng Primary Key hoặc GSI
├─ Chi phí: RCU = items trả về / 4 KB
├─ VD: 100 items → 25 RCU (nếu < 4KB/item)
└─ Nhanh: 1-50ms

SCAN (Tốn kém)
├─ Quét TOÀN BỘ bảng
├─ Chi phí: RCU = all items / 4 KB
├─ VD: 1 triệu items → 250.000 RCU! 💸
└─ Chậm: 100-1000ms+

Ví dụ bảng 10.000 sản phẩm:
  Query by categoryId: ~100 RCU
  Scan (search by name): ~2.500 RCU ❌
  
→ 25 lần tốn kém hơn!
```

---

## 🗑️ Soft Delete vs Hard Delete

```
┌─────────────────────────────────┐
│  HARD DELETE (Xóa thực)         │
├─────────────────────────────────┤
│  db.products.splice(index, 1)   │
│  ├─ ✓ Tiết kiệm space          │
│  ├─ ✗ Mất dữ liệu              │
│  ├─ ✗ Mất audit trail          │
│  └─ ✗ Không khôi phục được      │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│  SOFT DELETE (Đánh dấu)         │
├─────────────────────────────────┤
│  product.isDeleted = true       │
│  ├─ ✓ Giữ dữ liệu              │
│  ├─ ✓ Giữ audit trail          │
│  ├─ ✓ Có thể khôi phục         │
│  └─ ✗ Chiếm space (nhỏ)        │
└─────────────────────────────────┘

Sử dụng trong project:
├─ Xóa sản phẩm: SOFT DELETE
├─ Audit logs: Giữ mãi mãi
└─ Khôi phục: productService.restoreProduct()
```

---

## 📑 Repository Pattern

```javascript
// Lợi ích của Repository Pattern
├─ ✓ Tách biệt data access logic
├─ ✓ Dễ test (mock repository)
├─ ✓ Dễ thay đổi database (replace repository)
├─ ✓ Reusable (chia sẻ giữa services)
└─ ✓ Single Responsibility Principle

// Cấu trúc
Repository
├─ findById()         → Query by ID
├─ findAll()          → Scan all
├─ create()           → Insert
├─ update()           → Update
├─ delete()           → Delete (soft)
└─ advancedFilter()   → Complex queries
```

---

## 🏪 Trạng thái tồn kho

```javascript
Tồn kho (Quantity)    Trạng thái           Màu     Hành động
─────────────────────────────────────────────────────────
quantity = 0          🔴 Hết hàng          danger  Nhập hàng
0 < qty < 5          🟡 Sắp hết           warning Cảnh báo
quantity >= 5         🟢 Còn hàng          success Bình thường
```

---

## 💾 In-memory vs Persistent Storage

```
In-Memory Arrays (Dự án hiện tại)
├─ Nhanh: Truy cập O(1-n)
├─ Mất dữ liệu khi restart
├─ Tốt cho: Testing, demo, development
└─ Dữ liệu giới hạn bởi RAM

MySQL
├─ Dữ liệu lưu trữ lâu dài
├─ Hỗ trợ JOIN, transaction
├─ Tốt cho: Business logic phức tạp
└─ Chậm hơn (disk I/O)

DynamoDB
├─ NoSQL, siêu nhanh
├─ Không JOIN, cần denormalize
├─ Tốt cho: High-traffic, real-time
└─ Tốn chi phí
```

---

## 🔗 Kiến trúc 3-layer

```
      ┌──────────────┐
      │   Routes     │ (authRoutes, productRoutes, ...)
      └──────┬───────┘
             │
      ┌──────▼──────────┐
      │  Middlewares    │ (authMiddleware, rbacMiddleware)
      └──────┬──────────┘
             │
      ┌──────▼────────────┐
      │  Controllers      │ (authController, productController, ...)
      └──────┬────────────┘
             │
      ┌──────▼──────────┐
      │  Services       │ (authService, productService, ...)
      │  (Business      │
      │   Logic)        │
      └──────┬──────────┘
             │
      ┌──────▼─────────────┐
      │  Repositories      │ (userRepository, productRepository, ...)
      │  (Data Access)     │
      └──────┬─────────────┘
             │
      ┌──────▼──────────┐
      │  Database       │ (In-memory Arrays)
      └─────────────────┘

Lợi ích:
✓ Separation of Concerns
✓ Testability
✓ Maintainability
✓ Reusability
✓ Scalability
```

---

## 🎯 Yêu cầu bài tập được thực hiện

### ✅ Phần I: Mở rộng Database
- [x] Bảng Users (userId, username, password hash, role, createdAt)
- [x] Bảng Categories (categoryId, name, description)
- [x] Bảng Products mở rộng (categoryId, soft delete, createdAt)
- [x] Bảng ProductLogs (logId, productId, action, userId, time)

### ✅ Phần II: Mở rộng Chức năng
- [x] Đăng nhập & phân quyền (admin/staff)
- [x] Quản lý danh mục CRUD
- [x] Tìm kiếm & lọc (name, category, price)
- [x] Phân trang danh sách
- [x] Quản lý tồn kho (trạng thái & cảnh báo)
- [x] Lịch sử thao tác (audit logs)

### ✅ Phần III: Kiến trúc
- [x] Controllers
- [x] Services
- [x] Repositories
- [x] Middlewares

### ✅ Phần IV: Báo cáo
- [x] Sơ đồ quan hệ bảng (xem phía trên)
- [x] Luồng xử lý (đăng nhập, thêm sản phẩm)
- [x] So sánh DynamoDB vs MySQL vs In-Memory
- [x] Nhận xét ưu/nhược điểm (xem below)

---

## 📈 Ưu & Nhược điểm mô hình NoSQL

### Ưu điểm NoSQL

| Ưu điểm | Giải thích |
|---------|-----------|
| **Scalability** | Dễ dàng scale horizontally (add servers) |
| **Performance** | Truy cập nhanh, tối ưu cho read/write |
| **Flexibility** | Lược đồ linh hoạt, không cần migration |
| **Real-time** | Tốt cho streaming, real-time data |
| **JSON-native** | Lưu object/document trực tiếp |

### Nhược điểm NoSQL

| Nhược điểm | Giải thích |
|-----------|-----------|
| **No JOIN** | Phải join ở application layer |
| **Data Duplication** | Cần denormalize (tốn space) |
| **Complex Queries** | Khó thực hiện aggregate, analytics |
| **Consistency** | Eventually consistent (có delay) |
| **Learning Curve** | Cách nghĩ khác so với SQL |

### Khi nào dùng NoSQL?
```
✓ Real-time applications (chat, notification)
✓ IoT data (sensor, log data)
✓ Social media (feeds, comments)
✓ Gaming (leaderboards, game state)
✓ High-traffic websites
✓ Big data analytics
✓ Content management

✗ Không dùng khi:
  - Cần transaction ACID
  - Data có quan hệ phức tạp
  - Cần JOIN nhiều table
  - Business logic yêu cầu consistency
```

---

## 📌 Kết luận

Bài tập này minh họa:

1. **Kiến trúc MVC sạch sẽ**: Controllers, Services, Repositories tách biệt
2. **NoSQL data modeling**: Không có JOIN, cần denormalize hoặc application join
3. **Authentication & Authorization**: Session-based + Role-based access control
4. **Soft delete & audit trail**: Giữ lịch sử, dễ khôi phục
5. **Query optimization**: Query (nhanh) vs Scan (chậm)
6. **Inventory management**: Status tracking + visual feedback

Phù hợp cho e-commerce vừa (100-10k sản phẩm), nếu lớn hơn cần real database + caching.

---

**Cập nhật lần cuối**: 2024-01-29

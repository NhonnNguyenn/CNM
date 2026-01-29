# E-Commerce Management System - Lab 04 (Advanced Extension)

## 📋 Tổng quan

Đây là hệ thống quản lý e-commerce được xây dựng bằng **Node.js + Express** với **in-memory arrays thay vì AWS DynamoDB**. Dự án này triển khai các yêu cầu nâng cao bao gồm:

- ✅ Quản lý người dùng với phân quyền (Admin/Staff)
- ✅ Quản lý sản phẩm (CRUD) với soft delete
- ✅ Quản lý danh mục (CRUD)
- ✅ Tìm kiếm & lọc sản phẩm (Query vs Scan)
- ✅ Quản lý tồn kho với cảnh báo
- ✅ Audit log (ghi lịch sử thao tác)
- ✅ Session-based authentication
- ✅ Kiến trúc MVC sạch sẽ

---

## 🏗️ Kiến trúc hệ thống

```
Lab_04/
├── src/
│   ├── controllers/        # Xử lý request từ client
│   ├── services/          # Business logic
│   ├── repositories/      # Data access layer
│   ├── middlewares/       # Auth & RBAC
│   ├── models/           # Database models
│   └── routes/           # API endpoints
├── views/                # EJS templates
├── public/               # Static files
├── server.js            # Entry point
└── package.json         # Dependencies
```

### Tầng kiến trúc

```
Request
   ↓
Routes (authRoutes, productRoutes, ...)
   ↓
Middlewares (authMiddleware, rbacMiddleware)
   ↓
Controllers (authController, productController, ...)
   ↓
Services (authService, productService, ...)
   ↓
Repositories (userRepository, productRepository, ...)
   ↓
Database (In-memory Arrays)
   ↓
Response
```

---

## 🗄️ Mô hình dữ liệu

### Bảng Users
```javascript
{
  userId: String,          // UUID
  username: String,        // Tên đăng nhập
  password: String,        // Hash bcrypt
  role: String,           // admin | staff
  createdAt: String       // ISO date
}
```

### Bảng Categories
```javascript
{
  categoryId: String,      // UUID
  name: String,           // Tên danh mục
  description: String     // Mô tả
}
```

### Bảng Products
```javascript
{
  id: String,             // UUID
  name: String,           // Tên sản phẩm
  price: Number,          // Giá (VND)
  quantity: Number,       // Tồn kho
  categoryId: String,     // FK -> Categories
  url_image: String,      // Đường dẫn ảnh
  isDeleted: Boolean,     // Soft delete flag
  createdAt: String       // ISO date
}
```

### Bảng ProductLogs (Audit Trail)
```javascript
{
  logId: String,          // UUID
  productId: String,      // FK -> Products
  action: String,         // CREATE | UPDATE | DELETE
  userId: String,         // FK -> Users
  time: String            // ISO date
}
```

---

## 🔐 Phân quyền (RBAC)

### Quyền Admin
- ✅ CRUD Sản phẩm
- ✅ CRUD Danh mục
- ✅ Xem Dashboard
- ✅ Xem Audit logs

### Quyền Staff
- ✅ Xem danh sách sản phẩm
- ✅ Xem chi tiết sản phẩm
- ✅ Xem danh sách danh mục
- ❌ Không thể chỉnh sửa/xóa

---

## 🔍 Query vs Scan

### Query Pattern (Hiệu quả)
```javascript
// Tìm sản phẩm theo categoryId
db.query('products', p => 
  p.categoryId === categoryId && !p.isDeleted
)
// Time: O(n) nhưng chỉ scan các records cần thiết
```

### Scan Pattern (Tốn kém)
```javascript
// Tìm kiếm theo tên (full-text search)
db.scan('products', p => 
  !p.isDeleted && p.name.toLowerCase().includes(keyword)
)
// Time: O(n) - phải scan TẤT CẢ records
```

### Giải thích DynamoDB
- **Query**: Dùng Primary Key hoặc Global Secondary Index
  - Chi phí: Theo số items trả về
  - Hiệu suất: Rất nhanh

- **Scan**: Quét toàn bộ bảng
  - Chi phí: Tính theo đơn vị capacity (tốn kém!)
  - Hiệu suất: Chậm với dữ liệu lớn

**Khuyến cáo**: Trong production, dùng **Global Secondary Index (GSI)** cho tìm kiếm text

---

## 🚀 Cài đặt & Chạy

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Khởi động server
```bash
npm start
```

Hoặc chạy trong chế độ development (auto-reload):
```bash
npm run dev
```

### 3. Truy cập ứng dụng
```
http://localhost:3000
```

### 4. Đăng nhập

**Admin Account:**
- Username: `admin`
- Password: `admin123`

**Staff Account:**
- Username: `staff`
- Password: `staff123`

---

## 📊 Các tính năng

### 1. Authentication & Authorization
- ✅ Session-based login
- ✅ Password hashing (bcryptjs)
- ✅ Role-based access control

### 2. Quản lý sản phẩm
- ✅ Create: Thêm sản phẩm mới
- ✅ Read: Xem danh sách, chi tiết sản phẩm
- ✅ Update: Chỉnh sửa thông tin sản phẩm
- ✅ Delete: Xóa mềm (soft delete)
- ✅ Restore: Khôi phục sản phẩm đã xóa

### 3. Quản lý danh mục
- ✅ Tạo/chỉnh sửa/xóa danh mục
- ✅ Business Rule: Xóa danh mục không xóa sản phẩm

### 4. Tìm kiếm & Lọc
- ✅ Tìm theo tên sản phẩm
- ✅ Lọc theo danh mục
- ✅ Lọc theo khoảng giá
- ✅ Phân trang (10 item/trang)

### 5. Quản lý tồn kho
- ✅ Hiển thị trạng thái: Còn hàng / Sắp hết / Hết hàng
- ✅ Cảnh báo trực quan (màu sắc)
- ✅ Tự động cập nhật số lượng

### 6. Audit Log
- ✅ Ghi lại mọi thao tác CRUD
- ✅ Lưu thông tin: action, user, thời gian
- ✅ Xem lịch sử hoạt động

### 7. Dashboard
- ✅ Thống kê tổng quan
- ✅ Danh sách danh mục
- ✅ Sản phẩm mới nhất
- ✅ Hoạt động gần đây

---

## 🗂️ Route Map

### Authentication
```
GET  /login              - Trang đăng nhập
POST /login              - Xử lý đăng nhập
GET  /logout             - Đăng xuất
```

### Dashboard
```
GET  /dashboard          - Trang chủ
```

### Products
```
GET    /products                 - Danh sách sản phẩm
GET    /products/api/list        - API danh sách (JSON)
GET    /products/api/stats       - API thống kê
GET    /products/:id             - Chi tiết sản phẩm
GET    /products/create/form     - Form thêm sản phẩm (admin)
POST   /products                 - Tạo sản phẩm (admin)
GET    /products/:id/edit        - Form sửa sản phẩm (admin)
PUT    /products/:id             - Cập nhật sản phẩm (admin)
DELETE /products/:id             - Xóa sản phẩm (admin)
```

### Categories
```
GET    /categories              - Danh sách danh mục
GET    /categories/api/list     - API danh mục (JSON)
GET    /categories/create/form  - Form thêm danh mục (admin)
POST   /categories              - Tạo danh mục (admin)
GET    /categories/:id/edit     - Form sửa danh mục (admin)
PUT    /categories/:id          - Cập nhật danh mục (admin)
DELETE /categories/:id          - Xóa danh mục (admin)
```

---

## 📝 So sánh DynamoDB vs MySQL vs In-Memory Arrays

| Tiêu chí | DynamoDB | MySQL | In-Memory Arrays |
|---------|----------|-------|-----------------|
| **Loại** | NoSQL | SQL | Không |
| **Khả năng Join** | Không (chỉ Query/Scan) | Có (JOIN) | Thủ công |
| **Chi phí** | Pay-per-request | Instance fixed | Miễn phí |
| **Scalability** | Rất cao (elastic) | Có giới hạn | Giới hạn RAM |
| **Data Persistence** | Có (AWS) | Có (Disk) | Không (in-memory) |
| **Performance** | Rất nhanh (indexed) | Nhanh | Rất nhanh (RAM) |
| **Độ phức tạp Join** | Cao (denormalized) | Thấp | Cao |

### Khi nào dùng?
- **DynamoDB**: E-commerce lớn, high traffic, cần auto-scale
- **MySQL**: Dữ liệu quan hệ, cần JOIN phức tạp
- **In-Memory Arrays**: Prototyping, testing, demo (như bài này)

---

## 🎯 Mô tả luồng xử lý chính

### 1. Luồng Đăng nhập

```
User nhập credentials
    ↓
POST /login
    ↓
AuthController.login()
    ↓
AuthService.login()
    ↓
UserRepository.findByUsername()
    ↓
Verify password (bcryptjs)
    ↓
Tạo session (req.session.user)
    ↓
Redirect /dashboard
```

### 2. Luồng Tạo sản phẩm

```
Admin tương tác UI
    ↓
GET /products/create/form
    ↓
ProductController.createForm()
    ↓
Render form với categories
    ↓
POST /products
    ↓
ProductController.create()
    ↓
ProductService.createProduct()
    ↓
ProductRepository.createProduct()
    ↓
ProductLogRepository.logProductCreation()
    ↓
Redirect /products/:id
```

### 3. Luồng Tìm kiếm sản phẩm

```
User nhập criteria
    ↓
GET /products?keyword=...&categoryId=...&minPrice=...&maxPrice=...
    ↓
ProductController.listProducts()
    ↓
ProductService.searchProducts()
    ↓
ProductRepository.advancedFilter()
    ↓
db.scan() - Full table scan (EXPENSIVE!)
    ↓
Lọc theo filters
    ↓
Phân trang (page, pageSize)
    ↓
Render danh sách
```

---

## ⚠️ Giải thích tại sao không JOIN trong DynamoDB

### Vấn đề DynamoDB

DynamoDB là **NoSQL database** không hỗ trợ JOIN như SQL:

```sql
-- MySQL (có thể làm dễ dàng)
SELECT p.*, c.name FROM products p
JOIN categories c ON p.categoryId = c.categoryId
WHERE c.name = 'Điện thoại';
```

```javascript
// DynamoDB - KHÔNG THể làm như vậy!
// Phải thực hiện 2 query:

// 1. Query categories by name
const categories = db.query('categories', 
  c => c.name === 'Điện thoại'
);

// 2. Query products by categoryId
const products = db.query('products',
  p => categories.some(c => c.categoryId === p.categoryId)
);
```

### Giải pháp trong DynamoDB
1. **Denormalization**: Lưu thông tin category trong product
2. **Global Secondary Index (GSI)**: Tạo chỉ mục thứ cấp
3. **Query + Application Join**: Query 2 bảng riêng, join trong code

---

## 💾 Soft Delete Pattern

### Lợi ích
- ✅ Giữ dữ liệu lịch sử
- ✅ Khôi phục dữ liệu nếu xóa nhầm
- ✅ Giữ nguyên Audit trail

### Cách hoạt động
```javascript
// Xóa: Không phải xóa thực, chỉ đánh dấu
product.isDeleted = true;

// Lấy: Luôn filter isDeleted = false
db.query('products', p => !p.isDeleted)
```

---

## 🔐 Bảo mật

### Đã triển khai
- ✅ Password hashing (bcryptjs)
- ✅ Session-based auth
- ✅ Role-based access control
- ✅ CSRF protection (form tokens)

### Chưa triển khai (bonus)
- ⏳ JWT tokens
- ⏳ API rate limiting
- ⏳ Input validation/sanitization

---

## 📌 Lưu ý

1. **In-memory storage**: Dữ liệu bị mất khi restart server
2. **Single server**: Không thể chạy trên multiple instances
3. **Demo purposes**: Để sử dụng thực tế, dùng database thực (MySQL, DynamoDB)
4. **Password default**: `admin123` và `staff123` không an toàn

---

## 📚 Stack công nghệ

- **Runtime**: Node.js
- **Framework**: Express.js
- **Template Engine**: EJS
- **Authentication**: bcryptjs, express-session
- **Database**: In-memory Arrays
- **CSS Framework**: Bootstrap 5
- **Icons**: Bootstrap Icons

---

## 🎓 Kết luận

Dự án này minh họa:
1. ✅ Kiến trúc MVC sạch sẽ với separation of concerns
2. ✅ Các design patterns: Repository, Service, Controller
3. ✅ Middleware-based authentication & authorization
4. ✅ NoSQL data modeling (Query vs Scan)
5. ✅ Soft delete & audit logging
6. ✅ Inventory management & status tracking

Phù hợp cho:
- 🎯 Học tập Node.js + Express
- 🎯 Hiểu về DynamoDB & NoSQL
- 🎯 Thiết kế hệ thống e-commerce
- 🎯 Phân quyền & authentication

---

**Tác giả**: Lab 04 - Advanced Extension  
**Năm**: 2024  
**Giấy phép**: MIT

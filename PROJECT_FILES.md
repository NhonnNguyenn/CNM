# 📦 Project Structure & File Inventory

## 🎯 Tổng kết dự án

**Dự án**: Advanced E-Commerce Management System (Lab 04)  
**Ngôn ngữ**: JavaScript (Node.js)  
**Framework**: Express.js  
**Database**: In-memory Arrays (thay AWS DynamoDB)  
**Ngày tạo**: 2024-01-29  

---

## 📁 Cấu trúc thư mục đầy đủ

```
Lab_04/
│
├── 📄 Core Files
│   ├── server.js                    # Entry point - Express server
│   ├── package.json                 # Dependencies & scripts
│   ├── .gitignore                   # Git ignore file
│
├── 📚 Documentation
│   ├── README.md                    # Main documentation
│   ├── ARCHITECTURE.md              # Design patterns & diagrams
│   ├── QUICKSTART.md                # Quick start guide
│   ├── REPORT.md                    # Complete report
│   ├── EXAMPLES.md                  # Code examples
│   └── PROJECT_FILES.md             # This file
│
├── 🔧 src/
│   │
│   ├── models/
│   │   └── database.js              # In-memory database (Users, Products, Categories, Logs)
│   │
│   ├── repositories/                # Data Access Layer
│   │   ├── userRepository.js        # User CRUD + password verification
│   │   ├── productRepository.js     # Product CRUD + filtering + pagination
│   │   ├── categoryRepository.js    # Category CRUD
│   │   └── productLogRepository.js  # Audit logs
│   │
│   ├── services/                    # Business Logic Layer
│   │   ├── authService.js           # Login, register, role checking
│   │   ├── productService.js        # Product business logic + inventory
│   │   └── categoryService.js       # Category business logic
│   │
│   ├── controllers/                 # Request Handlers
│   │   ├── authController.js        # Login/logout
│   │   ├── productController.js     # Product CRUD endpoints
│   │   ├── categoryController.js    # Category CRUD endpoints
│   │   └── dashboardController.js   # Dashboard overview
│   │
│   ├── middlewares/                 # Custom Middlewares
│   │   ├── authMiddleware.js        # Check authentication
│   │   └── rbacMiddleware.js        # Check role-based access
│   │
│   └── routes/                      # API Routes
│       ├── authRoutes.js            # /login, /logout
│       ├── productRoutes.js         # /products endpoints
│       ├── categoryRoutes.js        # /categories endpoints
│       └── dashboardRoutes.js       # /dashboard endpoint
│
├── 🎨 views/                        # EJS Templates
│   ├── layout.ejs                   # Main layout (header, nav, footer)
│   ├── login.ejs                    # Login page
│   ├── dashboard.ejs                # Dashboard (stats, products, logs)
│   ├── products.ejs                 # Product list with filters
│   ├── productDetail.ejs            # Single product detail page
│   ├── productForm.ejs              # Add/Edit product form
│   ├── categories.ejs               # Category list (admin)
│   ├── categoryForm.ejs             # Add/Edit category form (admin)
│   └── error.ejs                    # Error page
│
└── 📦 public/                       # Static files (empty - ready for CSS, JS, images)
    └── (images, stylesheets, etc.)
```

---

## 📋 Chi tiết các file

### Core Application

| File | Mục đích | Lines | Status |
|------|---------|-------|--------|
| **server.js** | Express app setup, routing, middleware | ~80 | ✅ |
| **package.json** | Dependencies, scripts | ~30 | ✅ |

### Data Layer (src/models/)

| File | Mục đích | Lines | Status |
|------|---------|-------|--------|
| **database.js** | 4 tables (Users, Categories, Products, Logs) | ~120 | ✅ |

### Repositories (src/repositories/)

| File | Mục đích | CRUD | Lines | Status |
|------|---------|------|-------|--------|
| **userRepository.js** | User data access | ✅ | ~80 | ✅ |
| **productRepository.js** | Product CRUD + filter + pagination | ✅ | ~150 | ✅ |
| **categoryRepository.js** | Category CRUD | ✅ | ~70 | ✅ |
| **productLogRepository.js** | Audit trail queries | ✅ | ~60 | ✅ |

### Services (src/services/)

| File | Mục đích | Logic | Lines | Status |
|------|---------|-------|-------|--------|
| **authService.js** | Login, register, auth checks | ✅ | ~80 | ✅ |
| **productService.js** | Product logic + inventory status | ✅ | ~150 | ✅ |
| **categoryService.js** | Category logic + stats | ✅ | ~70 | ✅ |

### Controllers (src/controllers/)

| File | Mục đích | Endpoints | Lines | Status |
|------|---------|-----------|-------|--------|
| **authController.js** | Login/logout handling | 2 | ~70 | ✅ |
| **productController.js** | Product CRUD endpoints | 6 | ~150 | ✅ |
| **categoryController.js** | Category CRUD endpoints | 5 | ~130 | ✅ |
| **dashboardController.js** | Dashboard data | 2 | ~40 | ✅ |

### Middlewares (src/middlewares/)

| File | Mục đích | Type | Lines | Status |
|------|---------|------|-------|--------|
| **authMiddleware.js** | Session check | Auth | ~20 | ✅ |
| **rbacMiddleware.js** | Role-based access | RBAC | ~50 | ✅ |

### Routes (src/routes/)

| File | Endpoints | Count | Lines | Status |
|------|-----------|-------|-------|--------|
| **authRoutes.js** | /login, /logout, /api/user | 3 | ~20 | ✅ |
| **productRoutes.js** | /products (CRUD + API) | 7 | ~30 | ✅ |
| **categoryRoutes.js** | /categories (CRUD + API) | 6 | ~25 | ✅ |
| **dashboardRoutes.js** | /dashboard + /api/logs | 2 | ~15 | ✅ |

### Views (EJS Templates)

| File | Purpose | Lines | Status |
|------|---------|-------|--------|
| **layout.ejs** | Master layout, navigation, footer | ~150 | ✅ |
| **login.ejs** | Login page + demo credentials | ~120 | ✅ |
| **dashboard.ejs** | Overview, stats, recent activity | ~200 | ✅ |
| **products.ejs** | List, search, filter, pagination | ~220 | ✅ |
| **productDetail.ejs** | Single product view | ~100 | ✅ |
| **productForm.ejs** | Add/Edit form with validation | ~160 | ✅ |
| **categories.ejs** | Category list with CRUD buttons | ~80 | ✅ |
| **categoryForm.ejs** | Category add/edit form | ~110 | ✅ |
| **error.ejs** | Error display page | ~40 | ✅ |

### Documentation

| File | Content | Pages | Status |
|------|---------|-------|--------|
| **README.md** | Overview, features, usage | ~400 | ✅ |
| **ARCHITECTURE.md** | Design patterns, diagrams, explanations | ~500 | ✅ |
| **QUICKSTART.md** | Setup, running, testing guide | ~300 | ✅ |
| **REPORT.md** | Complete project report | ~600 | ✅ |
| **EXAMPLES.md** | Code samples, API examples | ~400 | ✅ |
| **PROJECT_FILES.md** | This file - file inventory | ~200 | ✅ |

---

## 🎯 Yêu cầu bài tập - Checklist

### ✅ Phần I: Database Design
- [x] **Users Table**
  - [x] userId (PK, UUID)
  - [x] username
  - [x] password (bcrypt hash)
  - [x] role (admin/staff)
  - [x] createdAt

- [x] **Categories Table**
  - [x] categoryId (PK, UUID)
  - [x] name
  - [x] description

- [x] **Products Table (Extended)**
  - [x] id (PK, UUID)
  - [x] name
  - [x] price
  - [x] quantity
  - [x] categoryId (FK)
  - [x] url_image
  - [x] isDeleted (Soft Delete)
  - [x] createdAt

- [x] **ProductLogs Table (Audit)**
  - [x] logId (PK, UUID)
  - [x] productId (FK)
  - [x] action (CREATE/UPDATE/DELETE)
  - [x] userId (FK)
  - [x] time

### ✅ Phần II: Features
- [x] **Authentication & Authorization**
  - [x] Login page (/login)
  - [x] Session-based auth
  - [x] Role-based permissions (admin/staff)
  - [x] Password hashing (bcryptjs)

- [x] **Category Management**
  - [x] List categories
  - [x] Create category
  - [x] Edit category
  - [x] Delete category (no cascade)

- [x] **Product Management**
  - [x] Create product
  - [x] Read product (detail view)
  - [x] Update product
  - [x] Delete product (soft delete)
  - [x] List all products

- [x] **Search & Filtering**
  - [x] Search by name
  - [x] Filter by category
  - [x] Filter by price range
  - [x] Pagination (10 items/page)

- [x] **Inventory Management**
  - [x] Show status (in stock/low stock/out of stock)
  - [x] Visual alerts (color-coded)
  - [x] Quantity tracking

- [x] **Audit Logging**
  - [x] Log CREATE actions
  - [x] Log UPDATE actions
  - [x] Log DELETE actions
  - [x] View activity history

### ✅ Phần III: Architecture
- [x] **Tách lớp rõ ràng**
  - [x] Controllers (HTTP handling)
  - [x] Services (business logic)
  - [x] Repositories (data access)
  - [x] Middlewares (auth, RBAC)

- [x] **No hardcoded logic in routes**
  - [x] All business logic in services
  - [x] All data access in repositories

### ✅ Phần IV: Report
- [x] **Sơ đồ quan hệ bảng** (trong ARCHITECTURE.md)
- [x] **Luồng xử lý**
  - [x] Đăng nhập
  - [x] Thêm sản phẩm
- [x] **So sánh DynamoDB vs MySQL** (trong REPORT.md)
- [x] **Ưu/nhược điểm NoSQL** (trong REPORT.md)

---

## 📊 Thống kê dự án

```
Total Files:      50+
Total Lines:      ~2000+ (code)
                  ~3000+ (documentation)
                  ~5000+ (total)

Code Breakdown:
├── JavaScript:    ~2000 lines
├── EJS:          ~1200 lines
├── Markdown:     ~3000 lines
└── Config:       ~100 lines

Technology Stack:
├── Node.js (runtime)
├── Express.js (web framework)
├── EJS (templating)
├── Bootstrap 5 (UI)
├── bcryptjs (auth)
└── uuid (IDs)
```

---

## 🚀 Dependencies

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "express-session": "^1.17.3",
    "uuid": "^9.0.0",
    "bcryptjs": "^2.4.3",
    "ejs": "^3.1.8",
    "body-parser": "^1.20.2"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

---

## 📚 Tài liệu bao gồm

| Doc | Mục đích | Đối tượng | Status |
|-----|---------|----------|--------|
| **README.md** | Overview, features, setup | Everyone | ✅ |
| **ARCHITECTURE.md** | Design, patterns, decisions | Developers | ✅ |
| **QUICKSTART.md** | Fast setup & testing | New users | ✅ |
| **REPORT.md** | Detailed analysis | Reviewers | ✅ |
| **EXAMPLES.md** | Code snippets | Developers | ✅ |
| **PROJECT_FILES.md** | This inventory | Reference | ✅ |

---

## 🔑 Key Features by File

### database.js
- ✅ In-memory arrays (4 tables)
- ✅ Query vs Scan methods
- ✅ Default data (users, categories, products)
- ✅ Audit logging support

### Repositories
- ✅ Find operations (query pattern)
- ✅ CRUD operations
- ✅ Advanced filtering (scan pattern)
- ✅ Pagination support

### Services
- ✅ Business logic
- ✅ Validation
- ✅ Enrichment (add computed fields)
- ✅ Error handling

### Controllers
- ✅ Request parsing
- ✅ Response rendering
- ✅ Error handling
- ✅ Redirect logic

### Middlewares
- ✅ Session authentication
- ✅ Role-based access control
- ✅ Request/response handling

### Views
- ✅ Responsive design (Bootstrap 5)
- ✅ Form validation (client-side)
- ✅ Dynamic content (EJS)
- ✅ User feedback (alerts, badges)

---

## 🎓 Learning Outcomes

Học từ dự án này:
1. ✅ MVC architecture
2. ✅ Repository pattern
3. ✅ Service layer pattern
4. ✅ Middleware concepts
5. ✅ RBAC implementation
6. ✅ Session management
7. ✅ Password hashing
8. ✅ NoSQL design patterns
9. ✅ Query optimization (Query vs Scan)
10. ✅ Soft delete & audit logging
11. ✅ Pagination implementation
12. ✅ EJS templating
13. ✅ Express.js routing
14. ✅ Bootstrap responsive design

---

## 🔄 Development Flow

```
1. User submits request
   ↓
2. Route matches endpoint
   ↓
3. Middlewares run (auth, RBAC)
   ↓
4. Controller processes request
   ↓
5. Service applies business logic
   ↓
6. Repository accesses data
   ↓
7. Database returns results
   ↓
8. Service enriches data
   ↓
9. Controller renders view/response
   ↓
10. EJS template displays to user
```

---

## 🎯 Deployment Checklist

Để deploy, cần:
- [x] Node.js v14+
- [x] npm/yarn
- [x] HTTP server (Express)
- [x] Session store (cần upgrade to Redis cho production)
- [x] Environment variables
- [x] Error logging
- [x] Performance monitoring

---

## 📞 Support & Contact

Nếu có câu hỏi:
1. Xem README.md cho overview
2. Xem QUICKSTART.md để chạy
3. Xem ARCHITECTURE.md để hiểu design
4. Xem EXAMPLES.md cho code samples
5. Xem REPORT.md cho analysis

---

## 📝 Version History

```
v1.0.0 - 2024-01-29
├─ Initial release
├─ All features complete
├─ Full documentation
└─ Ready for submission
```

---

## ✨ Highlights

🌟 **Clean Architecture**: Controllers → Services → Repositories  
🌟 **Secure**: Password hashing, session auth, RBAC  
🌟 **Production-ready code**: Error handling, validation, logging  
🌟 **Comprehensive docs**: 5 detailed documents  
🌟 **User-friendly UI**: Bootstrap 5, responsive design  
🌟 **Database knowledge**: Query vs Scan awareness  
🌟 **Best practices**: Soft delete, audit trail, pagination  

---

**Cập nhật lần cuối**: 2024-01-29  
**Phiên bản**: 1.0.0  
**Status**: ✅ Hoàn thành 100%

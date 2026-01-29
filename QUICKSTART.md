# 🚀 Quick Start Guide

## Hướng dẫn nhanh chạy ứng dụng

### Bước 1: Cài đặt Dependencies

```bash
npm install
```

Điều này sẽ cài đặt các package sau:
- `express` - Web framework
- `express-session` - Session management
- `uuid` - Generate UUID
- `bcryptjs` - Password hashing
- `ejs` - View engine
- `body-parser` - Parse request body

### Bước 2: Khởi động Server

**Mode production:**
```bash
npm start
```

**Mode development (tự động reload):**
```bash
npm run dev
```

### Bước 3: Truy cập ứng dụng

Mở browser và vào: **http://localhost:3000**

Bạn sẽ được tự động redirect đến trang đăng nhập

---

## 🔑 Tài khoản Demo

### Admin Account
```
Username: admin
Password: admin123
```
**Quyền**: Quản lý sản phẩm, danh mục, xem logs

### Staff Account
```
Username: staff
Password: staff123
```
**Quyền**: Chỉ xem danh sách sản phẩm

---

## 📋 Các tính năng chính

### 1. Dashboard
```
URL: http://localhost:3000/dashboard
```
- Xem thống kê tổng quan
- Danh sách danh mục
- Sản phẩm mới nhất
- Hoạt động gần đây

### 2. Quản lý sản phẩm
```
URL: http://localhost:3000/products
```

**Admin có thể:**
- ✅ Xem danh sách sản phẩm
- ✅ Tìm kiếm & lọc (tên, danh mục, giá)
- ✅ Xem chi tiết sản phẩm
- ✅ Thêm sản phẩm mới
- ✅ Chỉnh sửa sản phẩm
- ✅ Xóa sản phẩm (soft delete)

**Staff có thể:**
- ✅ Xem danh sách sản phẩm
- ✅ Tìm kiếm & lọc
- ✅ Xem chi tiết sản phẩm
- ❌ Không thể chỉnh sửa/xóa

### 3. Quản lý danh mục (Admin Only)
```
URL: http://localhost:3000/categories
```

Admin có thể:
- ✅ Xem danh sách danh mục
- ✅ Tạo danh mục mới
- ✅ Chỉnh sửa danh mục
- ✅ Xóa danh mục

---

## 🔍 Tìm kiếm & Lọc

### Tìm theo tên sản phẩm
```
/products?keyword=iPhone
```

### Lọc theo danh mục
```
/products?categoryId=<category-id>
```

### Lọc theo giá
```
/products?minPrice=10000000&maxPrice=30000000
```

### Kết hợp nhiều filters
```
/products?keyword=iPhone&categoryId=<id>&minPrice=10000000&maxPrice=30000000&page=1
```

---

## 📊 Trạng thái tồn kho

| Trạng thái | Điều kiện | Màu | Ý nghĩa |
|-----------|---------|------|---------|
| Còn hàng | quantity ≥ 5 | 🟢 Green | Đủ hàng |
| Sắp hết | 0 < quantity < 5 | 🟡 Yellow | Cảnh báo |
| Hết hàng | quantity = 0 | 🔴 Red | Cần nhập |

---

## 🗂️ Cấu trúc thư mục

```
Lab_04/
├── server.js                 # Entry point
├── package.json             # Dependencies
├── README.md                # Documentation
├── ARCHITECTURE.md          # Design patterns
│
├── src/
│   ├── models/
│   │   └── database.js      # In-memory database
│   │
│   ├── repositories/        # Data access layer
│   │   ├── userRepository.js
│   │   ├── productRepository.js
│   │   ├── categoryRepository.js
│   │   └── productLogRepository.js
│   │
│   ├── services/            # Business logic
│   │   ├── authService.js
│   │   ├── productService.js
│   │   ├── categoryService.js
│   │
│   ├── controllers/         # Request handlers
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── categoryController.js
│   │   └── dashboardController.js
│   │
│   ├── middlewares/         # Custom middlewares
│   │   ├── authMiddleware.js
│   │   └── rbacMiddleware.js
│   │
│   └── routes/              # API endpoints
│       ├── authRoutes.js
│       ├── productRoutes.js
│       ├── categoryRoutes.js
│       └── dashboardRoutes.js
│
├── views/                   # EJS templates
│   ├── layout.ejs          # Main layout
│   ├── login.ejs           # Login page
│   ├── dashboard.ejs       # Dashboard
│   ├── products.ejs        # Product list
│   ├── productDetail.ejs   # Product detail
│   ├── productForm.ejs     # Add/Edit form
│   ├── categories.ejs      # Category list
│   ├── categoryForm.ejs    # Category form
│   └── error.ejs           # Error page
│
└── public/                 # Static files
    └── (CSS, JS, images)
```

---

## 🔐 Bảo mật

### Đã triển khai
- ✅ Password hashing (bcryptjs)
- ✅ Session-based authentication
- ✅ Role-based access control (RBAC)

### Chạy trong development
- ✅ Đủ cho testing & learning
- ❌ Không nên dùng production (thiếu HTTPS, rate limiting, etc.)

---

## 🧪 Kiểm tra chức năng

### 1. Đăng nhập
```
1. Mở http://localhost:3000
2. Nhập: admin / admin123
3. Kỳ vọng: Redirect /dashboard
```

### 2. Xem sản phẩm
```
1. Click "Sản phẩm" trên menu
2. Kỳ vọng: Hiển thị danh sách sản phẩm với trạng thái tồn kho
```

### 3. Tìm kiếm
```
1. Nhập "iPhone" vào ô tìm kiếm
2. Kỳ vọng: Hiển thị sản phẩm chứa "iPhone"
```

### 4. Lọc theo danh mục
```
1. Chọn "Điện thoại" từ dropdown
2. Kỳ vọng: Hiển thị chỉ sản phẩm điện thoại
```

### 5. Lọc theo giá
```
1. Nhập: minPrice = 10000000, maxPrice = 30000000
2. Kỳ vọng: Hiển thị sản phẩm trong khoảng giá
```

### 6. Thêm sản phẩm (Admin)
```
1. Click "Thêm sản phẩm"
2. Điền: Tên, giá, số lượng, danh mục
3. Click "Lưu"
4. Kỳ vọng: Redirect /products/:id với sản phẩm mới
```

### 7. Chỉnh sửa sản phẩm (Admin)
```
1. Chọn sản phẩm
2. Click nút "Chỉnh sửa"
3. Thay đổi thông tin
4. Click "Lưu"
5. Kỳ vọng: Cập nhật thông tin sản phẩm
```

### 8. Xóa sản phẩm (Admin)
```
1. Chọn sản phẩm
2. Click nút "Xóa"
3. Confirm xóa
4. Kỳ vọng: Sản phẩm ẩn (soft delete)
```

### 9. Phân trang
```
1. Vào /products
2. Scroll đến "Pagination"
3. Click trang 2, 3, ...
4. Kỳ vọng: Hiển thị sản phẩm trang khác
```

### 10. Kiểm tra quyền Staff
```
1. Đăng xuất
2. Đăng nhập: staff / staff123
3. Kỳ vọng: 
   - Thấy menu "Sản phẩm"
   - KHÔNG thấy "Danh mục"
   - Nút "Thêm", "Sửa", "Xóa" KHÔNG hiện
```

---

## 📊 Dữ liệu mẫu

### Dữ liệu mặc định

**Danh mục:**
- Điện thoại
- Laptop
- Phụ kiện

**Sản phẩm:**
- iPhone 15 Pro (25M, 10 cái)
- MacBook Pro 14" (40M, 3 cái)
- Samsung Galaxy S24 (22M, 7 cái)
- USB-C Cable (150K, 2 cái) ← Sắp hết

---

## 🐛 Xử lý lỗi phổ biến

### Lỗi: Port 3000 đang sử dụng
```bash
# Windows - Tìm process và kill
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3000
kill -9 <PID>
```

### Lỗi: Dependencies chưa cài
```bash
npm install --save
```

### Lỗi: Không tìm view files
```
Đảm bảo file .ejs nằm trong thư mục views/
```

### Lỗi: Dữ liệu mất khi restart
```
Đây là bình thường (in-memory storage)
Để persistent, dùng MySQL/MongoDB
```

---

## 🔄 Quy trình development

### 1. Tạo feature mới
```
1. Tạo route trong src/routes/
2. Tạo controller trong src/controllers/
3. Tạo service trong src/services/
4. Tạo repository trong src/repositories/
5. Tạo view trong views/
6. Test bằng browser
```

### 2. Sửa bug
```
1. Tìm file liên quan
2. Thêm log để debug
3. Sửa lỗi
4. Test lại
5. Xóa log debug
```

### 3. Tối ưu performance
```
1. Kiểm tra Query vs Scan
2. Thêm indexes/caching nếu cần
3. Profile time complexity
```

---

## 📚 Tài liệu tham khảo

- [Express.js Documentation](https://expressjs.com)
- [EJS Template Engine](https://ejs.co)
- [bcryptjs Guide](https://github.com/dcodeIO/bcrypt.js)
- [UUID v4](https://www.npmjs.com/package/uuid)
- [DynamoDB Design Patterns](https://docs.aws.amazon.com/amazondynamodb)

---

## 💡 Lời khuyên

1. **Luôn kiểm tra quyền**: Middleware sẽ giúp bạn
2. **Log mọi hoạt động**: Sử dụng ProductLogs
3. **Test khi cập nhật**: Ensure không break chức năng
4. **Xử lý errors**: Luôn trả về meaningful messages
5. **Validate input**: Kiểm tra trước lưu database

---

## ✅ Checklist trước khi submit

- [ ] Đã cài đặt npm packages
- [ ] Server khởi động thành công (port 3000)
- [ ] Có thể đăng nhập bằng admin/admin123
- [ ] Dashboard hiển thị đúng
- [ ] Tìm kiếm & lọc hoạt động
- [ ] Admin có thể CRUD sản phẩm & danh mục
- [ ] Staff chỉ có thể xem
- [ ] Soft delete hoạt động
- [ ] Audit logs được ghi
- [ ] Phân trang hoạt động
- [ ] Views EJS render đúng
- [ ] Không có JS errors console
- [ ] Responsive design (Bootstrap)

---

**Cập nhật**: 2024-01-29  
**Version**: 1.0.0

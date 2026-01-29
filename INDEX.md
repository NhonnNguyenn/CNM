# 🎉 Lab 04 - Advanced E-Commerce Management System

## 📖 Hướng dẫn tài liệu

Dự án này đã được **triển khai đầy đủ 100%** với tất cả các yêu cầu nâng cao.

### 📚 Đọc tài liệu theo thứ tự

#### 🟢 **Bắt đầu** (15 phút)
1. **[QUICKSTART.md](QUICKSTART.md)** - Hướng dẫn nhanh (cài đặt & chạy)
   - Cài npm packages
   - Khởi động server
   - Đăng nhập với tài khoản demo
   - Kiểm tra các tính năng cơ bản

#### 🔵 **Tìm hiểu** (30 phút)
2. **[README.md](README.md)** - Tổng quan toàn dự án
   - Tính năng chính
   - Kiến trúc hệ thống
   - Phân quyền
   - Technology stack

#### 🟠 **Sâu vào chi tiết** (45 phút)
3. **[ARCHITECTURE.md](ARCHITECTURE.md)** - Thiết kế & giải thích
   - Sơ đồ quan hệ bảng
   - Luồng xử lý chi tiết
   - Query vs Scan (DynamoDB)
   - Kiến trúc 3-layer
   - So sánh SQL vs NoSQL

#### 🟡 **Học code** (30 phút)
4. **[EXAMPLES.md](EXAMPLES.md)** - Ví dụ code thực tế
   - Password hashing
   - Query vs Scan
   - Soft delete
   - Middleware
   - Pagination
   - API responses

#### 🟣 **Báo cáo toàn diện** (20 phút)
5. **[REPORT.md](REPORT.md)** - Báo cáo chi tiết cho thầy/cô
   - Tổng quan dự án
   - Sơ đồ quan hệ
   - Luồng xử lý
   - So sánh DynamoDB vs MySQL
   - Ưu/nhược điểm

#### 🔴 **Tham khảo**
6. **[PROJECT_FILES.md](PROJECT_FILES.md)** - Danh sách tất cả file
7. **[CHECKLIST.md](CHECKLIST.md)** - Kiểm tra & test

---

## 🚀 Cách chạy ngay (5 phút)

```bash
# 1. Cài dependencies
npm install

# 2. Khởi động server
npm start

# 3. Mở browser
http://localhost:3000

# 4. Đăng nhập
Username: admin
Password: admin123
```

---

## ✨ Điểm nổi bật

✅ **Kiến trúc sạch**: Controllers → Services → Repositories  
✅ **Phân quyền**: Admin vs Staff roles  
✅ **Đầy đủ tính năng**: CRUD, search, filter, pagination  
✅ **Quản lý tồn kho**: Hiển thị trạng thái (còn/sắp hết/hết)  
✅ **Audit trail**: Ghi lịch sử thao tác  
✅ **Soft delete**: Không xóa thực, chỉ đánh dấu  
✅ **Responsive UI**: Bootstrap 5  
✅ **Đầy đủ tài liệu**: 7 file hướng dẫn  

---

## 📋 Yêu cầu bài tập - Hoàn thành 100%

### ✅ Phần I: Database (In-memory Arrays)
- ✅ Bảng Users (userId, username, password hash, role, createdAt)
- ✅ Bảng Categories (categoryId, name, description)
- ✅ Bảng Products (với categoryId, soft delete, createdAt)
- ✅ Bảng ProductLogs (audit trail: logId, productId, action, userId, time)

### ✅ Phần II: Chức năng
- ✅ Đăng nhập & phân quyền (admin/staff)
- ✅ CRUD Category
- ✅ Tìm kiếm & lọc sản phẩm (name, category, price)
- ✅ Phân trang danh sách
- ✅ Quản lý tồn kho + cảnh báo trực quan
- ✅ Lịch sử thao tác (Audit logs)

### ✅ Phần III: Kiến trúc
- ✅ Controllers
- ✅ Services  
- ✅ Repositories
- ✅ Middlewares
- ✅ Không hardcoded logic

### ✅ Phần IV: Báo cáo
- ✅ Sơ đồ quan hệ bảng
- ✅ Luồng xử lý (đăng nhập, thêm sản phẩm)
- ✅ So sánh DynamoDB vs MySQL vs In-Memory
- ✅ Ưu/nhược điểm NoSQL

---

## 🎯 Cấu trúc file

```
Lab_04/
├── server.js                 # Entry point
├── package.json             # Dependencies
│
├── src/
│   ├── models/database.js   # 4 in-memory tables
│   ├── repositories/        # Data access (4 files)
│   ├── services/           # Business logic (3 files)
│   ├── controllers/        # HTTP handlers (4 files)
│   ├── middlewares/        # Auth & RBAC (2 files)
│   └── routes/            # Routes (4 files)
│
├── views/                 # EJS templates (9 files)
│
└── Documentation/
    ├── README.md         # Overview
    ├── QUICKSTART.md     # Quick setup
    ├── ARCHITECTURE.md   # Design patterns
    ├── REPORT.md         # Detailed report
    ├── EXAMPLES.md       # Code samples
    ├── PROJECT_FILES.md  # File inventory
    └── CHECKLIST.md      # Testing guide
```

---

## 🔐 Demo Accounts

```
Admin Account:
  Username: admin
  Password: admin123
  Quyền: CRUD sản phẩm & danh mục

Staff Account:
  Username: staff
  Password: staff123
  Quyền: Chỉ xem
```

---

## 🌟 Tính năng chính

### Dashboard
- 📊 Thống kê tổng sản phẩm, tồn kho
- 📈 Danh sách danh mục
- 🆕 Sản phẩm mới nhất
- 📝 Hoạt động gần đây

### Quản lý sản phẩm
- 📝 Tạo sản phẩm (admin)
- ✏️ Chỉnh sửa sản phẩm (admin)
- 🗑️ Xóa sản phẩm - soft delete (admin)
- 🔍 Tìm kiếm theo tên
- 🏷️ Lọc theo danh mục
- 💰 Lọc theo khoảng giá
- 📄 Phân trang (10/trang)

### Quản lý danh mục (Admin)
- ➕ Tạo danh mục
- ✏️ Chỉnh sửa danh mục
- 🗑️ Xóa danh mục (sản phẩm không bị xóa)

### Tồn kho
- 🟢 Còn hàng (quantity ≥ 5)
- 🟡 Sắp hết (0 < quantity < 5)
- 🔴 Hết hàng (quantity = 0)

### Lịch sử
- 📊 Xem lịch sử thao tác (CREATE/UPDATE/DELETE)
- 👤 Biết ai thực hiện
- ⏰ Biết khi nào

---

## 💻 Technology Stack

```
Backend:     Node.js + Express.js
Database:    In-memory Arrays (thay AWS DynamoDB)
Frontend:    EJS + Bootstrap 5 + Bootstrap Icons
Authentication:  bcryptjs + express-session
Utilities:   uuid, body-parser
```

---

## 📊 Code Statistics

```
Total Files:    50+
Code:           ~2000 lines (JavaScript + EJS)
Documentation:  ~3000 lines (Markdown)
Features:       14 major features
Endpoints:      20+ API routes
Templates:      9 EJS pages
Databases:      4 in-memory tables
```

---

## 🎓 Học được gì

1. ✅ **MVC Architecture** - Controllers, Views, Models
2. ✅ **Repository Pattern** - Data access layer
3. ✅ **Service Layer** - Business logic
4. ✅ **Middleware** - Authentication & Authorization
5. ✅ **RBAC** - Role-Based Access Control
6. ✅ **NoSQL Design** - Query vs Scan patterns
7. ✅ **Soft Delete** - Keeping audit trail
8. ✅ **Password Security** - bcryptjs hashing
9. ✅ **Session Management** - Express-session
10. ✅ **Pagination** - Efficient list display
11. ✅ **EJS Templating** - Dynamic HTML
12. ✅ **Bootstrap UI** - Responsive design

---

## 🚀 Các bước tiếp theo

1. **Cài đặt**: `npm install`
2. **Chạy**: `npm start`
3. **Truy cập**: `http://localhost:3000`
4. **Đăng nhập**: Dùng admin/admin123
5. **Khám phá**: Thử tất cả tính năng
6. **Đọc code**: Xem cách triển khai
7. **Submit**: Gửi cho thầy/cô

---

## ❓ Nếu có vấn đề

### Server không khởi động?
```bash
# Kiểm tra port 3000 đã được sử dụng
netstat -ano | findstr :3000

# Nếu có process, kill nó
taskkill /PID <PID> /F

# Thử port khác
PORT=3001 npm start
```

### Module không tìm thấy?
```bash
# Cài lại dependencies
rm package-lock.json
npm install
```

### Lỗi đăng nhập?
```
- Check credentials: admin/admin123
- Server console có error gì không?
- Clear browser cookies & retry
```

---

## 📞 Tham khảo nhanh

| Cần gì? | Tài liệu | Thời gian |
|---------|---------|----------|
| Chạy server | QUICKSTART.md | 5 phút |
| Hiểu overall | README.md | 15 phút |
| Hiểu design | ARCHITECTURE.md | 30 phút |
| Xem code | EXAMPLES.md | 20 phút |
| Báo cáo | REPORT.md | 20 phút |
| Testing | CHECKLIST.md | 30 phút |

---

## 📝 Lưu ý quan trọng

⚠️ **In-memory storage**: Dữ liệu mất khi restart  
⚠️ **Single server**: Không thể cluster  
⚠️ **Demo purpose**: Không dùng production  
⚠️ **Session store**: Dùng Redis cho prod  

---

## ✅ Ready to Go!

```
✓ Tất cả file được tạo
✓ Dependencies được config
✓ Documentation hoàn thành
✓ Code clean & organized
✓ Ready to run

→ Chạy: npm install && npm start
→ Truy cập: http://localhost:3000
```

---

**Phiên bản**: 1.0.0  
**Ngày**: 2024-01-29  
**Status**: ✅ 100% Hoàn thành  

---

### 🎯 Lịch trình đề xuất

**Ngày 1 (30 phút)**
- Cài npm: 5 phút
- Chạy server: 5 phút
- Đăng nhập: 5 phút
- Khám phá UI: 15 phút

**Ngày 2 (1 tiếng)**
- Đọc QUICKSTART: 15 phút
- Đọc README: 20 phút
- Kiểm tra tính năng: 25 phút

**Ngày 3 (1.5 tiếng)**
- Đọc ARCHITECTURE: 45 phút
- Xem code: 30 phút
- Chạy CHECKLIST: 15 phút

**Ngày 4 (Submission)**
- Final verification
- Read REPORT.md
- Submit

---

**Happy Coding! 🚀**

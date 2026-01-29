# AWS & Cloud Integration Guide

## Overview
Hệ thống e-commerce đã được tích hợp với AWS S3 để lưu trữ ảnh sản phẩm. 

## Features

### ✅ AWS S3 Integration
- Upload ảnh sản phẩm lên S3
- Xóa ảnh tự động khi xóa sản phẩm
- Lưu trữ S3 key trong database

### ✅ IAM Role Support (EC2)
- Không cần hardcode AWS credentials
- Tự động sử dụng instance metadata service
- Bảo mật cao hơn

### ✅ Environment Variables
- Cấu hình linh hoạt
- Hỗ trợ development & production

---

## Setup Instructions

### 1. Cài đặt Dependencies

```bash
npm install
```

Packages mới được thêm:
- `@aws-sdk/client-s3`: AWS SDK cho S3
- `dotenv`: Load environment variables
- `multer`: Handle file upload

### 2. Cấu hình Environment Variables

Copy `.env.example` sang `.env`:

```bash
cp .env.example .env
```

Chỉnh sửa `.env`:

```env
# Server
PORT=3000
NODE_ENV=development

# AWS Configuration
AWS_REGION=ap-southeast-1
S3_BUCKET_NAME=ecommerce-lab04-images

# Session Secret
SESSION_SECRET=your-secret-key
```

### 3. AWS Setup (3 Options)

#### Option A: Chạy trên EC2 với IAM Role (Recommended)

**Bước 1:** Tạo IAM Role với S3 permissions
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::ecommerce-lab04-images",
        "arn:aws:s3:::ecommerce-lab04-images/*"
      ]
    }
  ]
}
```

**Bước 2:** Attach role to EC2 instance

**Bước 3:** Chạy application - SDK tự động dùng IAM role credentials

#### Option B: Chạy locally với Access Key (Development)

**Bước 1:** Tạo IAM user với S3 permissions

**Bước 2:** Lấy Access Key ID và Secret Access Key

**Bước 3:** Thêm vào `.env`:

```env
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
```

#### Option C: AWS CLI Profile

AWS SDK sẽ tự động đọc từ `~/.aws/credentials`:

```bash
[default]
aws_access_key_id = your_access_key
aws_secret_access_key = your_secret_key
```

### 4. Tạo S3 Bucket

```bash
# Bằng AWS CLI
aws s3 mb s3://ecommerce-lab04-images --region ap-southeast-1

# Hoặc dùng AWS Console
# S3 → Create bucket → ecommerce-lab04-images
```

### 5. Cấu hình CORS (nếu cần)

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST"],
    "AllowedOrigins": ["http://localhost:3000"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3000
  }
]
```

---

## File Structure

```
src/
├── config/
│   └── awsConfig.js          # AWS S3 client configuration
├── services/
│   ├── productService.js     # Updated: S3 integration
│   └── s3StorageService.js   # NEW: S3 upload/delete logic
├── controllers/
│   └── productController.js  # Updated: handle file upload
└── routes/
    └── productRoutes.js      # Updated: multer middleware
```

---

## Usage

### Tạo sản phẩm với upload ảnh

1. Vào `/products/create/form`
2. Điền thông tin sản phẩm
3. Click "Upload ảnh lên S3"
4. Chọn file ảnh (JPEG, PNG, GIF, WebP)
5. Click "Lưu"

→ Ảnh sẽ được upload lên S3 tự động

### Xóa sản phẩm

1. Vào chi tiết sản phẩm
2. Click "Xóa"
3. Ảnh trên S3 sẽ được xóa tự động

---

## API Flow

### Upload ảnh
```
POST /products
  ↓
productController.create()
  ↓
s3StorageService.uploadImage()
  ↓
PutObjectCommand (S3)
  ↓
productService.createProduct() + S3 key lưu vào DB
```

### Xóa ảnh
```
DELETE /products/{id}
  ↓
productController.delete()
  ↓
productService.deleteProduct()
  ↓
s3StorageService.deleteImage()
  ↓
DeleteObjectCommand (S3)
  ↓
productRepository.softDeleteProduct()
```

---

## Database Schema

Products table thêm field:
```javascript
{
  id: string,
  name: string,
  price: number,
  quantity: number,
  categoryId: string,
  url_image: string,           // Old: local path
  s3_key: string,              // NEW: S3 object key
  isDeleted: boolean,
  createdAt: string
}
```

---

## Monitoring & Debugging

### Check S3 Connection

```bash
# Đặt debug mode
export DEBUG=aws-sdk:*

# Chạy server
npm start
```

### View S3 Objects

```bash
# List all objects
aws s3 ls s3://ecommerce-lab04-images/products/

# Delete object
aws s3 rm s3://ecommerce-lab04-images/products/xxx.jpg
```

---

## Cost Optimization

- **S3 Storage**: ~$0.023/GB/month
- **Data Transfer**: ~$0.09/GB (outbound)
- **Requests**: ~$0.0004/1000 PUT, $0.0004/1000 DELETE

**Recommendations:**
- Enable S3 lifecycle policy để xóa old images
- Dùng CloudFront CDN để giảm data transfer
- Enable S3 versioning cho backup

---

## Troubleshooting

| Error | Solution |
|-------|----------|
| `NoCredentialsError` | Check AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY hoặc IAM role |
| `NoSuchBucket` | Check S3_BUCKET_NAME, bucket phải tồn tại |
| `AccessDenied` | Check IAM permissions, chắc chắn S3:PutObject, DeleteObject |
| `File too large` | Max 10MB, kiểm tra multer limits |
| `Invalid file type` | Chỉ hỗ trợ image/* types |

---

## Security Best Practices

✅ **Đang làm:**
- Không hardcode credentials (dùng IAM role/env vars)
- Validate file type & size trước upload
- Xóa file khi xóa product

📋 **Nên thêm:**
- Signed URLs (expiring)
- Encryption at rest & transit
- Bucket versioning & MFA delete
- CloudTrail logging
- S3 Block Public Access

---

## Next Steps

1. **Setup EC2 instance** với IAM role
2. **Tạo S3 bucket** và cấu hình
3. **Deploy application**
4. **Test upload/delete** ảnh
5. **Monitor & optimize** costs

---

## References

- [AWS S3 SDK for JavaScript](https://docs.aws.amazon.com/AWSJavaScriptSDK/latest/)
- [IAM Roles for EC2](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/iam-roles-for-amazon-ec2.html)
- [S3 Best Practices](https://docs.aws.amazon.com/AmazonS3/latest/userguide/BestPractices.html)
- [Multer Documentation](https://github.com/expressjs/multer)

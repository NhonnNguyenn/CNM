# 🚀 Hướng Dẫn Chi Tiết Deploy lên AWS EC2

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Step 1: Tạo IAM Role](#step-1-tạo-iam-role)
3. [Step 2: Tạo S3 Bucket](#step-2-tạo-s3-bucket)
4. [Step 3: Launch EC2 Instance](#step-3-launch-ec2-instance)
5. [Step 4: Setup Application](#step-4-setup-application)
6. [Step 5: Configure & Start](#step-5-configure--start)
7. [Step 6: Verify Deployment](#step-6-verify-deployment)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

- AWS Account (với billing enabled)
- AWS CLI configured (optional, nhưng recommended)
- SSH client (putty, MobaXterm, or terminal)
- Domain name (optional, cho production)

**Estimated Cost:**
- EC2 t3.micro: ~$0.0104/hour (Free tier eligible)
- S3 Storage: ~$0.023/GB/month
- Data transfer: ~$0.09/GB (outbound)

---

## Step 1: Tạo IAM Role

### 1.1 Vào AWS Console → IAM Service

```
Bước:
1. Đăng nhập AWS Console (https://console.aws.amazon.com/)
2. Tìm "IAM" → Click "Roles"
3. Click "Create Role"
```

### 1.2 Select Trusted Entity

```
- Trusted entity type: AWS service
- Use case: EC2
- Click "Next"
```

### 1.3 Add Permissions

```
Search Policy:
- AmazonS3FullAccess (cho testing)
- Hoặc tạo Custom Policy (recommended)

Click "Next"
```

### 1.4 Custom Policy (Recommended - Production)

Nếu muốn restrict permissions, tạo custom policy:

**Bước:**
1. Tìm "Create Policy"
2. Select "JSON" tab
3. Paste policy này:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "S3BucketAccess",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::ecommerce-lab04-images",
        "arn:aws:s3:::ecommerce-lab04-images/*"
      ]
    },
    {
      "Sid": "S3BucketHead",
      "Effect": "Allow",
      "Action": [
        "s3:HeadBucket"
      ],
      "Resource": "arn:aws:s3:::ecommerce-lab04-images"
    }
  ]
}
```

4. Click "Create Policy"
5. Name: `ecommerce-s3-policy`
6. Confirm

### 1.5 Attach Policy to Role

```
1. Quay lại tạo Role
2. Tìm và select policy vừa tạo
3. Click "Next"
```

### 1.6 Name & Create Role

```
Role name: ecommerce-ec2-role
Description: IAM Role for EC2 to access S3
Click "Create Role"
```

**✅ Output:** `arn:aws:iam::YOUR_ACCOUNT_ID:role/ecommerce-ec2-role`

---

## Step 2: Tạo S3 Bucket

### 2.1 Vào AWS Console → S3 Service

```
1. Console → S3
2. Click "Create Bucket"
```

### 2.2 Configure Bucket

```
Bucket name: ecommerce-lab04-images
Region: ap-southeast-1 (hoặc gần bạn)
ACL: Private (KHÔNG public)
Block public access: ✓ All
Click "Create Bucket"
```

### 2.3 Enable Versioning (Optional, recommended)

```
1. Bucket → Properties
2. Versioning → Enable
3. Save
```

### 2.4 Add Tags (Optional)

```
Key: Environment
Value: Production

Key: Application
Value: Ecommerce
```

**✅ Output:** Bucket name `ecommerce-lab04-images` sẵn sàng!

---

## Step 3: Launch EC2 Instance

### 3.1 Vào AWS Console → EC2 Service

```
1. Console → EC2
2. Click "Instances" → "Launch Instances"
```

### 3.2 Select AMI (Amazon Machine Image)

```
Recommended:
- Ubuntu Server 22.04 LTS (Free tier eligible)
- Architecture: 64-bit (x86)
Click "Select"
```

### 3.3 Choose Instance Type

```
t3.micro (Free tier) - OK cho development/testing
t3.small - Better performance

For production: t3.small hoặc t3.medium

Click "Next: Configure Instance Details"
```

### 3.4 Configure Instance Details

```
Network: VPC (default)
Subnet: Any (default)
Auto-assign public IP: ✓ Enable (important!)
IAM instance profile: ecommerce-ec2-role (từ Step 1)
Monitoring: ✓ Enable CloudWatch

Click "Next: Add Storage"
```

### 3.5 Add Storage

```
Size: 20 GB (default t3.micro max 30GB)
Volume type: gp3 (SSD)
Delete on termination: ✓ Yes

Click "Next: Add Tags"
```

### 3.6 Add Tags

```
Name: ecommerce-app
Environment: Production
Application: Lab04

Click "Next: Configure Security Group"
```

### 3.7 Configure Security Group

```
Create new security group:
Name: ecommerce-sg
Description: Security group for ecommerce app

Rules:
```

**Rule 1: SSH**
```
Type: SSH
Protocol: TCP
Port: 22
Source: My IP (hoặc 0.0.0.0/0 - KHÔNG recommended)
```

**Rule 2: HTTP**
```
Type: HTTP
Protocol: TCP
Port: 80
Source: 0.0.0.0/0
```

**Rule 3: HTTPS**
```
Type: HTTPS
Protocol: TCP
Port: 443
Source: 0.0.0.0/0
```

**Rule 4: Custom TCP (Node.js)**
```
Type: Custom TCP
Protocol: TCP
Port: 3000
Source: 0.0.0.0/0 (hoặc ALB security group)
```

Click "Review and Launch"

### 3.8 Review & Launch

```
1. Review tất cả settings
2. Click "Launch"
3. Select key pair:
   - Create new: ecommerce-lab04-key
   - Format: .pem (cho Mac/Linux) hoặc .ppk (cho PuTTY)
4. Download key pair (SAVE LẠI!)
5. Click "Launch Instances"
```

**⚠️ IMPORTANT: Lưu key pair an toàn! Không chia sẻ!**

### 3.9 Get Public IP

```
1. Instances → Click instance vừa tạo
2. Copy "Public IPv4 address" (VD: 54.123.45.67)
3. Note lại!
```

**✅ EC2 Instance sẵn sàng!**

---

## Step 4: Setup Application

### 4.1 Connect to EC2 via SSH

**Mac/Linux Terminal:**
```bash
chmod 400 ecommerce-lab04-key.pem
ssh -i ecommerce-lab04-key.pem ubuntu@YOUR_PUBLIC_IP
```

**Windows (PuTTY):**
```
1. PuTTY Keygen → Load .pem file → Convert to .ppk
2. PuTTY:
   - Host: ubuntu@YOUR_PUBLIC_IP
   - Connection → SSH → Auth → .ppk file
   - Connect
```

### 4.2 Update System

```bash
sudo apt update
sudo apt upgrade -y
```

### 4.3 Install Node.js & npm

```bash
# Install Node.js 18.x LTS
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version    # v18.x.x
npm --version     # 9.x.x
```

### 4.4 Install Git

```bash
sudo apt install -y git
git --version
```

### 4.5 Clone Repository

```bash
# CD to home directory
cd ~

# Clone project (hoặc upload qua SCP)
git clone https://your-repo-url.git ecommerce-app
# HOẶC upload file zip rồi unzip

cd ecommerce-app
```

**Alternative: Upload via SCP**
```bash
# Từ local machine
scp -i ecommerce-lab04-key.pem -r ./Lab_04 ubuntu@YOUR_PUBLIC_IP:~/ecommerce-app
```

### 4.6 Install Dependencies

```bash
npm install

# Verify
npm list aws-sdk
npm list multer
npm list dotenv
```

---

## Step 5: Configure & Start

### 5.1 Create .env File

```bash
# SSH into EC2
ssh -i ecommerce-lab04-key.pem ubuntu@YOUR_PUBLIC_IP

# Create .env
nano .env
```

**Paste:**
```env
# Server
PORT=3000
NODE_ENV=production

# AWS Configuration
AWS_REGION=ap-southeast-1
S3_BUCKET_NAME=ecommerce-lab04-images

# Session Secret (change this!)
SESSION_SECRET=$(openssl rand -base64 32)
```

**Save:** Ctrl+O → Enter → Ctrl+X

### 5.2 Test S3 Connection

```bash
node -e "const aws = require('./src/config/awsConfig'); console.log('✓ AWS Config OK')"
```

Expected:
```
✓ AWS Config OK
```

### 5.3 Start Application

**Option A: Direct Start**
```bash
npm start
```

**Option B: Use PM2 (Recommended)**
```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start server.js --name "ecommerce-app"

# Save config
pm2 save

# Setup restart on reboot
pm2 startup
```

**Option C: Use systemd Service**

```bash
sudo nano /etc/systemd/system/ecommerce.service
```

Paste:
```ini
[Unit]
Description=E-Commerce Application
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/ecommerce-app
ExecStart=/usr/bin/node server.js
Environment="NODE_ENV=production"
Environment="PORT=3000"
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable ecommerce
sudo systemctl start ecommerce
sudo systemctl status ecommerce
```

### 5.4 Verify Application Started

```bash
# Check logs
pm2 logs ecommerce-app
# hoặc
systemctl status ecommerce

# Test endpoint
curl http://localhost:3000/login

# Expected: 200 OK với HTML login page
```

---

## Step 6: Verify Deployment

### 6.1 Test from Browser

```
Open browser:
http://YOUR_PUBLIC_IP:3000/login
```

Expected: Login page loads

### 6.2 Test Login

```
Username: admin
Password: admin123
→ Should redirect to /dashboard
```

### 6.3 Test S3 Upload (Optional)

```
1. Login as admin
2. /products/create/form
3. Upload image
4. Save product
5. Check CloudWatch or S3 console
```

### 6.4 Monitor Application

**Using PM2:**
```bash
pm2 monit
```

**Using CloudWatch:**
```
EC2 → Instance → Monitoring
Check CPU, Network, Disk
```

---

## 🔧 Advanced Setup

### Setup Nginx Reverse Proxy

```bash
sudo apt install -y nginx

sudo nano /etc/nginx/sites-available/default
```

Replace with:
```nginx
upstream app {
    server localhost:3000;
}

server {
    listen 80 default_server;
    listen [::]:80 default_server;

    server_name _;

    location / {
        proxy_pass http://app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo nginx -t
sudo systemctl restart nginx
```

Now access: `http://YOUR_PUBLIC_IP` (without :3000)

### Setup SSL Certificate (HTTPS)

```bash
sudo apt install -y certbot python3-certbot-nginx

sudo certbot --nginx -d your-domain.com
```

### Setup Auto-scaling (Optional)

```
EC2 → Auto Scaling Groups → Create ASG
- Min: 1, Max: 3
- Add health check
- Use AMI from current instance
```

---

## 📊 Monitoring & Logs

### Check Application Logs

```bash
# PM2 logs
pm2 logs ecommerce-app

# Systemd logs
journalctl -u ecommerce -f

# Custom log file
tail -f /home/ubuntu/ecommerce-app/logs/app.log
```

### Check S3 Access

```bash
# AWS CLI
aws s3 ls s3://ecommerce-lab04-images/products/ --region ap-southeast-1

# CloudTrail (check who accessed S3)
CloudTrail → Event History
```

### Monitor Costs

```
AWS Billing → Cost Explorer
- Filter by EC2, S3
- Check daily spend
```

---

## 🚨 Troubleshooting

### Issue 1: Cannot connect to EC2

```
Error: Permission denied (publickey)

Solution:
1. Check key pair format (.pem)
2. chmod 400 key.pem
3. Check security group allows SSH port 22
4. Check instance has public IP
```

### Issue 2: Application won't start

```
Error: Port 3000 already in use

Solution:
lsof -i :3000
kill -9 PID
# hoặc change PORT in .env
```

### Issue 3: S3 upload fails

```
Error: AccessDenied or NoCredentialsError

Solution:
1. Check IAM role attached to instance
2. Check IAM policy has s3:PutObject
3. Check S3 bucket name in .env
4. Check bucket exists
```

### Issue 4: Application slow

```
Solution:
1. Check instance type (upgrade to t3.small)
2. Check CloudWatch metrics
3. Optimize database queries
4. Enable caching
```

### Issue 5: Out of memory

```
Error: FATAL: CALL_AND_RETRY_LAST

Solution:
1. Increase instance size
2. Enable Node.js heap limit: node --max-old-space-size=512 server.js
3. Or use AWS Lambda instead
```

---

## 🔐 Security Best Practices

### ✅ Do's
- ✅ Use IAM roles (never hardcode credentials)
- ✅ Use security groups to limit access
- ✅ Enable SSH key pair (no password login)
- ✅ Use HTTPS (SSL certificate)
- ✅ Enable VPC encryption
- ✅ Monitor with CloudWatch
- ✅ Use S3 versioning
- ✅ Enable S3 access logging
- ✅ Use IAM policy for least privilege

### ❌ Don'ts
- ❌ Don't use default security groups
- ❌ Don't open SSH to 0.0.0.0/0 (restrict to your IP)
- ❌ Don't store credentials in code
- ❌ Don't use Access Keys for EC2 (use IAM role)
- ❌ Don't disable security groups
- ❌ Don't make S3 bucket public
- ❌ Don't use root account for production
- ❌ Don't skip monitoring

---

## 📈 Scale to Production

### Upgrade to Production

```
1. Domain:
   - Register domain (Route 53)
   - Point to EC2 public IP
   
2. Load Balancing:
   - Create ALB (Application Load Balancer)
   - Attach to auto-scaling group
   
3. Database:
   - Migrate to RDS (managed database)
   - Enable multi-AZ
   
4. Caching:
   - Setup ElastiCache (Redis)
   - Cache product data
   
5. CDN:
   - CloudFront for S3
   - Cache images globally
```

### Cost Estimate (Production)

| Service | Monthly Cost |
|---------|------------|
| EC2 t3.small | $20-25 |
| S3 (100GB) | $2.30 |
| Data transfer | ~$9 |
| RDS (optional) | $15-30 |
| **Total** | **$46-67/month** |

---

## 📞 Support & Resources

- [AWS EC2 Documentation](https://docs.aws.amazon.com/ec2/)
- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
- [AWS IAM Best Practices](https://docs.aws.amazon.com/iam/latest/userguide/best-practices.html)
- [Node.js AWS SDK](https://docs.aws.amazon.com/sdk-for-javascript/)
- [AWS Free Tier](https://aws.amazon.com/free/)

---

## ✅ Deployment Checklist

- [ ] IAM Role created with S3 permissions
- [ ] S3 bucket created (ecommerce-lab04-images)
- [ ] EC2 instance launched (t3.micro)
- [ ] Security group configured (SSH, HTTP, HTTPS, 3000)
- [ ] Node.js 18.x installed
- [ ] Git cloned repository
- [ ] npm install completed
- [ ] .env file created with AWS config
- [ ] Application started (PM2 or systemd)
- [ ] Login page accessible
- [ ] S3 upload tested
- [ ] CloudWatch monitoring enabled
- [ ] Backup & disaster recovery planned

---

**🎉 Deployment Completed!**

Your e-commerce application is now running on AWS EC2 with S3 storage! 🚀

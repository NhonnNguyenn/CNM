# 🚀 Quick Deploy Reference Card

⚠️ **IMPORTANT: These commands are for LINUX EC2, not Windows!**
- Commands in **gray boxes** → Run in AWS Console (web browser) ✓
- Commands in **code blocks** → Run in EC2 Terminal (after SSH) ✓
- Do NOT run EC2 commands in Windows PowerShell ✗

---

## ⚡ 5-Minute Deploy Checklist

### Phase 1: AWS Setup (10-15 min)

```bash
# 1️⃣ Tạo IAM Role
AWS Console → IAM → Roles → Create Role
- Trusted entity: EC2
- Attach: AmazonS3FullAccess (hoặc custom policy)
- Name: ecommerce-ec2-role

# 2️⃣ Tạo S3 Bucket
AWS Console → S3 → Create Bucket
- Name: ecommerce-lab04-images
- Region: ap-southeast-1
- Block public access: ✓ All
- Versioning: ✓ Enable (optional)

# 3️⃣ Launch EC2 Instance
AWS Console → EC2 → Launch Instances
- AMI: Ubuntu 22.04 LTS
- Type: t3.micro (free tier)
- Storage: 20GB gp3
- IAM role: ecommerce-ec2-role
- Security group: Allow SSH(22), HTTP(80), HTTPS(443), TCP(3000)
- Key pair: ecommerce-lab04-key
```

### Phase 2: Application Setup (5-10 min)

```bash
# 4️⃣ Connect to EC2 ← Run THIS in Windows PowerShell or Terminal
ssh -i ecommerce-lab04-key.pem ubuntu@YOUR_PUBLIC_IP
```

**Now you're IN the EC2 instance. Run these commands:**

```bash
# 5️⃣ Install Runtime ← Run in EC2 terminal (after SSH)
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs git

# 6️⃣ Deploy Application
cd ~
git clone YOUR_REPO ecommerce-app
cd ecommerce-app
npm install

# 7️⃣ Configure .env
cat > .env << EOF
PORT=3000
NODE_ENV=production
AWS_REGION=ap-southeast-1
S3_BUCKET_NAME=ecommerce-lab04-images
SESSION_SECRET=$(openssl rand -base64 32)
EOF

# 8️⃣ Start Application
npm install -g pm2
pm2 start server.js --name "ecommerce-app"
pm2 save
pm2 startup

# 9️⃣ Verify
curl http://localhost:3000/login
```

### Phase 3: Verification (2-3 min)

```bash
# 🟢 Test Web Access
http://YOUR_PUBLIC_IP:3000

# 🟢 Login
admin / admin123

# 🟢 Test S3 Upload
/products/create/form → Upload image → Save

# 🟢 Check Status
pm2 status
pm2 logs ecommerce-app
```

---

## 📋 Commands Cheat Sheet

### SSH Connection
```bash
# First time (from local machine)
chmod 400 ecommerce-lab04-key.pem
ssh -i ecommerce-lab04-key.pem ubuntu@54.123.45.67

# Subsequent times (if config .ssh/config)
ssh ecommerce-app
```

### Application Management
```bash
# Start
pm2 start server.js --name "ecommerce-app"

# Stop
pm2 stop ecommerce-app

# Restart
pm2 restart ecommerce-app

# Logs
pm2 logs ecommerce-app
pm2 logs ecommerce-app --lines 100

# Monitor
pm2 monit
pm2 status
```

### S3 Verification
```bash
# List objects (from EC2)
aws s3 ls s3://ecommerce-lab04-images/products/ --region ap-southeast-1

# Check IAM role
curl http://169.254.169.254/latest/meta-data/iam/security-credentials/

# Test S3 access
aws s3 ls --region ap-southeast-1
```

### System Monitoring
```bash
# Check memory
free -h

# Check disk
df -h

# Check CPU
top

# Check ports
netstat -tlnp | grep 3000

# Check Node processes
ps aux | grep node
```

---

## 🔧 Common Issues & Quick Fixes

| Issue | Command |
|-------|---------|
| App won't start | `pm2 logs ecommerce-app` |
| S3 upload fails | `curl http://169.254.169.254/latest/meta-data/iam/info` |
| Port 3000 in use | `lsof -i :3000 && kill -9 PID` |
| Out of disk space | `df -h && rm -rf /tmp/*` |
| Node process crashed | `pm2 restart ecommerce-app` |
| Can't SSH | Check security group SSH rule & key pair |

---

## 📊 Monitoring URLs

```
AWS Console:
- Dashboard: https://console.aws.amazon.com/
- EC2 Instances: https://console.aws.amazon.com/ec2/v2/
- S3 Buckets: https://s3.console.aws.amazon.com/
- CloudWatch: https://console.aws.amazon.com/cloudwatch/
- IAM Roles: https://console.aws.amazon.com/iam/home?#/roles/

Application:
- Login: http://YOUR_PUBLIC_IP:3000/login
- Products: http://YOUR_PUBLIC_IP:3000/products
- Dashboard: http://YOUR_PUBLIC_IP:3000/dashboard (after login)
```

---

## 🔐 Security Checklist

- [ ] SSH key pair saved securely
- [ ] Security group allows only needed ports
- [ ] IAM role attached to EC2 (no Access Keys)
- [ ] S3 bucket NOT public
- [ ] CloudWatch monitoring enabled
- [ ] Backups configured (S3 versioning)
- [ ] SSH restricted to your IP (not 0.0.0.0/0)
- [ ] Production: Use HTTPS (SSL certificate)
- [ ] Production: Use Nginx reverse proxy

---

## 💰 Cost Optimization

### Free Tier (12 months)
- EC2 t3.micro: 750 hours/month ✓ Free
- S3: 5GB storage ✓ Free
- Data transfer: 100GB/month (free tier) ✓ Free

### After Free Tier
- Keep using t3.micro: **~$0.0104/hour** = **~$7.50/month**
- S3 storage: **$0.023/GB** = **$2.30 for 100GB**
- Data transfer: **$0.09/GB** outbound
- **Total: ~$10-15/month** (very cheap!)

### Save More
```
1. Use S3 Intelligent-Tiering
2. Enable S3 Lifecycle (delete old images)
3. Use CloudFront CDN for images
4. Stop instance when not in use
5. Use Reserved Instances (1-3 year discount)
```

---

## 📈 Scaling Guide

### Small Traffic (Current Setup)
- t3.micro EC2
- In-memory arrays
- Single instance
- S3 for images

### Medium Traffic (1000+ DAU)
- t3.small EC2
- RDS PostgreSQL
- Auto-scaling group (2-5 instances)
- CloudFront CDN
- ElastiCache Redis

### Large Traffic (10000+ DAU)
- t3.medium EC2 (or larger)
- RDS Multi-AZ
- Auto-scaling (5-20 instances)
- Application Load Balancer
- CloudFront + S3
- ElastiCache cluster
- DynamoDB (optional)

---

## 🆘 Emergency Recovery

### If Instance Crashes
```bash
# SSH vào instance khác hoặc local
# Tạo AMI (backup image)
aws ec2 create-image --instance-id i-xxxxx --name ecommerce-backup

# Restore từ AMI
AWS Console → EC2 → Launch from AMI → Select backup
```

### If S3 Bucket Deleted
```bash
# S3 versioning restore
AWS S3 Console → Bucket → Versions → Restore
```

### If .env Lost
```bash
# Tạo lại .env
nano .env

# Copy từ GitHub repo (nếu committed)
git checkout .env
```

---

## 📞 Quick Support

| Need | Action |
|------|--------|
| AWS Help | AWS Support → Create Case |
| Node.js Issue | [nodejs.org](https://nodejs.org) |
| AWS SDK Help | [AWS JS SDK Docs](https://docs.aws.amazon.com/sdk-for-javascript/) |
| S3 Problems | [S3 Troubleshooting](https://docs.aws.amazon.com/s3/latest/userguide/troubleshooting.html) |
| EC2 Issue | [EC2 Help](https://docs.aws.amazon.com/ec2/) |

---

## ✅ Deployment Status

**Current:** ✓ Ready to deploy  
**Last Updated:** January 29, 2026  
**Environment:** Ubuntu 22.04 LTS + Node.js 18.x + AWS S3

🎉 **Ready to go live!**

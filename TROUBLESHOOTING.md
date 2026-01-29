# 🔧 Troubleshooting Guide - AWS EC2 Deployment

## 📋 Table of Contents
1. [Connection Issues](#connection-issues)
2. [Application Issues](#application-issues)
3. [S3/AWS Issues](#s3aws-issues)
4. [Performance Issues](#performance-issues)
5. [Security Issues](#security-issues)
6. [Data Issues](#data-issues)

---

## Connection Issues

### Issue: Cannot SSH to EC2 Instance

**Error:**
```
Permission denied (publickey)
Connection timeout
Network unreachable
```

**Cause:**
- Incorrect key pair format
- Wrong permissions on .pem file
- Security group blocks SSH
- Instance not running
- Wrong IP address
- Wrong username

**Solutions:**

```bash
# 1. Check key pair format
file ecommerce-lab04-key.pem
# Should be: ASCII text, with very long lines

# 2. Fix permissions
chmod 400 ecommerce-lab04-key.pem
ls -la ecommerce-lab04-key.pem
# Should show: -r--------

# 3. Verify correct username (not root!)
ssh -i ecommerce-lab04-key.pem ubuntu@54.123.45.67
# NOT: root@54.123.45.67

# 4. Test with verbose output
ssh -vvv -i ecommerce-lab04-key.pem ubuntu@54.123.45.67

# 5. Check security group
# AWS Console → Security Groups → ecommerce-sg
# Should have rule: SSH (22) from YOUR_IP
```

**Prevention:**
- Store key pair securely
- Don't share key pair
- Use consistent username (ubuntu for Ubuntu AMI)

---

### Issue: Connection Timeout

**Error:**
```
ssh: connect to host 54.123.45.67 port 22: Connection refused/timed out
```

**Solutions:**

```bash
# 1. Check if instance is running
aws ec2 describe-instances --instance-ids i-xxxxx --region ap-southeast-1

# 2. Check if instance has public IP
aws ec2 describe-instances --query 'Reservations[0].Instances[0].PublicIpAddress'

# 3. Check security group allows SSH
aws ec2 describe-security-groups --group-ids sg-xxxxx

# 4. Wait for instance to fully start (5+ minutes)
sleep 300
ssh -i ecommerce-lab04-key.pem ubuntu@IP

# 5. Check if VPC/subnet route to internet
# AWS Console → Subnets → Route Tables
```

---

## Application Issues

### Issue: Application Won't Start

**Error:**
```
npm ERR! code ENOENT
Cannot find module '@aws-sdk/client-s3'
SyntaxError: Unexpected token
Error: listen EADDRINUSE: address already in use :::3000
```

**Solutions:**

```bash
# 1. Check npm install completed
npm list
npm ls --depth=0

# 2. Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# 3. Check syntax
node -c server.js
node -c src/config/awsConfig.js

# 4. Check if port 3000 is free
sudo lsof -i :3000
# Kill process if needed:
kill -9 PID

# 5. Try starting with direct node
node server.js

# 6. Check Node.js version
node --version  # Should be 18.x.x or higher

# 7. Check disk space
df -h
# If low: rm -rf /tmp/* old_backups/

# 8. Check logs
pm2 logs ecommerce-app
journalctl -u ecommerce -n 50
```

---

### Issue: Application Crashes After Start

**Error:**
```
pm2 Error: Application crashed
FATAL: CALL_AND_RETRY_LAST Allocation failed
Cannot allocate memory
```

**Solutions:**

```bash
# 1. Check memory usage
free -h
top -b -n 1 | head -20

# 2. Check if memory leaks
ps aux | grep node

# 3. Increase Node.js heap
node --max-old-space-size=512 server.js

# 4. Check application logs
pm2 logs ecommerce-app --lines 100

# 5. Upgrade instance type (t3.micro → t3.small)
# AWS Console → Stop instance → Change type → Start

# 6. Enable swap memory (temporary fix)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

---

### Issue: Application Running but Not Accessible

**Error:**
```
http://IP:3000 → Connection refused
ERR_CONNECTION_REFUSED
```

**Solutions:**

```bash
# 1. Check if process is running
pm2 status
ps aux | grep node

# 2. Check if listening on port 3000
sudo netstat -tlnp | grep 3000
sudo lsof -i :3000

# 3. Check firewall
sudo ufw status
# If enabled:
sudo ufw allow 3000

# 4. Check application logs
pm2 logs ecommerce-app

# 5. Test locally on EC2
curl http://localhost:3000/login
curl -v http://localhost:3000/login  # verbose

# 6. Check if bound to wrong interface
# .env PORT should be 3000
# server.js should listen on all interfaces (0.0.0.0)

# 7. Check Network ACLs
# AWS Console → Network ACLs → Check inbound rules
```

---

### Issue: Page Loads But Shows Error

**Error:**
```
Cannot GET /login
404 Not Found
500 Internal Server Error
```

**Solutions for 404:**
```bash
# 1. Check routes are correct
grep -r "router.get" src/routes/

# 2. Verify view files exist
ls -la views/
# Should have login.ejs, dashboard.ejs, etc.

# 3. Check view engine
grep "view engine" server.js
# Should have: app.set('view engine', 'ejs')

# 4. Check for middleware order
grep "app.use" server.js
# Routes should be after middleware
```

**Solutions for 500:**
```bash
# 1. Check error logs
pm2 logs ecommerce-app | grep Error

# 2. Check database (arrays in memory)
node -e "require('./src/models/database')" && echo "Database OK"

# 3. Check authentication
# Verify auth middleware not blocking

# 4. Check .env loaded
pm2 logs ecommerce-app | grep "AWS\|S3"
```

---

## S3/AWS Issues

### Issue: S3 Upload Fails

**Error:**
```
AccessDenied: Access Denied
NoCredentialsError: Missing credentials in config
InvalidBucketName
NoSuchBucket: The specified bucket does not exist
```

**Solutions:**

```bash
# 1. Check IAM role attached to instance
aws ec2 describe-instances --instance-ids i-xxxxx \
  --query 'Reservations[0].Instances[0].IamInstanceProfile'

# 2. Verify IAM role has S3 permissions
aws iam list-attached-role-policies --role-name ecommerce-ec2-role

# 3. Test credentials from instance metadata
curl http://169.254.169.254/latest/meta-data/iam/security-credentials/ecommerce-ec2-role

# 4. Test S3 access
aws s3 ls s3://ecommerce-lab04-images/ --region ap-southeast-1

# 5. Check bucket exists
aws s3 ls --region ap-southeast-1 | grep ecommerce-lab04-images

# 6. Check bucket name in .env
cat .env | grep S3_BUCKET_NAME
# Should match: ecommerce-lab04-images

# 7. Check AWS region
cat .env | grep AWS_REGION
# Should match where bucket is created

# 8. Check IAM policy
aws iam get-role-policy --role-name ecommerce-ec2-role --policy-name ecommerce-s3-policy
```

**Policy Check:**
```json
{
  "Action": [
    "s3:PutObject",      // ← needed for upload
    "s3:GetObject",      // ← needed to read
    "s3:DeleteObject",   // ← needed for delete
    "s3:ListBucket",     // ← needed to list
    "s3:HeadBucket"      // ← needed to check exists
  ],
  "Resource": [
    "arn:aws:s3:::ecommerce-lab04-images",
    "arn:aws:s3:::ecommerce-lab04-images/*"
  ]
}
```

---

### Issue: S3 Upload Works but Image Not Visible

**Error:**
```
File uploaded but returns 404 when accessing
Image URL broken
```

**Solutions:**

```bash
# 1. Check S3 bucket permissions
aws s3api get-bucket-acl --bucket ecommerce-lab04-images

# 2. Check if object public
aws s3api head-object --bucket ecommerce-lab04-images \
  --key "products/xxx.jpg"

# 3. List objects in bucket
aws s3 ls s3://ecommerce-lab04-images/products/ --region ap-southeast-1

# 4. Check URL format
# Should be: https://ecommerce-lab04-images.s3.ap-southeast-1.amazonaws.com/products/xxx.jpg
# NOT: http:// (should be https://)
# NOT: missing region

# 5. Check CORS policy (if accessing from browser)
aws s3api get-bucket-cors --bucket ecommerce-lab04-images

# 6. Check object ACL
aws s3api get-object-acl --bucket ecommerce-lab04-images --key "products/xxx.jpg"
```

---

### Issue: S3 Delete Fails

**Error:**
```
Cannot delete object from S3
DeleteObjectCommand failed
AccessDenied on delete
```

**Solutions:**

```bash
# 1. Check s3:DeleteObject permission
aws iam get-role-policy --role-name ecommerce-ec2-role --policy-name ecommerce-s3-policy

# 2. Test manual delete
aws s3 rm s3://ecommerce-lab04-images/products/test.jpg --region ap-southeast-1

# 3. Check if object exists
aws s3 ls s3://ecommerce-lab04-images/products/ --region ap-southeast-1

# 4. Check if S3 versioning interfering
aws s3api get-bucket-versioning --bucket ecommerce-lab04-images

# 5. Check if object locked (if object lock enabled)
aws s3api get-object-legal-hold --bucket ecommerce-lab04-images --key "products/xxx.jpg"

# 6. Check CloudTrail logs
# AWS Console → CloudTrail → Event history → Filter "DeleteObject"
```

---

## Performance Issues

### Issue: Slow Page Loads

**Error:**
```
Pages take 5+ seconds to load
High response time
Timeouts
```

**Solutions:**

```bash
# 1. Check server resource usage
top -b -n 1
free -h
df -h

# 2. Check network latency
ping -c 4 8.8.8.8

# 3. Check application response time
time curl http://localhost:3000/login

# 4. Check if disk I/O bottleneck
iostat 1 5

# 5. Upgrade instance type
# t3.micro → t3.small (double CPU/memory)
# AWS Console → Instance → Instance Type → Change

# 6. Enable CloudFront CDN for S3
# AWS Console → CloudFront → Create distribution
# Origin: S3 bucket
# This caches images globally

# 7. Check database (arrays)
# In-memory arrays should be fast
# If slow, data size might be large

# 8. Enable compression
# Add to server.js:
const compression = require('compression');
app.use(compression());
```

---

### Issue: High CPU Usage

**Error:**
```
CPU 80-100%
CloudWatch shows high CPU
Instance unresponsive
```

**Solutions:**

```bash
# 1. Check what's using CPU
top -b -n 1 | head -15
ps aux --sort=-%cpu | head

# 2. Check if Node.js process spinning
strace -p PID  # might show busy loop

# 3. Check application for infinite loops
# Review recent code changes
git diff HEAD~5

# 4. Check for runaway connections
netstat -an | grep ESTABLISHED | wc -l

# 5. Restart application
pm2 restart ecommerce-app

# 6. Upgrade instance type
# More CPU cores will help

# 7. Enable auto-scaling
# AWS EC2 → Auto Scaling Groups → Create
# This adds more instances when CPU high
```

---

### Issue: High Memory Usage

**Error:**
```
Memory 80-100%
Swap usage high
Application crashes with OOM
```

**Solutions:**

```bash
# 1. Check memory
free -h
ps aux --sort=-%mem | head

# 2. Check for memory leaks
node --inspect server.js
# Use Chrome DevTools to profile

# 3. Restart application
pm2 restart ecommerce-app

# 4. Increase max-old-space-size
node --max-old-space-size=512 server.js
# Or in PM2 ecosystem config:
# "node_args": "--max-old-space-size=512"

# 5. Check database size
# If many products, might need to paginate

# 6. Upgrade instance type
# t3.micro (1GB) → t3.small (2GB)

# 7. Enable swap (temporary)
sudo swapon -s  # check current swap
# Or create swap file (see earlier)
```

---

## Security Issues

### Issue: Credentials Exposed

**Error:**
```
AWS_ACCESS_KEY_ID in logs
AWS_SECRET_ACCESS_KEY in code
Credentials leaked on GitHub
```

**Solutions:**

```bash
# 1. Check if credentials in code
grep -r "AWS_ACCESS_KEY_ID" src/
grep -r "AWS_SECRET_ACCESS_KEY" src/
# Should return NOTHING

# 2. Check .env not committed
git log --full-history -- .env
# Should show: deleted or never added

# 3. If leaked, rotate credentials immediately
aws iam delete-access-key --access-key-id AKIAXXXXXXXX
aws iam create-access-key --user-name username

# 4. Revoke old credentials
# AWS Console → IAM → Users → Security credentials

# 5. Remove from git history (if committed)
git filter-branch --tree-filter 'rm -f .env' HEAD
# DANGEROUS - requires force push

# 6. Verify IAM role being used
curl http://169.254.169.254/latest/meta-data/iam/security-credentials/

# 7. Rotate .env SECRET
SESSION_SECRET=$(openssl rand -base64 32)
# Update .env
# Restart application
```

---

### Issue: S3 Bucket Public (Security Risk!)

**Error:**
```
S3 bucket is public
Anyone can read/write files
Images accessible without authentication
```

**Solutions:**

```bash
# 1. Check bucket ACL
aws s3api get-bucket-acl --bucket ecommerce-lab04-images
# Should NOT show public grantees

# 2. Block public access
aws s3api put-public-access-block --bucket ecommerce-lab04-images \
  --public-access-block-configuration \
  "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"

# 3. Verify no public policy
aws s3api get-bucket-policy --bucket ecommerce-lab04-images
# Should NOT allow "Principal": "*"

# 4. Enable versioning for recovery
aws s3api put-bucket-versioning --bucket ecommerce-lab04-images \
  --versioning-configuration Status=Enabled

# 5. Enable encryption
aws s3api put-bucket-encryption --bucket ecommerce-lab04-images \
  --server-side-encryption-configuration '{
    "Rules": [{
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      }
    }]
  }'

# 6. Enable logging
aws s3api put-bucket-logging --bucket ecommerce-lab04-images \
  --bucket-logging-status '{
    "LoggingEnabled": {
      "TargetBucket": "ecommerce-lab04-images",
      "TargetPrefix": "logs/"
    }
  }'
```

---

### Issue: Unauthorized S3 Access

**Error:**
```
403 Forbidden
Access Denied
NoSuchKey
```

**Solutions:**

```bash
# 1. Check IAM role permissions
aws iam get-role-policy --role-name ecommerce-ec2-role \
  --policy-name ecommerce-s3-policy

# 2. Check bucket policy
aws s3api get-bucket-policy --bucket ecommerce-lab04-images

# 3. Check bucket ACL doesn't restrict
aws s3api get-bucket-acl --bucket ecommerce-lab04-images

# 4. Test with AWS CLI
aws s3 cp test.txt s3://ecommerce-lab04-images/ --region ap-southeast-1

# 5. If still fails, check CloudTrail
# AWS Console → CloudTrail → Event history
# Filter by "AccessDenied" events

# 6. Update IAM policy if needed
# Make sure actions include: s3:GetObject, s3:PutObject, s3:DeleteObject
```

---

## Data Issues

### Issue: Product Data Lost

**Error:**
```
Products missing
Product count reset
In-memory array cleared
```

**Cause:**
- Application restarted (in-memory arrays lost)
- No persistence to database

**Solutions:**

```bash
# 1. Restart application (will reload initial products)
pm2 restart ecommerce-app

# 2. Check if products in code
cat src/models/database.js | grep "iPhone 15"

# 3. Add more products in database.js
# Add to this.products array

# 4. Consider migrating to persistent database:
# → RDS PostgreSQL
# → DynamoDB
# → MongoDB Atlas

# 5. For now, in-memory only in single instance
# Auto-scaling won't work well (each instance different data)
```

**Prevention:**
- Add persistent database (RDS)
- Or add products to database.js initial data
- Or use S3 for backup/restore

---

### Issue: S3 Images Lost

**Error:**
```
Image file deleted
Cannot find image
404 when accessing image
```

**Solutions:**

```bash
# 1. Check if versioning enabled
aws s3api get-bucket-versioning --bucket ecommerce-lab04-images

# 2. Restore from version
aws s3api get-object --bucket ecommerce-lab04-images \
  --key "products/xxx.jpg" \
  --version-id "VERSION_ID" restored.jpg

# 3. List object versions
aws s3api list-object-versions --bucket ecommerce-lab04-images \
  --prefix "products/"

# 4. If no versioning, data is lost
# Only option: restore from backup (if exists)

# 5. Enable versioning for future
aws s3api put-bucket-versioning --bucket ecommerce-lab04-images \
  --versioning-configuration Status=Enabled

# 6. Consider cross-region replication
# AWS Console → S3 → Bucket → Replication rules
```

---

## Log Files & Debugging

### Where to Find Logs

```bash
# Application logs (PM2)
pm2 logs ecommerce-app
pm2 logs ecommerce-app --lines 100
pm2 logs ecommerce-app --err

# System logs (systemd)
journalctl -u ecommerce -f
journalctl -u ecommerce -n 50
journalctl -u ecommerce --since "2024-01-29 10:00:00"

# System logs
syslog /var/log/syslog
dmesg

# Nginx logs (if using Nginx reverse proxy)
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# AWS CloudTrail
# Console → CloudTrail → Event history

# CloudWatch Logs
# Console → CloudWatch → Logs → Log groups
```

### Collect Debug Info

```bash
#!/bin/bash
# Save this as debug.sh

echo "=== SYSTEM INFO ==="
uname -a
df -h
free -h
top -b -n 1

echo ""
echo "=== NODE.JS INFO ==="
node --version
npm --version

echo ""
echo "=== PROCESS INFO ==="
ps aux | grep node
netstat -tlnp | grep 3000

echo ""
echo "=== APPLICATION LOGS ==="
pm2 logs ecommerce-app --lines 50

echo ""
echo "=== AWS INFO ==="
aws s3 ls --region ap-southeast-1
aws ec2 describe-instances --instance-ids i-xxxxx

echo ""
echo "=== .ENV CHECK (sanitized) ==="
cat .env | grep -v SECRET

echo ""
echo "Debug info saved!"
```

Run: `bash debug.sh > debug_report.txt`

---

## 🆘 Still Having Issues?

### Check These First

1. **Basic connectivity**: `ping -c 4 8.8.8.8`
2. **Port open**: `sudo lsof -i :3000`
3. **Application running**: `ps aux | grep node`
4. **Logs**: `pm2 logs ecommerce-app --lines 100`
5. **AWS IAM**: `curl http://169.254.169.254/latest/meta-data/iam/info`

### Ask for Help with

1. **Full error message** (not summarized)
2. **Logs** (last 50 lines minimum)
3. **AWS configuration** (region, bucket name, etc.)
4. **Steps to reproduce** (what you did when error occurred)
5. **Instance type & size** (t3.micro, t3.small, etc.)

### Escalation Path

```
1. Check logs & debug info
2. Check AWS Console (CloudWatch, CloudTrail)
3. Check AWS documentation
4. AWS Support (if paid plan)
5. GitHub Issues (for application code)
```

---

**Last Updated:** January 29, 2026  
**Tested On:** Ubuntu 22.04 LTS + Node.js 18.x + AWS EC2

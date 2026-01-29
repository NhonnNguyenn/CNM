# 📋 Complete Deployment Checklist

## 🎯 Pre-Deployment (Local Machine)

### Code Review
- [ ] All syntax errors fixed
- [ ] No hardcoded credentials
- [ ] .env.example created
- [ ] README.md updated
- [ ] Git repository ready
- [ ] Latest code committed

### Testing
- [ ] Login works (admin/admin123)
- [ ] Product CRUD works
- [ ] Image upload works (local)
- [ ] Delete removes image
- [ ] No console errors

### Dependencies
- [ ] package.json updated
- [ ] npm install works
- [ ] All packages compatible
- [ ] No deprecated packages
- [ ] Lock file (package-lock.json) committed

---

## ☁️ AWS Account Setup (5-15 minutes)

### IAM Configuration
- [ ] AWS account active
- [ ] Billing enabled
- [ ] IAM user created (NOT root)
- [ ] IAM role created: `ecommerce-ec2-role`
  - [ ] Trust relationship: EC2 service
  - [ ] Permissions: S3 (PutObject, GetObject, DeleteObject)
  - [ ] Policy: `ecommerce-s3-policy` attached
- [ ] Access keys NOT generated (using IAM role instead)

### S3 Bucket Setup
- [ ] Bucket created: `ecommerce-lab04-images`
- [ ] Region: `ap-southeast-1` (or your region)
- [ ] ACL: Private
- [ ] Block public access: ✓ All enabled
- [ ] Versioning: ✓ Enabled
- [ ] Encryption: ✓ Enabled
- [ ] Tags added:
  - [ ] Environment: Production
  - [ ] Application: Ecommerce
- [ ] Lifecycle policy created (optional):
  - [ ] Delete objects after 90 days
  - [ ] Transition to Glacier after 30 days

### VPC & Security
- [ ] VPC created/selected
- [ ] Subnet selected
- [ ] Security group created: `ecommerce-sg`
  - [ ] SSH (22) from YOUR_IP
  - [ ] HTTP (80) from 0.0.0.0/0
  - [ ] HTTPS (443) from 0.0.0.0/0
  - [ ] TCP 3000 from 0.0.0.0/0

---

## 🖥️ EC2 Instance Setup (5-10 minutes)

### Launch Instance
- [ ] AMI selected: Ubuntu 22.04 LTS
- [ ] Instance type: t3.micro (free tier) or t3.small
- [ ] Key pair created: `ecommerce-lab04-key`
  - [ ] .pem file downloaded & secured
  - [ ] Permissions: `chmod 400`
- [ ] Storage configured: 20GB gp3
- [ ] IAM instance profile: `ecommerce-ec2-role`
- [ ] Public IP: ✓ Auto-assign enabled
- [ ] Monitoring: ✓ CloudWatch enabled
- [ ] User data script (optional): Empty for now
- [ ] Tags added:
  - [ ] Name: ecommerce-app
  - [ ] Environment: Production

### Post-Launch
- [ ] Instance running (status checks passing)
- [ ] Public IPv4 address noted
- [ ] Elastic IP assigned (optional but recommended)
- [ ] CloudWatch alarms created (optional)
- [ ] Backup plan configured

---

## 📦 Application Deployment (10-15 minutes)

### SSH Connection
- [ ] SSH key pair properly configured
- [ ] Can connect: `ssh -i key.pem ubuntu@IP`
- [ ] No permission denied errors
- [ ] Ubuntu system accessible

### System Update
- [ ] `sudo apt update` completed
- [ ] `sudo apt upgrade -y` completed
- [ ] No errors or conflicts

### Install Runtime
- [ ] Node.js 18.x installed
  - [ ] Verify: `node --version` (v18.x.x)
- [ ] npm installed
  - [ ] Verify: `npm --version` (9.x.x+)
- [ ] Git installed
  - [ ] Verify: `git --version` (2.x.x+)
- [ ] curl installed

### Deploy Code
- [ ] Repository cloned or uploaded
- [ ] Project structure correct
- [ ] `npm install` completed successfully
- [ ] No WARN or ERR messages (OK to have some WARN)
- [ ] node_modules folder present
- [ ] package-lock.json committed

### Environment Configuration
- [ ] `.env` file created
- [ ] `.env` entries:
  - [ ] PORT=3000
  - [ ] NODE_ENV=production
  - [ ] AWS_REGION=ap-southeast-1
  - [ ] S3_BUCKET_NAME=ecommerce-lab04-images
  - [ ] SESSION_SECRET=<random string>
- [ ] `.env` NOT committed to git
- [ ] `.env` has proper permissions: `chmod 600`

### AWS Configuration Verification
- [ ] AWS SDK loads without error
- [ ] IAM role metadata accessible
  - [ ] Verify: `curl http://169.254.169.254/latest/meta-data/iam/info`
- [ ] S3 bucket accessible from EC2
  - [ ] Verify: `aws s3 ls s3://ecommerce-lab04-images --region ap-southeast-1`
- [ ] No credentials in code
- [ ] No AWS_ACCESS_KEY_ID in .env
- [ ] No AWS_SECRET_ACCESS_KEY in .env

---

## 🚀 Application Startup (5 minutes)

### Method 1: PM2 (Recommended)
- [ ] PM2 installed: `npm install -g pm2`
- [ ] PM2 started application: `pm2 start server.js --name "ecommerce-app"`
- [ ] PM2 status shows online: `pm2 status`
- [ ] PM2 logs show no errors: `pm2 logs`
- [ ] PM2 configured for reboot: `pm2 startup` + `pm2 save`
- [ ] Ecosystem.config.js created (optional)

### Method 2: systemd Service
- [ ] Service file created: `/etc/systemd/system/ecommerce.service`
- [ ] Service enabled: `sudo systemctl enable ecommerce`
- [ ] Service started: `sudo systemctl start ecommerce`
- [ ] Service status: `sudo systemctl status ecommerce`
- [ ] Service logs: `journalctl -u ecommerce -f`
- [ ] Restart policy configured

### Method 3: Direct Start (Development only)
- [ ] Application starts: `npm start`
- [ ] Server listens on port 3000
- [ ] No errors in console

### Application Verification
- [ ] Application listening on port 3000
  - [ ] Verify: `lsof -i :3000`
- [ ] No port conflicts
- [ ] No process crashes
- [ ] Memory usage acceptable
- [ ] CPU usage reasonable

---

## 🌐 Network & Access Verification (5 minutes)

### Local Testing (on EC2)
- [ ] `curl http://localhost:3000/login` returns 200
- [ ] Login page HTML returned
- [ ] Static files served correctly
- [ ] No 404 errors

### Remote Testing (from local machine)
- [ ] `http://YOUR_PUBLIC_IP:3000/` accessible
- [ ] Login page loads in browser
- [ ] Page renders correctly
- [ ] All CSS/JS loaded
- [ ] No mixed content warnings

### Firewall & Security Groups
- [ ] Security group rules applied
- [ ] Inbound SSH (22): Allowed from YOUR_IP
- [ ] Inbound HTTP (80): Allowed from 0.0.0.0/0
- [ ] Inbound HTTPS (443): Allowed from 0.0.0.0/0
- [ ] Inbound TCP (3000): Allowed from 0.0.0.0/0
- [ ] No unexpected outbound restrictions

---

## 🔑 Authentication Testing (3-5 minutes)

### Login Test
- [ ] Navigate to `http://IP:3000/login`
- [ ] Username field works
- [ ] Password field works
- [ ] Submit button works
- [ ] Admin login works: admin / admin123
  - [ ] Redirects to /dashboard
  - [ ] Session created
- [ ] Staff login works: staff / staff123
  - [ ] Redirects to /dashboard
  - [ ] Different permissions
- [ ] Invalid credentials show error

### Dashboard Verification
- [ ] Dashboard loads
- [ ] User info displayed correctly
- [ ] Statistics show
- [ ] Categories listed
- [ ] Products displayed
- [ ] Navigation menu works

---

## 📸 S3 Integration Testing (5-10 minutes)

### Upload Test
- [ ] Navigate to `/products/create/form`
- [ ] Product form loads
- [ ] File input visible
- [ ] Can select image file
- [ ] Submit works
- [ ] No JavaScript errors

### S3 Verification
- [ ] Image uploaded to S3
  - [ ] Verify: `aws s3 ls s3://ecommerce-lab04-images/products/ --region ap-southeast-1`
- [ ] Correct bucket used
- [ ] Correct prefix used (`products/`)
- [ ] File size correct
- [ ] File permissions correct

### Product Verification
- [ ] Product created in database
- [ ] S3 key stored in database
- [ ] URL generated correctly
- [ ] Image displays on product page
- [ ] Image accessible

### Delete Test
- [ ] Navigate to product detail
- [ ] Delete button works
- [ ] Confirm dialog appears
- [ ] Product deleted from database
- [ ] Image deleted from S3
  - [ ] Verify: `aws s3 ls s3://ecommerce-lab04-images/products/` (file gone)
- [ ] No 404 when accessing deleted product

---

## 🔒 Security Verification

### Code Security
- [ ] No hardcoded passwords
- [ ] No hardcoded AWS keys
- [ ] No sensitive data in logs
- [ ] SQL injection prevention (if using SQL)
- [ ] XSS prevention (sanitized inputs)
- [ ] CSRF protection enabled

### AWS Security
- [ ] IAM role principle of least privilege
- [ ] S3 bucket NOT public
- [ ] S3 versioning enabled
- [ ] S3 access logging enabled (optional)
- [ ] VPC proper configuration
- [ ] Security group restrictive

### Application Security
- [ ] bcryptjs password hashing working
- [ ] Session secret is random
- [ ] HTTPS (SSL) configured (for production)
- [ ] Security headers added (optional)
- [ ] Rate limiting configured (optional)
- [ ] Input validation working

---

## 📊 Monitoring & Logging

### CloudWatch Setup
- [ ] CloudWatch monitoring enabled
- [ ] EC2 instance metrics visible
- [ ] CPU metrics showing
- [ ] Memory metrics showing
- [ ] Network metrics showing
- [ ] Disk metrics showing
- [ ] Alarms created (optional):
  - [ ] CPU > 80%
  - [ ] Memory > 80%
  - [ ] Disk > 80%

### Application Logs
- [ ] PM2 logs accessible
- [ ] Application errors logged
- [ ] S3 operations logged
- [ ] Login attempts logged
- [ ] Product operations logged
- [ ] No sensitive data in logs

### S3 Monitoring
- [ ] CloudWatch metrics enabled
- [ ] S3 access logged (optional)
- [ ] Upload count tracked
- [ ] Delete count tracked
- [ ] Cost monitoring enabled

---

## 🔄 Backup & Disaster Recovery

### EC2 Instance
- [ ] AMI created (backup image)
- [ ] Snapshots scheduled (optional)
- [ ] Recovery tested (restore from AMI)
- [ ] Restore procedure documented

### Database/Data
- [ ] Database backup created
- [ ] Backup location: S3 or EBS
- [ ] Backup schedule: Daily
- [ ] Restore tested

### S3 Bucket
- [ ] Versioning enabled
- [ ] Cross-region replication (optional)
- [ ] Lifecycle policy configured
- [ ] Restore from versioning tested

---

## 📈 Performance Optimization

### Application Performance
- [ ] Page load time < 2s
- [ ] No memory leaks
- [ ] No CPU spikes
- [ ] Database queries optimized
- [ ] Static files cached

### S3 Performance
- [ ] CloudFront CDN (optional but recommended)
- [ ] S3 request patterns optimized
- [ ] Multipart uploads for large files
- [ ] Presigned URLs for direct uploads

---

## 💰 Cost Monitoring

### Initial Setup
- [ ] AWS Billing alerts enabled
- [ ] Monthly budget set
- [ ] Cost anomaly detection enabled
- [ ] Cost tags configured

### Monthly Review
- [ ] EC2 costs tracked
- [ ] S3 storage costs tracked
- [ ] Data transfer costs tracked
- [ ] Total cost < budget
- [ ] Opportunities for optimization identified

---

## 📝 Documentation

### Deployment
- [ ] DEPLOYMENT_GUIDE.md created
- [ ] DEPLOY_QUICK_REFERENCE.md created
- [ ] README.md updated with AWS info
- [ ] AWS_SETUP.md reviewed

### Runbooks
- [ ] Startup procedure documented
- [ ] Backup procedure documented
- [ ] Recovery procedure documented
- [ ] Monitoring procedure documented
- [ ] Troubleshooting guide created

### Team Knowledge
- [ ] Team trained on deployment
- [ ] Team trained on monitoring
- [ ] Team trained on backup/recovery
- [ ] Escalation procedure documented
- [ ] On-call rotation setup

---

## ✅ Final Sign-Off

### Pre-Production
- [ ] Code review completed ✓
- [ ] All tests passing ✓
- [ ] Security scan completed ✓
- [ ] Performance tested ✓

### Go-Live
- [ ] Domain configured (if applicable)
- [ ] SSL certificate installed (if HTTPS)
- [ ] Monitoring active
- [ ] Team notified
- [ ] Runbooks prepared
- [ ] Rollback plan ready

### Post-Launch
- [ ] 24-hour monitoring
- [ ] No critical errors
- [ ] Performance acceptable
- [ ] User feedback collected
- [ ] Optimization opportunities identified

---

## 🎉 Deployment Complete!

| Item | Status |
|------|--------|
| AWS Setup | ✅ Complete |
| EC2 Instance | ✅ Running |
| Application | ✅ Deployed |
| S3 Integration | ✅ Working |
| Monitoring | ✅ Enabled |
| Backups | ✅ Configured |
| Security | ✅ Verified |

**Date Deployed:** _________________  
**Deployed By:** _________________  
**Environment:** Production  
**Version:** 1.0.0  

---

**🚀 Your e-commerce application is live on AWS!**

For issues or questions, see:
- DEPLOYMENT_GUIDE.md (detailed steps)
- DEPLOY_QUICK_REFERENCE.md (quick commands)
- AWS_SETUP.md (AWS-specific configuration)

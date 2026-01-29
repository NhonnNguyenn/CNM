# 📚 AWS Deployment Documentation Index

## Quick Navigation

### 🚀 For Immediate Deployment

1. **[DEPLOY_QUICK_REFERENCE.md](./DEPLOY_QUICK_REFERENCE.md)** - Start here!
   - ⚡ 5-minute deployment checklist
   - 📋 Commands cheat sheet
   - 🔧 Common issues & quick fixes
   - 💰 Cost optimization tips

### 📖 For Detailed Setup

2. **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - Complete step-by-step
   - ☁️ Create IAM Role
   - 🪣 Setup S3 Bucket
   - 🖥️ Launch EC2 Instance
   - 📦 Deploy Application
   - 🔐 Security best practices
   - 📈 Scaling guide

### ✅ For Verification

3. **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - Don't miss anything
   - Pre-deployment checks
   - AWS account setup
   - EC2 configuration
   - Application verification
   - S3 testing
   - Security verification
   - Performance optimization
   - Final sign-off

### 🔧 For Troubleshooting

4. **[TROUBLESHOOTING.md](./TROUBLESHOOTING.md)** - When things go wrong
   - Connection issues (SSH)
   - Application issues (startup, crashes)
   - S3/AWS issues (upload, delete)
   - Performance issues (slow, high CPU/memory)
   - Security issues (exposed credentials)
   - Data issues (lost products, images)

### 📖 For AWS Setup

5. **[AWS_SETUP.md](./AWS_SETUP.md)** - AWS-specific configuration
   - Overview & features
   - Setup instructions
   - File structure
   - Database schema
   - Monitoring & debugging
   - Cost optimization

---

## 🎯 Deployment Path

### First Time Deploy (Complete)

```
1. Read: DEPLOY_QUICK_REFERENCE.md (5 min)
   ↓
2. Follow: DEPLOYMENT_GUIDE.md (30 min)
   - Create IAM Role
   - Create S3 Bucket
   - Launch EC2
   - Deploy application
   ↓
3. Verify: DEPLOYMENT_CHECKLIST.md (20 min)
   - Test all functionality
   - Verify security
   - Check monitoring
   ↓
4. Monitor: CloudWatch (ongoing)
   - CPU usage
   - Memory usage
   - Error logs
```

**Total Time: ~60-90 minutes for complete deployment**

---

### Quick Redeploy (Updates Only)

```
1. SSH to EC2:
   ssh -i key.pem ubuntu@IP

2. Pull latest code:
   cd ecommerce-app
   git pull origin main

3. Install changes:
   npm install

4. Restart:
   pm2 restart ecommerce-app

5. Verify:
   curl http://localhost:3000/login
```

**Total Time: ~5-10 minutes**

---

## 📋 What's in Each File

### DEPLOY_QUICK_REFERENCE.md
```
✅ 5-Minute Deploy Checklist
✅ Commands Cheat Sheet
✅ Common Issues & Quick Fixes
✅ Monitoring URLs
✅ Security Checklist
✅ Cost Optimization
✅ Scaling Guide
✅ Emergency Recovery
```

### DEPLOYMENT_GUIDE.md
```
✅ Prerequisites & costs
✅ Step 1: Create IAM Role (with JSON policy)
✅ Step 2: Create S3 Bucket
✅ Step 3: Launch EC2 Instance
✅ Step 4: Setup Application (npm, git, node)
✅ Step 5: Configure & Start (PM2, systemd, nginx)
✅ Step 6: Verify Deployment
✅ Advanced Setup (reverse proxy, SSL, auto-scaling)
✅ Monitoring & Logs
✅ Troubleshooting
✅ Security Best Practices
✅ Scaling to Production
✅ References
```

### DEPLOYMENT_CHECKLIST.md
```
✅ Pre-Deployment (code, testing, dependencies)
✅ AWS Account Setup (IAM, S3, VPC, security)
✅ EC2 Instance Setup (launch, post-launch)
✅ Application Deployment (SSH, system, code)
✅ Environment Configuration (.env, AWS config)
✅ Application Startup (PM2, systemd, verification)
✅ Network & Access (testing, security groups)
✅ Authentication Testing (login, dashboard)
✅ S3 Integration Testing (upload, delete)
✅ Security Verification (code, AWS, application)
✅ Monitoring & Logging (CloudWatch, logs)
✅ Backup & Disaster Recovery
✅ Performance Optimization
✅ Cost Monitoring
✅ Documentation & Runbooks
✅ Final Sign-Off
```

### TROUBLESHOOTING.md
```
✅ Connection Issues (SSH errors, timeouts)
✅ Application Issues (won't start, crashes, 404, 500)
✅ S3/AWS Issues (upload fails, delete fails, wrong permissions)
✅ Performance Issues (slow, high CPU, high memory)
✅ Security Issues (exposed credentials, public bucket)
✅ Data Issues (products lost, images lost)
✅ Log Files & Debugging
✅ Escalation Path
```

### AWS_SETUP.md
```
✅ Overview & features
✅ Setup instructions (3 options)
✅ File structure
✅ Usage examples
✅ API flow (upload & delete)
✅ Database schema
✅ Monitoring & debugging
✅ Cost optimization
✅ Troubleshooting table
✅ Security best practices
✅ Next steps
```

---

## 🎓 Learning Path

### Beginner (First time deploying to AWS)
```
1. DEPLOY_QUICK_REFERENCE.md - Get overview
2. DEPLOYMENT_GUIDE.md Step 1-2 - AWS setup
3. DEPLOYMENT_GUIDE.md Step 3-5 - EC2 & application
4. DEPLOYMENT_CHECKLIST.md - Verify everything
5. TROUBLESHOOTING.md - If issues arise
```

### Intermediate (Second deployment)
```
1. DEPLOY_QUICK_REFERENCE.md - Quick checklist
2. DEPLOYMENT_GUIDE.md Steps 3-5 - Focus on app
3. DEPLOYMENT_CHECKLIST.md - Just verification
4. Monitor with CloudWatch
```

### Advanced (Production deployment)
```
1. DEPLOYMENT_GUIDE.md Advanced Setup - Nginx, SSL
2. DEPLOYMENT_GUIDE.md Scaling - Auto-scaling groups
3. TROUBLESHOOTING.md - For reference
4. Setup monitoring & alerts
5. Plan disaster recovery
```

---

## 🔑 Key Concepts

### IAM Role
- Replaces Access Keys on EC2
- No credentials needed in code
- Automatically managed
- **Recommended approach**

### S3 Bucket
- Upload images (products)
- Auto-delete when product deleted
- Versioning for recovery
- Private by default

### EC2 Instance
- Ubuntu 22.04 LTS
- Node.js 18.x
- t3.micro (free tier) or t3.small
- Public IP for access

### Environment Variables (.env)
- PORT=3000
- AWS_REGION=ap-southeast-1
- S3_BUCKET_NAME=ecommerce-lab04-images
- SESSION_SECRET=random

### Application Startup
- **PM2** (recommended): `pm2 start server.js`
- **systemd**: `systemctl start ecommerce`
- **Direct**: `npm start`

---

## ⚠️ Critical Points

1. **NEVER hardcode AWS credentials** - Use IAM role
2. **ALWAYS set proper .env variables** - Required for S3
3. **Check security group rules** - Port 3000 must be open
4. **Verify IAM permissions** - S3 needs: PutObject, GetObject, DeleteObject
5. **Save SSH key securely** - Don't share or lose it
6. **Enable monitoring** - CloudWatch for CPU, memory, disk
7. **Test S3 operations** - Upload & delete must work
8. **Document your deployment** - For team & recovery

---

## 📊 Estimated Costs

| Service | Free Tier | After | 
|---------|-----------|-------|
| EC2 t3.micro | 750 hrs/month | $7.50/month |
| S3 Storage | 5GB | $0.023/GB |
| Data Transfer | 100GB | $0.09/GB |
| **Total** | **$0** | **$10-20/month** |

---

## 📞 Support Resources

| Need | Resource |
|------|----------|
| AWS Help | [AWS Support Center](https://console.aws.amazon.com/support/) |
| Node.js Docs | [nodejs.org](https://nodejs.org) |
| AWS SDK | [AWS JS SDK Docs](https://docs.aws.amazon.com/sdk-for-javascript/) |
| S3 Documentation | [AWS S3 Docs](https://docs.aws.amazon.com/s3/) |
| EC2 Help | [AWS EC2 Docs](https://docs.aws.amazon.com/ec2/) |
| IAM Guide | [AWS IAM Docs](https://docs.aws.amazon.com/iam/) |

---

## 🚀 Next Steps After Deployment

### Week 1: Stabilize
- [ ] Monitor application 24/7
- [ ] Check CloudWatch metrics
- [ ] Review error logs
- [ ] Test all features
- [ ] Verify backups work

### Week 2-4: Optimize
- [ ] Enable CDN (CloudFront)
- [ ] Setup auto-scaling
- [ ] Optimize database queries
- [ ] Setup monitoring alerts
- [ ] Document procedures

### Month 2+: Scale
- [ ] Migrate to persistent database (RDS)
- [ ] Setup multi-region
- [ ] Enable auto-backups
- [ ] Setup CI/CD pipeline
- [ ] Plan for growth

---

## 📝 Deployment Completed?

If you've completed deployment, you should have:

✅ IAM role created  
✅ S3 bucket created  
✅ EC2 instance running  
✅ Application deployed  
✅ S3 integration working  
✅ Monitoring enabled  
✅ Backups configured  
✅ Security verified  
✅ All tests passing  
✅ Documentation saved  

---

## 📄 File List

```
Lab_04/
├── DEPLOYMENT_GUIDE.md           ← Start here (detailed)
├── DEPLOY_QUICK_REFERENCE.md     ← Quick commands
├── DEPLOYMENT_CHECKLIST.md       ← Verification
├── TROUBLESHOOTING.md            ← When issues occur
├── AWS_SETUP.md                  ← AWS-specific config
├── DEPLOYMENT_INDEX.md           ← This file
├── server.js
├── package.json
├── .env.example
├── .env                          ← Created during setup
└── src/
    ├── config/awsConfig.js       ← AWS S3 config
    ├── services/s3StorageService.js ← S3 operations
    ├── services/productService.js   ← Updated with S3
    ├── controllers/productController.js ← Updated with upload
    ├── routes/productRoutes.js   ← Added multer
    └── models/database.js        ← Added s3_key field
```

---

## 🎉 You're Ready to Deploy!

**Environment:** AWS EC2  
**Database:** In-memory arrays  
**Storage:** AWS S3  
**Status:** ✅ Ready for production

Start with: **DEPLOY_QUICK_REFERENCE.md**

Good luck! 🚀

# 🚀 Hetzner Cloud Deployment Instructions

## Complete Setup Guide for avyaansap.com

### ✅ What's Been Configured:
- **Domain**: avyaansap.com (bought from GoDaddy)
- **Login Security**: Moved to `/admin/login` (hidden from public)
- **Auto-deployment**: GitHub Actions for automatic updates
- **Production-ready**: SSL, security headers, rate limiting

---

## 📋 **Step 1: Create Hetzner Cloud Server**

1. **Sign up**: Go to [hetzner.com/cloud](https://hetzner.com/cloud)
2. **Create Project**: "Avyaan SAP Consulting"
3. **Create Server**:
   - **Location**: Nuremberg (closest to Netherlands)
   - **Image**: Ubuntu 22.04 LTS
   - **Type**: CX31 (2 vCPU, 8GB RAM) - €9.69/month
   - **SSH Key**: Generate or upload your SSH key
4. **Note your server IP**: Example: `142.132.xxx.xxx`

---

## 📋 **Step 2: Configure DNS in GoDaddy**

1. **Login to GoDaddy**
2. **Go to DNS Management** for avyaansap.com
3. **Add these records**:

```bash
Type: A
Name: @
Value: [your-hetzner-server-ip]
TTL: 1 Hour

Type: A
Name: www  
Value: [your-hetzner-server-ip]
TTL: 1 Hour
```

**Example**:
```
@ -> 142.132.123.456
www -> 142.132.123.456
```

---

## 📋 **Step 3: Setup Server (One-time)**

### **Connect to your server**:
```bash
ssh root@[your-server-ip]
```

### **Run the setup script**:
```bash
# Upload and run the setup script
wget https://raw.githubusercontent.com/yourusername/avyaan/main/scripts/setup-server.sh
chmod +x setup-server.sh
./setup-server.sh
```

**Or manually run these commands**:
```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs

# Install PostgreSQL
apt install -y postgresql postgresql-contrib

# Install Nginx
apt install -y nginx

# Install PM2
npm install -g pm2

# Create app directory
mkdir -p /var/www/avyaan
cd /var/www/avyaan
```

---

## 📋 **Step 4: Deploy Your Application**

### **Clone your repository**:
```bash
cd /var/www/avyaan
git clone https://github.com/yourusername/avyaan.git .
```

### **Setup environment**:
```bash
# Copy production environment
cp .env.production .env

# Edit with your values
nano .env
```

**Update these values in .env**:
```bash
DATABASE_URL=postgresql://avyaan_user:your_password@localhost:5432/avyaan_production
JWT_SECRET=your_super_secure_jwt_secret_change_this
BUSINESS_KVK=your_kvk_number
BUSINESS_VAT_ID=your_vat_id
CORS_ORIGIN=https://avyaansap.com
```

### **Install and build**:
```bash
# Install dependencies
npm install
npm run install:client

# Build application
npm run build

# Setup database
npm run db:sync
npm run create-user
```

### **Start application**:
```bash
# Start with PM2
pm2 start ecosystem.config.js --env production
pm2 startup
pm2 save
```

---

## 📋 **Step 5: Configure Nginx & SSL**

### **Copy the nginx configuration** (already included in setup script)

### **Get SSL certificate**:
```bash
# Install Certbot
apt install -y certbot python3-certbot-nginx

# Get SSL certificate
certbot --nginx -d avyaansap.com -d www.avyaansap.com

# Test auto-renewal
certbot renew --dry-run
```

### **Restart services**:
```bash
systemctl restart nginx
pm2 restart avyaan
```

---

## 🔄 **Step 6: Setup Auto-Deployment**

### **Create GitHub repository**:
1. Create repo: `avyaan-sap-consulting`
2. Push your code to GitHub
3. Go to **Settings > Secrets and Variables > Actions**

### **Add these secrets**:
```bash
SERVER_HOST = your-server-ip
SERVER_USER = root
SERVER_SSH_KEY = [paste your private SSH key]
```

### **How auto-deployment works**:
- Any changes you push to GitHub `main` branch
- Automatically deploys to your server
- Rebuilds the application
- Restarts PM2 and Nginx
- **Your changes go live in ~2 minutes!**

---

## 🎯 **Step 7: Test Everything**

### **Public website**:
- ✅ `https://avyaansap.com` - Homepage
- ✅ `https://avyaansap.com/services` - Services page  
- ✅ `https://avyaansap.com/about` - About page
- ✅ `https://avyaansap.com/contact` - Contact page

### **Admin access** (hidden from public):
- 🔒 `https://avyaansap.com/admin/login` - Login page
- 🔒 `https://avyaansap.com/dashboard` - Business management

---

## 🔧 **Making Changes (After Setup)**

### **Method 1: Auto-deployment (Recommended)**
```bash
# On your local machine
git add .
git commit -m "Update website content"
git push origin main

# Changes automatically deploy in ~2 minutes!
```

### **Method 2: Manual deployment**
```bash
# SSH to server
ssh root@your-server-ip

# Go to app directory
cd /var/www/avyaan

# Pull changes
git pull origin main

# Rebuild and restart
npm run build
pm2 restart avyaan
```

---

## 📊 **Monitoring & Maintenance**

### **Check application status**:
```bash
pm2 status
pm2 logs avyaan
```

### **Check nginx logs**:
```bash
tail -f /var/log/nginx/avyaan.access.log
tail -f /var/log/nginx/avyaan.error.log
```

### **Database backup**:
```bash
pg_dump avyaan_production > backup_$(date +%Y%m%d).sql
```

---

## 🎉 **Final Result**

After completing these steps:

✅ **Professional website**: `https://avyaansap.com`  
✅ **Secure admin login**: `https://avyaansap.com/admin/login`  
✅ **Auto-deployment**: Changes reflect automatically  
✅ **SSL certificate**: HTTPS secure  
✅ **Business management**: Full timesheet/invoice system  
✅ **Monthly cost**: ~€10 total  

---

## 🆘 **Troubleshooting**

### **If site doesn't load**:
```bash
# Check nginx
systemctl status nginx

# Check application
pm2 status

# Check logs
pm2 logs avyaan
```

### **If deployment fails**:
```bash
# Manual deployment
cd /var/www/avyaan
git pull origin main
npm install
npm run build
pm2 restart avyaan
```

---

## 📞 **Support**

- **Admin Login**: `https://avyaansap.com/admin/login`
- **Email**: info@avyaan.nl
- **Check server logs for issues**

**Your professional SAP consulting website is ready! 🚀**
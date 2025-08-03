# Avyaan SAP Consulting - Deployment Guide

## Overview
This guide covers deploying the Avyaan SAP Consulting website and business management system online using various hosting platforms.

## Prerequisites
- Node.js 18+ and npm 9+
- PostgreSQL database (production)
- Domain name (optional but recommended)
- SSL certificate for HTTPS

## Deployment Options

### Option 1: Hetzner Cloud (Recommended for Full Control)

**Cost**: ~€5-20/month depending on server size
**Best for**: Full-stack applications with database

#### Steps:
1. **Create Hetzner Cloud Server**
   ```bash
   # Choose Ubuntu 22.04 LTS
   # Minimum: CX21 (2 vCPU, 4GB RAM) - €4.90/month
   # Recommended: CX31 (2 vCPU, 8GB RAM) - €9.69/month
   ```

2. **Install Dependencies on Server**
   ```bash
   # Connect via SSH
   ssh root@your-server-ip
   
   # Update system
   apt update && apt upgrade -y
   
   # Install Node.js 18
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   apt-get install -y nodejs
   
   # Install PostgreSQL
   apt install postgresql postgresql-contrib -y
   
   # Install Nginx (reverse proxy)
   apt install nginx -y
   
   # Install PM2 (process manager)
   npm install -g pm2
   ```

3. **Setup Database**
   ```bash
   # Switch to postgres user
   sudo -u postgres psql
   
   # Create database and user
   CREATE DATABASE avyaan_production;
   CREATE USER avyaan_user WITH PASSWORD 'secure_password';
   GRANT ALL PRIVILEGES ON DATABASE avyaan_production TO avyaan_user;
   \q
   ```

4. **Deploy Application**
   ```bash
   # Clone your repository or upload files
   cd /var/www
   mkdir avyaan
   cd avyaan
   
   # Upload your project files here
   # Copy all files from C:\Users\ReMarkt\Desktop\Avyaan to /var/www/avyaan
   
   # Install dependencies
   npm install
   npm run install:client
   
   # Build production version
   npm run build
   
   # Configure environment
   cp .env.production .env
   # Edit .env with your production values
   nano .env
   
   # Setup database
   npm run db:sync
   npm run create-user
   
   # Start with PM2
   pm2 start server.js --name "avyaan"
   pm2 startup
   pm2 save
   ```

5. **Configure Nginx**
   ```bash
   # Create Nginx configuration
   nano /etc/nginx/sites-available/avyaan
   ```
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com www.yourdomain.com;
       
       location / {
           proxy_pass http://localhost:3007;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   ```bash
   # Enable site
   ln -s /etc/nginx/sites-available/avyaan /etc/nginx/sites-enabled/
   nginx -t
   systemctl restart nginx
   ```

6. **Setup SSL with Let's Encrypt**
   ```bash
   # Install Certbot
   apt install certbot python3-certbot-nginx -y
   
   # Get SSL certificate
   certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```

### Option 2: DigitalOcean App Platform

**Cost**: ~$12/month for basic app + database
**Best for**: Managed deployment with less server management

1. **Create DigitalOcean Account**
2. **Create App from GitHub**
3. **Add PostgreSQL Database Add-on**
4. **Configure Environment Variables**
5. **Deploy**

### Option 3: Vercel (Frontend) + Railway/Supabase (Backend/DB)

**Cost**: ~$10-20/month
**Best for**: Serverless frontend with managed backend

#### Frontend (Vercel):
1. Connect GitHub to Vercel
2. Deploy React app automatically
3. Configure custom domain

#### Backend (Railway/Supabase):
1. Deploy Node.js API to Railway
2. Use Supabase for PostgreSQL database
3. Configure environment variables

### Option 4: Shared Hosting (Limited)

**Cost**: ~$5-15/month
**Best for**: Static sites only (frontend only)

- Deploy only the built React frontend
- Use external APIs for backend functionality
- Limited database and server-side capabilities

## DNS Configuration

If you have a domain name:

1. **Point Domain to Server**
   ```bash
   # A Record
   @ -> your-server-ip
   www -> your-server-ip
   ```

2. **Subdomain for API (Optional)**
   ```bash
   api -> your-server-ip
   ```

## Environment Variables Setup

Update `.env` file with production values:

```bash
# Required Production Variables
NODE_ENV=production
DATABASE_URL=your_production_database_url
JWT_SECRET=your_secure_jwt_secret
BUSINESS_KVK=your_kvk_number
BUSINESS_VAT_ID=your_vat_id
CORS_ORIGIN=https://yourdomain.com
```

## Security Checklist

- [ ] Use HTTPS (SSL certificate)
- [ ] Set secure JWT secret
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Use environment variables for secrets
- [ ] Regular security updates
- [ ] Database backups
- [ ] Monitor server logs

## Monitoring and Maintenance

1. **Setup Monitoring**
   ```bash
   # PM2 monitoring
   pm2 monit
   
   # Nginx logs
   tail -f /var/log/nginx/access.log
   ```

2. **Regular Backups**
   ```bash
   # Database backup
   pg_dump avyaan_production > backup_$(date +%Y%m%d).sql
   ```

3. **Updates**
   ```bash
   # Update application
   git pull origin main
   npm install
   npm run build
   pm2 restart avyaan
   ```

## Cost Estimates

| Platform | Frontend | Backend | Database | Domain | SSL | Total/Month |
|----------|----------|---------|----------|---------|-----|-------------|
| Hetzner Cloud | Included | €9.69 | Included | €10/year | Free | ~€10-15 |
| DigitalOcean | Included | $12 | $15 | $10/year | Free | ~$27 |
| Vercel + Railway | Free | $5 | $5 | $10/year | Free | ~$10 |
| Shared Hosting | $10 | N/A | External | Included | Included | ~$10 |

## Recommended: Hetzner Cloud Setup

For the Avyaan SAP Consulting website, I recommend **Hetzner Cloud** because:

1. **Cost-effective**: €9.69/month for robust server
2. **Full control**: Can run both frontend and backend
3. **EU-based**: Good for GDPR compliance
4. **Reliable**: 99.9% uptime SLA
5. **Scalable**: Easy to upgrade server resources

## Next Steps

1. Choose your preferred hosting option
2. Register domain name if needed
3. Follow the deployment steps above
4. Test all functionality in production
5. Set up monitoring and backups

## Support

For deployment assistance:
- Email: info@avyaan.nl
- Check server logs for troubleshooting
- Monitor application performance

---

**Note**: Update all placeholder values (database credentials, domain names, etc.) with your actual production values before deployment.
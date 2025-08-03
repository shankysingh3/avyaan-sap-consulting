#!/bin/bash

# Hetzner Cloud Server Setup Script for Avyaan SAP Consulting
# Run this script on your fresh Ubuntu 22.04 server

set -e

echo "🚀 Setting up Avyaan SAP Consulting Server..."

# Update system
echo "📦 Updating system packages..."
apt update && apt upgrade -y

# Install Node.js 18
echo "📦 Installing Node.js 18..."
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs

# Install PostgreSQL
echo "📦 Installing PostgreSQL..."
apt install -y postgresql postgresql-contrib

# Install Nginx
echo "📦 Installing Nginx..."
apt install -y nginx

# Install PM2 globally
echo "📦 Installing PM2..."
npm install -g pm2

# Install Git (if not already installed)
apt install -y git curl wget unzip

# Create application directory
echo "📁 Creating application directory..."
mkdir -p /var/www/avyaan
chown -R www-data:www-data /var/www/avyaan

# Setup PostgreSQL database
echo "🗄️ Setting up PostgreSQL database..."
sudo -u postgres psql << EOF
CREATE DATABASE avyaan_production;
CREATE USER avyaan_user WITH PASSWORD 'change_this_password_in_production';
GRANT ALL PRIVILEGES ON DATABASE avyaan_production TO avyaan_user;
ALTER USER avyaan_user CREATEDB;
\q
EOF

# Configure PostgreSQL for remote connections (if needed)
echo "🔧 Configuring PostgreSQL..."
sed -i "s/#listen_addresses = 'localhost'/listen_addresses = 'localhost'/" /etc/postgresql/*/main/postgresql.conf

# Create logs directory
mkdir -p /var/www/avyaan/logs
chown -R www-data:www-data /var/www/avyaan/logs

# Setup Nginx configuration
echo "🌐 Setting up Nginx configuration..."
cat > /etc/nginx/sites-available/avyaan << 'EOF'
server {
    listen 80;
    server_name avyaansap.com www.avyaansap.com;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private must-revalidate auth;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss;
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;
    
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
        
        # Timeout settings
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
    
    # Rate limit admin login
    location /admin/login {
        limit_req zone=login burst=3 nodelay;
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
    
    # Static files caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        proxy_pass http://localhost:3007;
    }
    
    # Log files
    access_log /var/log/nginx/avyaan.access.log;
    error_log /var/log/nginx/avyaan.error.log;
}
EOF

# Enable the site
ln -sf /etc/nginx/sites-available/avyaan /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Test nginx configuration
nginx -t

# Setup UFW firewall
echo "🔒 Setting up firewall..."
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

# Install SSL certificate with Certbot
echo "🔐 Installing Certbot for SSL..."
apt install -y certbot python3-certbot-nginx

echo "✅ Server setup completed!"
echo ""
echo "📋 Next steps:"
echo "1. Clone your repository to /var/www/avyaan"
echo "2. Copy .env.production to .env and update values"
echo "3. Run: npm install && npm run install:client"
echo "4. Run: npm run build"
echo "5. Run: npm run db:sync && npm run create-user"
echo "6. Run: pm2 start ecosystem.config.js --env production"
echo "7. Run: systemctl restart nginx"
echo "8. Run: certbot --nginx -d avyaansap.com -d www.avyaansap.com"
echo ""
echo "🌐 Your website will be available at: https://avyaansap.com"
echo "🔑 Admin login will be at: https://avyaansap.com/admin/login"
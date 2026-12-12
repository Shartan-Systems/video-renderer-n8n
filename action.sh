#!/bin/bash
set -e

# ==============================================================================
# 1. UPDATE THESE 4 VARIABLES BEFORE LAUNCHING
# ==============================================================================
DOMAIN="yourdomain.com"                       # e.g., codewithjava.in
ELEVENLABS_KEY="your_elevenlabs_api_key"      # Your ElevenLabs API Key
REPO_URL="https://github.com"    # Git repo containing java-springboot-renderer
N8N_WEBHOOK_PATH="run-first-video"            # Matches your n8n Webhook path
# ==============================================================================

exec > >(tee /var/log/lightsail-setup.log) 2>&1
echo "=== Starting Automated Lightsail Setup at $(date) ==="

# 2. Set Timezone to IST
timedatectl set-timezone Asia/Kolkata

# 3. Create 4GB Swap File (Prevents Chromium out-of-memory crashes during 1080p renders)
fallocate -l 4G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
echo '/swapfile none swap sw 0 0' | tee -a /etc/fstab

# 4. Install Node.js 20, FFmpeg, Nginx, Certbot & Chromium Dependencies
apt-get update
apt-get install -y curl git ffmpeg nginx certbot python3-certbot-nginx \
  libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 \
  libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 \
  libgbm1 libasound2t64

curl -fsSL https://nodesource.com | bash -
apt-get install -y nodejs

# 5. Install PM2 & n8n Globally
npm install -g pm2 n8n

# 6. Clone & Start Remotion Render Server
mkdir -p /opt
git clone "$REPO_URL" /opt/java-springboot-renderer
cd /opt/java-springboot-renderer
npm install

ELEVENLABS_API_KEY="$ELEVENLABS_KEY" \
PORT=3000 \
pm2 start server.js --name "remotion-server"

# 7. Start n8n Server
WEBHOOK_URL="https://n8n.${DOMAIN}/" \
N8N_HOST="n8n.${DOMAIN}" \
N8N_PROTOCOL="https" \
GENERIC_TIMEZONE="Asia/Kolkata" \
N8N_SECURE_COOKIE="true" \
pm2 start n8n --name "n8n-server"

# Configure PM2 to auto-start on server reboots
pm2 save
env PATH=$PATH:/usr/bin pm2 startup systemd -u root --hp /root

# 8. Configure Nginx Reverse Proxy for n8n & Videos
cat <<EOF > /etc/nginx/sites-available/n8n.${DOMAIN}
server {
    listen 80;
    server_name n8n.${DOMAIN};
    location / {
        proxy_pass http://127.0.0.1:5678;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_buffering off;
        proxy_cache off;
        chunked_transfer_encoding off;
    }
}
EOF

cat <<EOF > /etc/nginx/sites-available/videos.${DOMAIN}
server {
    listen 80;
    server_name videos.${DOMAIN};
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

ln -sf /etc/nginx/sites-available/n8n.${DOMAIN} /etc/nginx/sites-enabled/
ln -sf /etc/nginx/sites-available/videos.${DOMAIN} /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# 9. Create One-Shot 5-Minute Startup Trigger for Day 1
cat <<EOF > /usr/local/bin/trigger-first-video.sh
#!/bin/bash
LOCK_FILE="/var/log/first_video_triggered.lock"
if [ -f "\$LOCK_FILE" ]; then
  exit 0
fi

# Wait 5 minutes (300 seconds) for services & DNS/SSL readiness
sleep 300

# Trigger Day 1 via local n8n webhook (works even before SSL is issued)
curl -X POST "http://127.0.0{N8N_WEBHOOK_PATH}"
touch "\$LOCK_FILE"
EOF

chmod +x /usr/local/bin/trigger-first-video.sh
(crontab -l 2>/dev/null; echo "@reboot /usr/local/bin/trigger-first-video.sh &") | crontab -

# Run the 5-minute countdown immediately in the background on initial launch
nohup /usr/local/bin/trigger-first-video.sh >/dev/null 2>&1 &

echo "=== Setup Complete at $(date) ==="

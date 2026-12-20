#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Cài Node.js 22 & rsync ==="
sudo apt-get update -qq
sudo apt-get install -y -qq rsync curl ca-certificates gnupg

NODE_MAJOR=$(node -v 2>/dev/null | sed -E 's/^v([0-9]+).*/\1/' || echo 0)
if [ "${NODE_MAJOR:-0}" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y -qq nodejs
fi
echo "Node: $(node -v) | npm: $(npm -v)"

echo "=== 2. Tạo thư mục web, backend, database cục bộ & secrets ==="
sudo mkdir -p /var/www/nnc-fde-hub /opt/nnc-fde-hub/course-api /var/lib/nnc-fde-hub /etc/nnc-fde-hub
sudo chown -R agentic:agentic /var/www/nnc-fde-hub /opt/nnc-fde-hub /var/lib/nnc-fde-hub /etc/nnc-fde-hub
chmod 700 /etc/nnc-fde-hub

if [ ! -f /etc/nnc-fde-hub/course.env ]; then
  RAND_SECRET=$(openssl rand -hex 24)
  RAND_PASS=$(openssl rand -base64 12 | tr -dc 'A-Za-z0-9' | head -c 14)
  cat > /etc/nnc-fde-hub/course.env << ENVEOF
PUBLIC_WEB_URL=https://dungaios.duckdns.org
ADMIN_EMAIL=dungvs11102002@gmail.com
ADMIN_PASSWORD=${RAND_PASS}
SESSION_SECRET=${RAND_SECRET}

# Tùy chọn: điền nếu muốn tự gửi email xác nhận (.ics) & thông báo Telegram
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=
SMTP_PASSWORD=
MAIL_FROM="NNC FDE Agentic Hub <dungvs11102002@gmail.com>"
BOOKING_ADMIN_EMAIL=dungvs11102002@gmail.com

TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
ENVEOF
  chmod 600 /etc/nnc-fde-hub/course.env
  echo ">>> Đã tạo /etc/nnc-fde-hub/course.env"
  echo ">>> Mật khẩu Admin tạm thời (đăng nhập /admin & /crm): ${RAND_PASS}"
  echo ">>> Đổi lại bất cứ lúc nào bằng lệnh: nano /etc/nnc-fde-hub/course.env"
fi

echo "=== 3. Cài systemd service & quyền sudo tối thiểu cho Runner ==="
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
sudo cp "$SCRIPT_DIR/nnc-fde-api.service" /etc/systemd/system/nnc-fde-api.service
sudo systemctl daemon-reload
sudo systemctl enable nnc-fde-api

cat << 'SUDOEOF' | sudo tee /etc/sudoers.d/nnc-fde-deploy >/dev/null
agentic ALL=(root) NOPASSWD: /usr/bin/systemctl restart nnc-fde-api, /usr/bin/systemctl is-active --quiet nnc-fde-api, /usr/bin/systemctl status nnc-fde-api
SUDOEOF
sudo chmod 440 /etc/sudoers.d/nnc-fde-deploy
sudo visudo -cf /etc/sudoers.d/nnc-fde-deploy

echo "=== 4. Cập nhật Caddyfile (bind 192.168.1.5) & reload Caddy ==="
sudo cp "$SCRIPT_DIR/Caddyfile" /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy

echo "=== HOÀN TẤT SETUP VOSTRO ==="
echo "Bước tiếp theo: Cài GitHub Actions Self-Hosted Runner với label 'vostro' rồi push code lên main."

# Quy trình 100% Self-Hosted trên Vostro (`AIOS`) — Không dùng Firebase

## Kiến trúc
- **HTTPS & Reverse Proxy:** Caddy (`bind 192.168.1.5`, không đụng Tailscale `100.64.232.64:443`) tại `https://dungaios.duckdns.org`.
- **Frontend (React + Vite):** Build tĩnh đặt tại `/var/www/nnc-fde-hub`, hỗ trợ sẵn `/`, `/dat-lich`, `/mua`, `/mua-thanh-cong`, `/crm`, `/admin`.
- **Backend API (`course-api`):** Chạy thuần Node 22 + systemd (`nnc-fde-api.service`) trên `127.0.0.1:3100` (tránh cổng `8080` của `llama-server`).
- **Database cục bộ:** File JSON ghi nguyên tử (atomic write) tại `/var/lib/nnc-fde-hub/db.json` — không cần Firestore, không cần Docker.
- **Đăng nhập Admin (`/admin`, `/crm`):** Dùng `ADMIN_EMAIL` + `ADMIN_PASSWORD` trong `/etc/nnc-fde-hub/course.env` kèm cookie phiên `HttpOnly` ký HMAC-SHA256.

## Bước 1 — Giải nén kit vào repo & push lên GitHub (trên máy Windows)
Giải nén `vostro-autodeploy-kit.zip` đè thẳng vào thư mục gốc của repo `nnc_fde_agentic_hub`, rồi chạy:
```bash
git add -A
git commit -m "feat: migrate NNC FDE Hub to 100% Vostro self-hosted + auto-deploy"
git push origin main
```

## Bước 2 — Chạy setup 1 lần trên Vostro (`agentic@AIOS`)
```bash
git clone https://github.com/VOSYDUNG/nnc_fde_agentic_hub.git ~/tmp-setup
bash ~/tmp-setup/deploy/vostro/setup-vostro-once.sh
rm -rf ~/tmp-setup
```
Lưu lại dòng **Mật khẩu Admin** mà script in ra (hoặc sửa lại trong `nano /etc/nnc-fde-hub/course.env`, điền thêm SMTP/Telegram nếu muốn tự gửi mail `.ics` và báo Telegram).

## Bước 3 — Cài GitHub Actions Self-Hosted Runner trên Vostro (1 lần duy nhất)
1. Mở GitHub repo `VOSYDUNG/nnc_fde_agentic_hub` → **Settings → Actions → Runners → New self-hosted runner → Linux (x64)**.
2. Copy lệnh tải và `./config.sh` chạy trong `~/actions-runner` trên `agentic@AIOS`.
   - Khi hỏi **additional labels**, nhập đúng: `vostro`
3. Cho Runner chạy ngầm theo systemd:
   ```bash
   cd ~/actions-runner
   sudo ./svc.sh install agentic
   sudo ./svc.sh start
   ```

## Bước 4 — Kiểm tra & vận hành hằng ngày
- Vào tab **Actions** trên GitHub → chọn **Deploy NNC FDE Hub to Vostro (AIOS)** → bấm **Run workflow** (hoặc từ giờ cứ `git push origin main` là tự động chạy).
- Mở bằng **4G/5G** để kiểm tra:
  - `https://dungaios.duckdns.org/`
  - `https://dungaios.duckdns.org/api/health`
  - `https://dungaios.duckdns.org/dat-lich`
  - `https://dungaios.duckdns.org/mua`
  - `https://dungaios.duckdns.org/admin` & `https://dungaios.duckdns.org/crm`

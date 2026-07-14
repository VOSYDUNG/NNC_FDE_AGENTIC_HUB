# START HERE — Khôi phục Bài 11–13

Gói này là bản dựng lại từ source v0.1 đã lưu trong ChatGPT Project và đã bổ sung đầy đủ delta Bài 13.

## Có trong gói

- Bài 11: trang giới thiệu cá nhân trên Firebase Hosting.
- Bài 12: booking → Docker API → Firestore → email 2 bên + `.ics` → Telegram nếu cấu hình.
- Bài 13:
  - `/mua` là HTML tĩnh có `<form method="POST">` ngay trong response.
  - Ba field chính xác: `ho_ten`, `email`, `dien_thoai`.
  - Backend lưu `salesLeads` và gửi email xác nhận đồng bộ.
  - `/crm` là sổ khách hàng private cho admin.
- Docker Compose + Cloudflare Quick Tunnel.
- PowerShell tự cập nhật URL tunnel vào form, build, test và deploy.

## 1. Khôi phục Firebase Web Config

Copy:

```powershell
Copy-Item .\input-public\FIREBASE_WEB_CONFIG.example.json .\input-public\FIREBASE_WEB_CONFIG.json
```

Điền Web SDK config từ Firebase Console → Project settings → Your apps → Web app.
Đây là config frontend, không phải Firebase Admin private key.

## 2. Tạo local secrets

```powershell
Copy-Item .\secrets-local\course.env.example .\secrets-local\course.env
```

Điền SMTP và Telegram trong `course.env`.
Đặt service account tại:

```text
secrets-local/firebase-admin.json
```

Không upload hai file này.

## 3. Chạy toàn bộ

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\start.ps1 -Mode CourseRuntime
```

Script sẽ:

1. Chạy Docker API.
2. Mở Quick Tunnel HTTPS.
3. Cập nhật action của form `/mua`.
4. Chạy test + build.
5. Deploy Firebase Hosting và Firestore Rules.
6. In URL để nộp ABS.

## 4. Verify trước khi nộp

```powershell
.\start.ps1 -Mode VerifyBai13
```

Nộp:

```text
https://nnc-fde-hub-v1.web.app/mua
```

Giữ máy và Docker đang bật trong tối thiểu toàn bộ thời gian ABS chấm.

## 5. Dừng runtime

```powershell
.\start.ps1 -Mode StopRuntime
```

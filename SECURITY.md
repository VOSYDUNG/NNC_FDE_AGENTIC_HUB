# Security

- Secret thật chỉ nằm trong `secrets-local/` trên máy chạy Docker.
- `firebase-admin.json` được mount read-only, không COPY vào image.
- SMTP password và Telegram token chỉ nằm trong `course.env` local.
- Backend validation bằng Zod, rate limit, Helmet và body size limit.
- Firestore client rules deny public create/read; Docker Admin SDK là server writer.
- `/crm` và `/admin` yêu cầu Google Auth + admin email.
- Quick Tunnel chỉ dành cho giai đoạn chấm bài/test. Máy phải bật trong lúc dùng.

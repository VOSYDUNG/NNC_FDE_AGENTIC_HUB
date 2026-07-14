# Bài 13 — ABS grader contract

URL nộp: `https://nnc-fde-hub-v1.web.app/mua`

Form được sinh thành `app/dist/mua.html` và có:

```html
<form method="POST" action="https://<tunnel>/api/bai13/white-lotus-order">
  <input name="ho_ten" type="text" required>
  <input name="email" type="email" required>
  <input name="dien_thoai" type="tel" required>
  <button type="submit">Đăng ký</button>
</form>
```

Backend:

1. Parse `application/x-www-form-urlencoded`.
2. Lưu Firestore `salesLeads`.
3. Gửi email subject `Xác nhận đăng ký chương trình White Lotus — <tên>`.
4. Body lặp lại đầy đủ tên khách.
5. Redirect `303` về trang thành công.

Không có callback ABS ở Bài 13.

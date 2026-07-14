# PRIVATE INPUT

Không đặt secret thật vào chat, Git hoặc ZIP gửi lại.

Khi Bài 12+ cần email/Telegram/Calendar, copy `SECRET_MANIFEST.example.json` thành `SECRET_MANIFEST.local.json` và trỏ tới file local ngoài repository. Script chỉ đọc file tại runtime và không in giá trị ra log.

Bài 11 và booking Firestore cơ bản không cần Firebase Admin service account.

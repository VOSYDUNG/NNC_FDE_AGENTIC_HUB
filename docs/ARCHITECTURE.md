# ARCHITECTURE

```text
Firebase Hosting (React SPA)
├── /            Profile public-safe
├── /dat-lich    Google Auth + Booking write
├── /admin       Admin review
├── /crm         Bài 13 boundary
└── /duyet-chi   Bài 14 sandbox boundary

Cloud Firestore
├── bookings
└── auditLogs

Cloud Functions (optional until Blaze)
├── health
├── onBookingCreated
└── onBookingUpdated
```

Bài 11 deploy hosting + rules. Bài 12 mở email/ICS/Calendar sau khi rubric được nạp.

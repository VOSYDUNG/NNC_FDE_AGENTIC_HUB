# 09 — SECURITY REVIEW & ACCEPTANCE

**Updated:** 2026-07-30  
**Owner:** L3 Backend, Auth & Security Leader / W7.2 Security Audit Agent  

---

## 1. CONTROL CHECKLIST

- [x] **No Secrets in Source:** Verified zero hardcoded secrets or API private keys in git history or client bundles.
- [x] **Firestore Security Rules:** `firestore.rules` enforces `isAdmin()` check (`request.auth.token.email == "dungvs11102002@gmail.com"`).
- [x] **Public Form Protection:** Rate limiting (40 reqs/hr) + Zod validation on backend Express API endpoints (`services/course-api/src/validation.js`).
- [x] **HTML Sanitization:** `escapeHtml` applied to user inputs rendered in emails/views.
- [x] **Least Privilege:** Server API writes via Firebase Admin SDK; public client SDK cannot write internal collections directly.
- [x] **Anti-Enumeration:** Standard generic error messages returned for invalid/missing authentication.

# 04 — CURRENT AUTH & SECURITY REVIEW

**Audit Timestamp:** 2026-07-30T14:38:13+07:00  
**Auditor:** L2 Data, Auth & Migration Leader / W2.2 Security Rules Builder  

---

## 1. AUTHENTICATION & AUTHORIZATION STATE

- **Owner Identity:** Verified Google Auth account `dungvs11102002@gmail.com`.
- **Public Visitors:** Unauthenticated or authenticated public users can submit public intake forms (`/dat-lich`, `/mua`).
- **Owner Views:** Protected by `isAdmin()` helper check in `firestore.rules` and frontend auth boundary checks in React components.

---

## 2. FIRESTORE SECURITY RULES VERIFICATION

- **Default Posture:** Catch-all default deny `match /{document=**} { allow read, write: if false; }`.
- **Owner Collections Access:** Granted strictly to `request.auth.token.email == "dungvs11102002@gmail.com"`.
- **Direct Client Writes:** Set to `allow create, delete: if false;` for `/bookings` and `/salesLeads`. All public writes MUST go through backend Express API (`services/course-api/src/server.js`) via Firebase Admin SDK.

---

## 3. EXPRESS API SECURITY CONTROLS

- **Helmet Protection:** Active HTTP security headers.
- **Rate Limiting:** `express-rate-limit` (max 40 requests per 60-minute window).
- **Payload Limits:** Body parser limited to 32 KB.
- **CORS Whitelist:** Whitelisted to `https://nnc-fde-hub-v2.web.app`, `http://localhost:5173`, `http://127.0.0.1:5173`.
- **Input Validation:** Zod schemas (`bookingSchema`, `salesLeadSchema`) sanitize and validate all fields before processing.

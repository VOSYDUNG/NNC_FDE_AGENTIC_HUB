# 00 — CODEBASE FACTS

**Audit Timestamp:** 2026-07-30T12:25:00+07:00  
**Auditor:** L0 / W0.1 / W0.3 / W0.4  

---

## 1. REPOSITORY & ARCHITECTURE

- **Repository Root:** `c:\Shin\NNC_FDE_AGENTIC_HUB`
- **Git Branch:** `main`
- **Latest Baseline Commit:** `bc50d74` ("Add favicon to index.html and mua.template.html")
- **Package Manager:** `npm` (npm workspaces configured in `package.json`)
- **Workspaces:**
  - `app` (`@nnc-fde/web`): Vite 8.1.4 + React 19 + TypeScript (`app/src/`)
  - `services/course-api` (`@nnc-fde/course-api`): Express 4 backend service (`services/course-api/src/server.js`)
- **Scripts in root `package.json`:**
  - `configure`: `node tools/generate-runtime-config.mjs`
  - `build`: `npm run configure && npm run build -w app`
  - `typecheck`: `npm run typecheck -w app`
  - `test`: `npm run test -w app && npm run test -w @nnc-fde/course-api`
  - `check`: `npm run typecheck && npm run test && npm run build`
  - `dev`: `npm run configure && npm run dev -w app`
  - `api`: `npm run start -w @nnc-fde/course-api`

---

## 2. ROUTES & NAVIGATION

### Public Routes (`app/src/App.tsx`)
- `/` — `HomePage.tsx` (Professional hub)
- `/dat-lich` — `BookingPage.tsx` (Booking and request intake)
- `/mua` — `app/public/mua.html` (Static landing page generated from `app/public/templates/mua.template.html` during `npm run configure`)

### Owner / Admin Routes (`app/src/App.tsx`)
- `/crm` — `CrmPage.tsx` (Customer Interaction & Sales Leads management, requires Google Auth as `dungvs11102002@gmail.com`)
- `/admin` — `AdminPage.tsx` (Booking Management, requires Google Auth as `dungvs11102002@gmail.com`)
- `/duyet-chi` — Redirects to `/`

---

## 3. FIREBASE & DATA INFRASTRUCTURE

- **Firebase Project ID:** `nnc-fde-hub-v2` (configured in `.firebaserc` and generated `runtime-config.json`)
- **Firebase Auth Method:** Google Auth (`GoogleAuthProvider`, `prompt: select_account`)
- **Firestore Collections in Production:**
  - `bookings`: Stores meeting bookings created via `/api/bai12/booking`. Schema includes `requesterName`, `requesterEmail`, `projectName`, `meetingType`, `objective`, `expectedOutput`, `proposedTime1`, `proposedTime2`, `status`, `emailStatus`, `telegramStatus`.
  - `salesLeads`: Stores intake leads created via `/api/bai13/white-lotus-order` or `/api/bai13/submit`. Schema includes `fullName`, `email`, `phone`, `campaignSlug`, `productName`, `source`, `status`, `emailStatus`.
- **Firestore Security Rules (`firestore.rules`):**
  - `isAdmin()` helper checks `request.auth.token.email == "dungvs11102002@gmail.com"`.
  - `match /bookings/{bookingId}`: `allow read, update: if isAdmin(); allow create, delete: if false;`
  - `match /salesLeads/{leadId}`: `allow read, update: if isAdmin(); allow create, delete: if false;`
  - `match /{document=**}`: `allow read, write: if false;`
- **Backend Access:** Server (`services/course-api/src/server.js`) uses `firebase-admin` SDK with service account credentials to create records in `bookings` and `salesLeads` on behalf of unauthenticated public users.

---

## 4. EMAIL & NOTIFICATIONS

- **Mailer Adapter:** Nodemailer configured in `services/course-api/src/email.js` using SMTP credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `BOOKING_ADMIN_EMAIL`).
- **ICS Adapter:** Generates `.ics` calendar invite attachment for bookings (`createIcs` in `services/course-api/src/email.js`).
- **Telegram Adapter:** `services/course-api/src/telegram.js` sends Telegram bot notification if `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID` are configured.

---

## 5. DESIGN SYSTEM & ASSETS

- `app/src/styles.css`: Full custom Vanilla CSS design system with dark mode, CSS custom variables (`--purple`, `--aqua`, `--teal`, `--pink`, `--yellow`, `--ink`, `--muted`), glassmorphism, responsive grid layouts, and custom scrollbar controls (`.fp-locked`).
- Assets stored in `app/public/assets/` and `app/src/content/`.

# 00 — REPOSITORY FACTS

**Audit Timestamp:** 2026-07-30T14:38:13+07:00  
**Goal Specification:** `GOAL_NNC_FDE_AGENTIC_VALUE_CRM_BAI19_v2.4.md`  
**Build Team Framework:** `ANTIGRAVITY_BUILD_AGENT_OS_v2.1.md`  
**Auditor:** L0 Recovery & Architecture Leader / W0.1 Repository Auditor  

---

## 1. REPOSITORY STRUCTURE & WORKSPACES

- **Repository Root:** `c:/Shin/NNC_FDE_AGENTIC_HUB`
- **Package Architecture:** `npm` workspaces configured in [package.json](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/package.json#L5-L8)
- **Workspaces:**
  - `app` (`@nnc-fde/web`): Vite 8.1.4 + React 19.2.7 + React Router DOM 7.18.1 + TypeScript (`app/src/`)
  - `services/course-api` (`@nnc-fde/course-api`): Express 5.1.0 backend service (`services/course-api/src/server.js`)
- **Scripts in root `package.json`:**
  - `configure`: `node tools/generate-runtime-config.mjs`
  - `build`: `npm run configure && npm run build -w app`
  - `typecheck`: `npm run typecheck -w app`
  - `test`: `npm run test -w app && npm run test -w @nnc-fde/course-api`
  - `check`: `npm run typecheck && npm run test && npm run build`
  - `dev`: `npm run configure && npm run dev -w app`
  - `api`: `npm run start -w @nnc-fde/course-api`

---

## 2. INFRASTRUCTURE & BACKEND RUNTIME

- **Docker Compose:** [docker-compose.yml](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/docker-compose.yml) orchestrates `course-api` container (port 8080) with secret volumes and Cloudflare `cloudflared` Quick Tunnel container.
- **Firebase Configuration:**
  - Firebase Project ID: `nnc-fde-hub-v2` (`.firebaserc` & `runtime-config.json`)
  - Firebase Hosting: Target `app/dist`, rewrites `/mua` -> `/mua.html`
  - Firebase Auth Method: Google Auth (`GoogleAuthProvider`, `prompt: select_account`)
  - Firestore Security Rules: `firestore.rules` enforces admin email `dungvs11102002@gmail.com`.
- **Backend Service Server:** `services/course-api/src/server.js` using `firebase-admin` SDK 13.4.0, Nodemailer 7.0.13, Helmet 8.1.0, CORS 2.8.5, and Express Rate Limit 7.5.1.

---

## 3. EXISTING CODEBASE ROUTE INVENTORY

- `/` — [HomePage.tsx](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/pages/HomePage.tsx)
- `/dat-lich` — [BookingPage.tsx](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/pages/BookingPage.tsx)
- `/mua` — [app/public/templates/mua.template.html](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/public/templates/mua.template.html) (generated `app/public/mua.html`)
- `/crm` — [CrmPage.tsx](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/pages/CrmPage.tsx)
- `/admin` — [AdminPage.tsx](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/pages/AdminPage.tsx)
- `/os` & `/os/*` — [OsDashboardPage.tsx](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/pages/os/OsDashboardPage.tsx)
- `/duyet-chi` — Redirects to `/`

---

## 4. BASELINE BUILD & TEST VERIFICATION EVIDENCE

- `npm run check` status: **PASS 100%**
  - TypeScript Typecheck: 0 errors
  - Vitest Unit Tests: 5/5 passed (`crm.test.ts`, `booking.test.ts`)
  - Node Native Backend Tests: 3/3 passed (`validation.test.js`)
  - Vite Production Build: Built `dist/` cleanly.

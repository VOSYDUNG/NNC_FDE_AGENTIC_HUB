# 00 — CODEBASE FACTS

**Audit Timestamp:** 2026-07-30T14:08:00+07:00  
**Auditor:** W0.1 Repository Auditor  

---

## 1. REPOSITORY STRUCTURE & ROOT CONFIGURATION

- **Repository Root:** `c:/Shin/NNC_FDE_AGENTIC_HUB`
- **Package Manager & Architecture:** `npm` workspaces (configured in [package.json](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/package.json#L5-L8))
- **Workspaces:**
  - `app` (`@nnc-fde/web`): Vite + React + TypeScript frontend ([app/package.json](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/package.json#L1-L28))
  - `services/course-api` (`@nnc-fde/course-api`): Node.js + Express backend service ([services/course-api/package.json](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/package.json#L1-L24))

### Root `package.json` Scripts ([package.json:L12-L20](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/package.json#L12-L20))
- `configure`: `node tools/generate-runtime-config.mjs`
- `build`: `npm run configure && npm run build -w app`
- `typecheck`: `npm run typecheck -w app`
- `test`: `npm run test -w app && npm run test -w @nnc-fde/course-api`
- `check`: `npm run typecheck && npm run test && npm run build`
- `dev`: `npm run configure && npm run dev -w app`
- `api`: `npm run start -w @nnc-fde/course-api`

### Infrastructure & Deployment Files
- [docker-compose.yml](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/docker-compose.yml#L1-L24): Orchestrates `course-api` container (port 8080) with secrets volume mount ([docker-compose.yml:L15](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/docker-compose.yml#L15)) and `cloudflare/cloudflared` Quick Tunnel container ([docker-compose.yml:L17-L23](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/docker-compose.yml#L17-L23)).
- [firebase.json](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/firebase.json#L1-L69): Configures Firebase Hosting (`app/dist` target), URL rewrites (`/mua` -> `/mua.html`), Firestore rules/indexes, security headers, and emulator ports (Auth: 9099, Firestore: 8081, Hosting: 5000, UI: 4000).
- [firestore.rules](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/firestore.rules#L1-L54): Restricts read/update on `bookings` and `salesLeads` to admin user `dungvs11102002@gmail.com`.
- [firestore.rules.template](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/firestore.rules.template#L1-L54): Template populated during `configure` step by replacing `{{ADMIN_EMAIL}}`.
- [start.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/start.ps1#L1-L22): Entrypoint script handling operational modes (`Import`, `Prepare`, `Setup`, `Emulator`, `Preview`, `Live`, `Verify`, `CourseRuntime`, `StopRuntime`, `VerifyBai13`).

---

## 2. WORKSPACE PACKAGES & DEPENDENCIES

### 2.1 Web Frontend Workspace (`app`)
- **Package Name:** `@nnc-fde/web` ([app/package.json:L2](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/package.json#L2))
- **Dependencies:**
  - `react`: `19.2.7` ([app/package.json:L14](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/package.json#L14))
  - `react-dom`: `19.2.7` ([app/package.json:L15](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/package.json#L15))
  - `react-router-dom`: `7.18.1` ([app/package.json:L16](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/package.json#L16))
  - `firebase`: `12.16.0` ([app/package.json:L13](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/package.json#L13))
  - `zod`: `4.4.3` ([app/package.json:L17](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/package.json#L17))
- **DevDependencies:** `typescript` `7.0.2`, `vite` `8.1.4`, `vitest` `4.1.10`, `@vitejs/plugin-react` `6.0.3`.
- **Scripts:** `dev`, `build` (`tsc -b && vite build`), `typecheck` (`tsc -b --pretty false`), `test` (`vitest run`).

### 2.2 Express Backend Workspace (`services/course-api`)
- **Package Name:** `@nnc-fde/course-api` ([services/course-api/package.json:L2](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/package.json#L2))
- **Dependencies:**
  - `express`: `5.1.0` ([services/course-api/package.json:L16](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/package.json#L16))
  - `firebase-admin`: `13.4.0` ([services/course-api/package.json:L18](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/package.json#L18))
  - `zod`: `4.1.12` ([services/course-api/package.json:L21](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/package.json#L21))
  - `nodemailer`: `7.0.3` ([services/course-api/package.json:L20](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/package.json#L20))
  - `cors`: `2.8.5` ([services/course-api/package.json:L15](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/package.json#L15))
  - `helmet`: `8.1.0` ([services/course-api/package.json:L19](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/package.json#L19))
  - `express-rate-limit`: `7.5.1` ([services/course-api/package.json:L17](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/package.json#L17))
- **Scripts:** `start` (`node src/server.js`), `test` (`node --test`), `check` (`node --check src/server.js ...`).

---

## 3. ROUTES & NAVIGATION

Configured in [App.tsx](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/App.tsx#L18-L31):

1. `/` (Index Route)
   - Component: [HomePage.tsx](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/pages/HomePage.tsx#L80-L316)
   - Purpose: Professional showcase hub, 3D interactive hero, full-screen scroll, R&D capabilities, project catalog.
2. `/dat-lich`
   - Component: [BookingPage.tsx](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/pages/BookingPage.tsx#L36-L292)
   - Purpose: Meeting booking form validated with `bookingSchema` ([booking.ts:L3-L23](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/lib/booking.ts#L3-L23)). Submits request payload via `POST /api/bai12/booking` ([BookingPage.tsx:L111-L115](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/pages/BookingPage.tsx#L111-L115)).
3. `/crm`
   - Component: [CrmPage.tsx](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/pages/CrmPage.tsx#L9-L106)
   - Purpose: Customer interaction dashboard for `salesLeads` Firestore collection, restricted to configured admin Google email (`dungvs11102002@gmail.com`).
4. `/admin`
   - Component: [AdminPage.tsx](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/pages/AdminPage.tsx#L9-L124)
   - Purpose: Executive meeting management dashboard for `bookings` collection approval/rejection, restricted to admin email.
5. `/os` & `/os/*`
   - Component: [OsDashboardPage.tsx](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/pages/os/OsDashboardPage.tsx#L23-L253)
   - Purpose: Executive Command Center for Personal CRM, Agent Operations, OKRs, Projects Kanban, Decisions log, and System Health.
6. `/duyet-chi`
   - Route: Redirects to `/` ([App.tsx:L27](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/App.tsx#L27)).
7. Static Landing Page `/mua`
   - Source Template: [app/public/templates/mua.template.html](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/public/templates/mua.template.html)
   - Generated Destination: `app/public/mua.html`
   - Purpose: Registration landing page posting form data to `POST /api/bai13/white-lotus-order` or `POST /api/bai13/submit`.

---

## 4. SERVER ENDPOINTS & DATA FLOW

Defined in [server.js](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/src/server.js#L1-L157):

1. `GET /api/health` ([server.js:L34-L36](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/src/server.js#L34-L36))
   - Returns: `{ ok: true, service: 'nnc-fde-course-api', lessons: [12, 13], time: ISOString }`
2. `POST /api/bai13/white-lotus-order` & `POST /api/bai13/submit` ([server.js:L38-L84](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/src/server.js#L38-L84))
   - Schema Validation: `salesLeadSchema` ([validation.js:L5-L11](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/src/validation.js#L5-L11))
   - Firestore Action: Creates document in `salesLeads` collection with `status: 'new'`, `emailStatus: 'pending'`.
   - Email Action: Sends confirmation mail via Nodemailer ([email.js:L8-L22](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/src/email.js#L8-L22)), updates document to `emailStatus: 'sent'`.
   - Response: HTTP 303 Redirect to `/mua-thanh-cong.html?lead={leadId}`.
3. `POST /api/bai12/booking` ([server.js:L86-L143](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/src/server.js#L86-L143))
   - Schema Validation: `bookingSchema` ([validation.js:L13-L36](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/src/validation.js#L13-L36))
   - Firestore Action: Creates document in `bookings` collection with `status: 'pending'`, `schemaVersion: 2`.
   - Email & ICS Action: Generates `.ics` calendar file attachment ([email.js:L33-L56](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/src/email.js#L33-L56)) and sends email to requester + admin.
   - Telegram Action: Triggers Telegram notification if bot credentials exist ([telegram.js:L1-L15](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/src/telegram.js#L1-L15)).
   - Response: HTTP 201 Created `{ ok: true, id: ref.id, status: 'pending', emailSent: true }`.

---

## 5. GENERATOR TOOLS & RUNTIME CONFIGURATION

File: [generate-runtime-config.mjs](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/tools/generate-runtime-config.mjs#L1-L43)

- **Input Directory:** `input-public/`
- **Source Configuration Files Read:**
  - `PROJECT_LOCK.json`
  - `FIREBASE_PROJECT.json`
  - `FIREBASE_WEB_CONFIG.json`
  - `COURSE_BACKEND.json`
  - `CONTENT_PROFILE.json`
  - `PROJECTS.json`
- **Output Artifacts Generated:**
  - `app/public/runtime-config.json` ([generate-runtime-config.mjs:L36](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/tools/generate-runtime-config.mjs#L36))
  - `.firebaserc` ([generate-runtime-config.mjs:L37](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/tools/generate-runtime-config.mjs#L37))
  - `firestore.rules` ([generate-runtime-config.mjs:L38-L39](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/tools/generate-runtime-config.mjs#L38-L39))
  - `app/public/mua.html` ([generate-runtime-config.mjs:L40-L41](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/tools/generate-runtime-config.mjs#L40-L41))
  - Copies brand assets from `input-public/assets/` to `app/public/assets/` ([generate-runtime-config.mjs:L33-L35](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/tools/generate-runtime-config.mjs#L33-L35))

---

## 6. OPERATIONAL SCRIPTS & AUTOMATION

Located in `scripts/`:

- [common.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/scripts/common.ps1#L1-L13): Helper functions (`Write-Step`, `Assert-Command`, `Read-JsonFile`, `Assert-NoSensitiveFiles`).
- [start-course-runtime.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/scripts/start-course-runtime.ps1#L1-L47): Starts Docker compose (`course-api` + Quick Tunnel), extracts public HTTPS tunnel URL, updates `COURSE_BACKEND.json`, runs `npm install` + `npm run check`, and deploys Firebase hosting.
- [stop-course-runtime.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/scripts/stop-course-runtime.ps1): Stops Docker compose containers.
- [setup.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/scripts/setup.ps1): Installs packages and runs `npm run check`.
- [deploy-live.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/scripts/deploy-live.ps1), [deploy-preview.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/scripts/deploy-preview.ps1): Firebase deployment commands.
- [import-input.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/scripts/import-input.ps1), [prepare-input.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/scripts/prepare-input.ps1), [validate-input.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/scripts/validate-input.ps1): Input dataset management tools.
- [verify-bai13.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/scripts/verify-bai13.ps1), [verify-deployment.ps1](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/scripts/verify-deployment.ps1): Automated verification scripts.

---

## 7. VERIFICATION & BASELINE EXECUTION EVIDENCE

- **Verification Command:** `npm run check`
- **Execution Timestamp:** 2026-07-30T14:09:28+07:00
- **Results:**
  - TypeScript Typecheck (`@nnc-fde/web`): PASS (0 errors)
  - Vitest Unit Tests (`@nnc-fde/web`): 2 files passed, 5 tests passed ([crm.test.ts](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/lib/crm.test.ts#L1-L21), [booking.test.ts](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/app/src/lib/booking.test.ts#L1-L22))
  - Node.js Test Runner (`@nnc-fde/course-api`): 3 tests passed ([validation.test.js](file:///c:/Shin/NNC_FDE_AGENTIC_HUB/services/course-api/test/validation.test.js#L1-L29))
  - Vite Production Build (`@nnc-fde/web`): PASS (`dist/index.html`, `dist/assets/index-C6f5Mdrw.css`, `dist/assets/index-Dhmdz0rD.js`)

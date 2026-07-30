# 01 — LIVE APPLICATION ROUTE AUDIT REPORT

**Audit Timestamp:** 2026-07-30T14:08:00+07:00  
**Auditor Role:** W0.2 Live App Auditor  
**Production Deployment URL:** `https://nnc-fde-hub-v2.web.app`  
**Local Engine Base:** `http://localhost:8080` / Vite App (`http://localhost:5173`)  

---

## 1. LIVE ROUTE INVENTORY TABLE

| Route Path | Access Type | Page Title / Description | Form Fields / Inputs | Backend API / Collection | Auth Boundary | Status |
|---|---|---|---|---|---|---|
| `/` | Public | NNC FDE Agentic Hub — Home | Navigation bar, project links, audio toggle sound effects | Runtime Config (`runtime-config.json`) | Public | Active / Working |
| `/dat-lich` | Public | Đề nghị họp & Triển khai R&D | `requesterName`, `requesterEmail`, `department`, `role`, `proposedTime1`, `proposedTime2`, `proposedTime3`, `meetingMode`, `meetingType`, `projectName`, `objective`, `expectedOutput`, `currentProblem`, `priority`, `deadline`, `attendees`, `documentLink`, `sensitiveData`, `safetyConfirmed` | `POST /api/bai12/booking` -> `bookings` collection | Public + Mandatory Google Auth | Active / Working |
| `/mua` (`/mua.html`) | Public | Đào tạo Agent — Đăng ký chương trình | `ho_ten`, `email`, `dien_thoai`, `campaign_slug`, `source` | `POST /api/bai13/white-lotus-order` (or `/api/bai13/submit`) -> `salesLeads` collection | Public | Active / Working |
| `/crm` | Owner | Hệ thống Quản trị Khách hàng | Triage status buttons (`contacted`, `qualified`, `closed`) | Firestore `salesLeads` real-time / snapshot query | Owner Only (`dungvs11102002@gmail.com`) | Active / Working |
| `/admin` | Owner | Trung tâm Phê duyệt Yêu cầu | Decision buttons (`approved`, `reschedule_required`, `rejected`), reason prompt | Firestore `bookings` real-time / snapshot query | Owner Only (`dungvs11102002@gmail.com`) | Active / Working |
| `/os` (`/os/*`) | Owner | Executive Command Center | Tab navigation, Person 360 viewer, Agent Lab, OKRs, Kanban, Decisions, System Health | `osStore` seed data & unified state | Owner Only (`dungvs11102002@gmail.com`) | Active / Working |

---

## 2. PUBLIC ROUTE AUDIT & FORM DETAILS

### 2.1 Route: `/dat-lich` (Booking & R&D Consultation Form)
- **Target URL:** `https://nnc-fde-hub-v2.web.app/dat-lich`
- **Page Component:** `BookingPage.tsx`
- **Authentication Requirement:** Google Popup Auth required (`signInWithPopup`). Submitting without Google Auth yields error: `"Vui lòng đăng nhập Google trước khi gửi yêu cầu."`
- **Identity Constraint:** `requesterEmail` must exactly match the authenticated Google User Email (`user.email === parsed.data.requesterEmail`).
- **Network Call & Schema:**
  - Method: `POST`
  - Target Endpoint: `${config.backend.publicApiBaseUrl}/api/bai12/booking` (e.g. `http://localhost:8080/api/bai12/booking`)
  - Request Headers: `Content-Type: application/json`, `Authorization: Bearer <firebase_id_token>`
  - Form Schema Validation (`bookingSchema` via Zod):
    1. `requesterName`: string (min 2, max 100)
    2. `requesterEmail`: string (email format, max 200)
    3. `department`: string (min 2, max 100)
    4. `role`: string (min 2, max 100)
    5. `meetingType`: string (selected from configured meeting types in `runtime-config.json`)
    6. `projectName`: string (min 3, max 160)
    7. `objective`: string (min 10, max 1200)
    8. `expectedOutput`: string (min 10, max 1200)
    9. `currentProblem`: string (min 10, max 1800)
    10. `priority`: enum (`normal`, `high`, `critical`) - selecting `critical` triggers screen shake animation and letter falling typography effect.
    11. `deadline`: string date (max 40)
    12. `attendees`: string (max 500)
    13. `documentLink`: string url or empty string (max 500)
    14. `sensitiveData`: boolean
    15. `proposedTime1`: string datetime-local (min 1)
    16. `proposedTime2`: string datetime-local (min 1)
    17. `proposedTime3`: string datetime-local (min 1)
    18. `meetingMode`: enum (`google_meet`, `onsite`)
    19. `safetyConfirmed`: literal `true` (mandatory checkbox)
- **UI States & Feedback:**
  - Loading / Busy: Button text changes to `"Đang gửi thông tin..."` and is disabled.
  - Success State: Status text `"Đã gửi đề xuất lịch thành công! Hệ thống tự động ghi nhận."` with green banner (`statusType='success'`), form reset to initial.
  - Error State: Red banner showing specific Zod validation error or HTTP failure message.
  - Service Interruption State: Displays warning notice `"Kết nối dịch vụ đồng bộ lịch tạm thời gián đoạn."` if Firebase services are not initialized.

### 2.2 Route: `/mua` / `/mua.html` (Agent Training Program Intake)
- **Target URL:** `https://nnc-fde-hub-v2.web.app/mua.html` (Template: `app/public/templates/mua.template.html`)
- **Type:** Standalone HTML page with embedded CSS, fully responsive.
- **Form Action & Method:**
  - Method: `POST`
  - Action URL: `${API_BASE_URL}/api/bai13/white-lotus-order` (or `/api/bai13/submit`)
  - Content-Type: `application/x-www-form-urlencoded`
  - Response Behavior: HTTP 303 See Other redirecting browser to `/mua-thanh-cong.html?lead=<lead_id>`
- **Form Fields & HTML Validation:**
  1. `ho_ten`: text, maxlength 120, autocomplete `"name"`, `required`
  2. `email`: email, maxlength 254, autocomplete `"email"`, `required`
  3. `dien_thoai`: tel, maxlength 30, autocomplete `"tel"`, `required`
  4. `campaign_slug`: hidden input, fixed value `"white-lotus"`
  5. `source`: hidden input, fixed value `"abs-bai13"`
- **UI States:**
  - Responsive layout (grid collapses from 2-column desktop to 1-column on mobile `<=850px`).
  - Interactive submit hover gradient transition and subtle button raise effect.

---

## 3. OWNER ROUTE AUDIT & AUTHORIZATION

### 3.1 Route: `/crm` (Legacy Customer Interaction System)
- **Target URL:** `https://nnc-fde-hub-v2.web.app/crm`
- **Page Component:** `CrmPage.tsx`
- **Auth Boundary:** Enforces `config.access.adminEmails` (specifically `dungvs11102002@gmail.com`). Non-admin logged-in users see an explicit error notice: `"Tài khoản <email> không thuộc danh sách quản trị được cấp quyền."`
- **Data Source:** Firestore collection `salesLeads`, queried ordered by `createdAt` descending, capped at 100 items.
- **Triage Actions:**
  - `setStatus(id, 'contacted')`: Updates lead status to `"Đã liên hệ"`.
  - `setStatus(id, 'qualified')`: Updates lead status to `"Phù hợp"`.
  - `setStatus(id, 'closed')`: Updates lead status to `"Đóng"`.
- **Card Fields Rendered:** Lead full name, email, phone, campaign slug, current status badge, and email dispatch status (`emailStatus`).

### 3.2 Route: `/admin` (Legacy Meeting Approval Center)
- **Target URL:** `https://nnc-fde-hub-v2.web.app/admin`
- **Page Component:** `AdminPage.tsx`
- **Auth Boundary:** Enforces `config.access.adminEmails` (`dungvs11102002@gmail.com`).
- **Data Source:** Firestore collection `bookings`, queried ordered by `createdAt` descending, capped at 50 items.
- **Approval Actions (`decide`):**
  - `approved`: Sets status to `'approved'`, clears decision reason.
  - `reschedule_required`: Prompts user for reason via browser prompt, sets status to `'reschedule_required'`.
  - `rejected`: Prompts user for reason, sets status to `'rejected'`.
- **Card Fields Rendered:** Project name, objective, requester name, requester email, priority tag (🔴 Khẩn cấp / 🟡 Quan trọng / 🟢 Bình thường), decision buttons.

### 3.3 Route: `/os` & `/os/*` (Executive Command Center - Personal CRM & Agent OS)
- **Target URL:** `https://nnc-fde-hub-v2.web.app/os`
- **Page Component:** `OsDashboardPage.tsx`
- **Sub-navigation Tabs & Features:**
  1. **📊 Overview Command Center:** High-level executive KPI summary cards for Persons, Agents, OKRs progress, and active Projects.
  2. **📥 Unified Intake Inbox:** Merges intake entries from `/dat-lich` bookings and `/mua` sales leads into a single queue.
  3. **👥 Person 360 & Relationship Management:** Visualizes normalized Person entities with dual roles, contact details, consent flags, and tags.
  4. **🤖 Agent Operations Lab:** Agent registry with versioning, execution run metrics, and evaluation verdicts (`Agent`, `AgentVersion`, `AgentRun`, `AgentEvaluation`).
  5. **🎯 OKRs & Key Results:** Displays Q3 2026 strategic objectives with baseline/target metrics and progress percentage.
  6. **🚀 Projects & Kanban Board:** Tracks project work items across `todo`, `in_progress`, and `done` statuses.
  7. **⚖️ Decisions & Evidence Log:** Audit log of executive decisions and linked test/verification evidence items.
  8. **⚡ System Health:** Runtime diagnostic panel confirming Firebase Auth, Firestore Rules, Express API, and Discovery Gate status.
- **Data Engine:** Powered by canonical domain schemas in `src/types/os.ts` and seeded via `src/services/osStore.ts` with string normalization (`normalizeStr`) and contact deduplication (`findExistingPerson`).

---

## 4. CROSS-ROUTE DATA MAP & FINDINGS SUMMARY

1. **Route Preservation:** Public intake routes (`/dat-lich`, `/mua`) are 100% operational and maintain complete backward compatibility with backend endpoints.
2. **Entity Resolution Need:** Legacy `/crm` (`salesLeads`) and `/admin` (`bookings`) store entries in isolated collections; `/os` introduces unified Person 360 and Intake inbox model to bridge this gap.
3. **Owner Protection:** Owner routes (`/crm`, `/admin`, `/os`) strictly enforce authentication and authorization against the owner email `dungvs11102002@gmail.com`.
4. **Verification Status:** Project typecheck, vitest unit tests (`booking.test.ts`, `crm.test.ts`), Express API node test harness, and Vite build executed cleanly with 0 errors.

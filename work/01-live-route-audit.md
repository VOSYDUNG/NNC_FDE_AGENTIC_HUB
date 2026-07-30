# 01 — LIVE ROUTE AUDIT

**Audit Timestamp:** 2026-07-30T12:25:00+07:00  
**Auditor:** W0.2 Live Application Auditor  
**Live URL Inspected:** `https://nnc-fde-hub-v2.web.app`  

---

## 1. LIVE ROUTE INVENTORY

| Route Path | Type | Title / Page Description | Inputs / Forms | Target Firestore Collection | Auth Boundary | Status |
|---|---|---|---|---|---|---|
| `/` | Public | NNC FDE Agentic Hub — Võ Sỹ Dũng | Navigation, project links, audio toggle | None | Public | Working |
| `/dat-lich` | Public | Đề nghị họp & Triển khai R&D | `requesterName`, `requesterEmail`, `projectName`, `meetingType`, `objective`, `expectedOutput`, `proposedTime1`, `proposedTime2`, `durationMinutes` | `bookings` (via `POST /api/bai12/booking`) | Public | Working |
| `/mua` | Public | Đào tạo Agent — Đăng ký chương trình | `ho_ten`, `email`, `dien_thoai`, `campaign_slug`, `source` | `salesLeads` (via `POST /api/bai13/submit` or `/api/bai13/white-lotus-order`) | Public | Working |
| `/crm` | Owner | Hệ thống Quản trị Khách hàng | Triage buttons (`setStatus`: contacted, qualified, closed), Google Sign-In | `salesLeads` | Owner-only (`dungvs11102002@gmail.com`) | Working |
| `/admin` | Owner | Quản trị Đề nghị họp | Booking triage buttons (`setStatus`: confirmed, rescheduled, completed, cancelled), Google Sign-In | `bookings` | Owner-only (`dungvs11102002@gmail.com`) | Working |

---

## 2. FORM BEHAVIOR & NETWORK CALLS

- `/dat-lich` posts JSON payload to backend endpoint (`http://localhost:8080/api/bai12/booking` or configured production URL). Returns `{ ok: true, id, status, emailSent }`.
- `/mua` posts URL-encoded form data to `/api/bai13/submit` or `/api/bai13/white-lotus-order`. Redirects 303 to `/mua-thanh-cong.html?lead=...`.
- Owner views `/crm` and `/admin` use Firestore real-time queries (`onSnapshot` / `getDocs`) filtered by `orderBy('createdAt', 'desc')` when authenticated as `dungvs11102002@gmail.com`.

---

## 3. AUDIT FINDINGS & DISCOVERY OBSERVATIONS

1. Current CRM is split between `/admin` (`bookings`) and `/crm` (`salesLeads`).
2. There is no unified `Person` entity linking bookings and intake leads to the same individual.
3. `/crm` and `/admin` currently lack Person 360, Agent Lab, Goal/OKR tracking, Project Kanban, and evidence management.
4. Public routes `/dat-lich` and `/mua` must remain fully operational without breaking changes.

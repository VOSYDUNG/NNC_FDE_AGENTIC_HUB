# 02 — LIVE ROUTE AUDIT

**Audit Timestamp:** 2026-07-30T14:38:13+07:00  
**Auditor:** W0.2 Live Application Auditor  
**Production URL:** `https://nnc-fde-hub-v2.web.app`  

---

## 1. LIVE ROUTE INVENTORY TABLE

| Route Path | Access Type | Page Title / Description | Form Fields / Inputs | Backend API / Collection | Auth Boundary | Status |
|---|---|---|---|---|---|---|
| `/` | Public | NNC FDE Agentic Hub — Home | Navigation bar, project catalog, sound toggle | Runtime Config (`runtime-config.json`) | Public | Active / Working |
| `/dat-lich` | Public | Đề nghị họp & Triển khai R&D | `requesterName`, `requesterEmail`, `department`, `role`, `proposedTime1`, `proposedTime2`, `proposedTime3`, `meetingMode`, `meetingType`, `projectName`, `objective`, `expectedOutput`, `currentProblem`, `priority`, `deadline`, `attendees`, `documentLink`, `sensitiveData`, `safetyConfirmed` | `POST /api/bai12/booking` -> `bookings` collection | Public + Mandatory Google Auth | Active / Working |
| `/mua` (`/mua.html`) | Public | Đào tạo Agent — Đăng ký chương trình | `ho_ten`, `email`, `dien_thoai`, `campaign_slug`, `source` | `POST /api/bai13/white-lotus-order` -> `salesLeads` collection | Public | Active / Working |
| `/crm` | Owner | Hệ thống Quản trị Khách hàng | Triage status buttons (`contacted`, `qualified`, `closed`) | Firestore `salesLeads` real-time query | Owner Only (`dungvs11102002@gmail.com`) | Active / Working |
| `/admin` | Owner | Trung tâm Phê duyệt Yêu cầu | Decision buttons (`approved`, `reschedule_required`, `rejected`), reason prompt | Firestore `bookings` real-time query | Owner Only (`dungvs11102002@gmail.com`) | Active / Working |
| `/os` (`/os/*`) | Owner | Executive Command Center | Subnav tabs (Overview, Inbox, People, Agents, OKRs, Kanban, Decisions, System Health) | `osStore` seed data & unified state | Owner Only (`dungvs11102002@gmail.com`) | Active / Working |

---

## 2. AUDIT OBSERVATIONS

1. Both `/dat-lich` and `/mua` are live and fully operational on `https://nnc-fde-hub-v2.web.app`.
2. Public intake requests submit to `services/course-api/src/server.js` backend API via Firebase Admin SDK.
3. Owner routes `/crm`, `/admin`, and `/os` strictly enforce Google Auth for `dungvs11102002@gmail.com`.

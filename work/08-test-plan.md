# 08 — TEST PLAN

**Updated:** 2026-07-30  
**Owner:** L7 Quality, Release & Evidence Leader  

---

## 1. AUTOMATED TEST SUITE

### 1.1 Frontend Tests (`npm run test -w app`)
- `src/lib/booking.test.ts` — Booking payload validation & formatting tests.
- `src/lib/crm.test.ts` (NEW) — Person deduplication logic, Intake state transitions, OKR progress calculations, Agent evaluation verdicts.

### 1.2 Backend & API Tests (`npm run test -w @nnc-fde/course-api`)
- `node --test` — API endpoints validation:
  - `POST /api/bai12/booking` (Bài 12 structured booking)
  - `POST /api/bai13/submit` (Bài 13 intake submission)
  - Validation schema rules & error responses.

### 1.3 Full Verification Command
- `npm run check` (runs typecheck, unit tests, and production Vite build).

---

## 2. MANUAL & VERIFICATION CHECKS

1. **Owner Authentication Gate:** Verify `/os` redirects unauthenticated users or users with email != `dungvs11102002@gmail.com`.
2. **Public Intake Integrity:** Verify `/dat-lich` and `/mua` forms submit successfully and create both legacy records and linked Person/Intake records.
3. **Owner Dashboard Functionality:** Verify Person 360, Agent Lab, Goals/OKRs, Projects Kanban, Decisions, and Evidence tabs render cleanly with empty, loading, and populated states.

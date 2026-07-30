# 03 — REQUIREMENT TRACEABILITY MATRIX

**Version:** 1.0  
**Updated:** 2026-07-30T12:25:00+07:00  

---

## REQUIREMENT MATRIX

| Req ID | Description | Mandatory | Leader | Worker | Target Files | Tests | Evidence | Status | Review |
|---|---|---|---|---|---|---|---|---|---|
| REQ-PUB-001 | Preserve public `/dat-lich` booking intake functionality | YES | L4 / L6 | W4.1 / W6.1 | `app/src/pages/BookingPage.tsx`, `services/course-api/src/server.js` | vitest / node --test | API test log | IN_PROGRESS | PENDING |
| REQ-PUB-002 | Preserve public `/mua` training intake functionality | YES | L4 / L3 | W4.1 / W3.3 | `app/public/templates/mua.template.html`, `services/course-api/src/server.js` | node --test | Form submission log | IN_PROGRESS | PENDING |
| REQ-CRM-001 | Canonical `Person` domain model & deduplication | YES | L2 / L6 | W2.1 / W6.1 | `app/src/types/crm.ts`, `app/src/services/crm.ts` | vitest | Deduplication test | PLANNED | PENDING |
| REQ-CRM-002 | Unified Intake Inbox for bookings & leads | YES | L4 / L6 | W4.2 / W6.1 | `app/src/pages/os/InboxPage.tsx` | vitest | Screenshot / UI test | PLANNED | PENDING |
| REQ-CRM-003 | Person 360 view with timeline & commitments | YES | L4 | W4.2 | `app/src/pages/os/Person360Page.tsx` | vitest | Screenshot / UI test | PLANNED | PENDING |
| REQ-CRM-004 | Engagement Pipeline Kanban view | YES | L4 | W4.2 | `app/src/pages/os/PeoplePage.tsx` | vitest | Pipeline screenshot | PLANNED | PENDING |
| REQ-AGT-001 | Agent Registry & Version Management | YES | L5 | W5.1 | `app/src/pages/os/AgentsPage.tsx` | vitest | Agent version log | PLANNED | PENDING |
| REQ-AGT-002 | Agent Runs & Evaluations with Pass/Fail evidence | YES | L5 | W5.1 / W5.3 | `app/src/pages/os/AgentDetailPage.tsx` | vitest | Eval log | PLANNED | PENDING |
| REQ-GOL-001 | Objectives & Key Results (OKRs) management | YES | L4 / L6 | W4.3 / W6.2 | `app/src/pages/os/GoalsPage.tsx` | vitest | OKR status screenshot | PLANNED | PENDING |
| REQ-WRK-001 | R&D Projects, WorkItems, Kanban & Countdown | YES | L4 / L6 | W4.3 / W6.2 | `app/src/pages/os/ProjectsPage.tsx` | vitest | Kanban screenshot | PLANNED | PENDING |
| REQ-CHK-001 | Structured Check-in history for goals & projects | YES | L6 | W6.2 | `app/src/pages/os/CheckInsPage.tsx` | vitest | Check-in log | PLANNED | PENDING |
| REQ-DEC-001 | Decision Log & Evidence Deliverables repository | YES | L4 / L6 | W4.3 / W6.2 | `app/src/pages/os/DecisionsPage.tsx`, `app/src/pages/os/EvidencePage.tsx` | vitest | Evidence index | PLANNED | PENDING |
| REQ-AI-001 | Bounded AI Context Retrieval & Source-Referenced Output | YES | L5 | W5.2 / W5.4 | `app/src/services/aiContext.ts` | vitest | AI source output log | PLANNED | PENDING |
| REQ-SEC-001 | Owner Auth Enforcement & Firestore Security Rules | YES | L3 | W3.2 | `firestore.rules`, `firestore.rules.template` | firebase emulator test | Rules test log | IN_PROGRESS | PENDING |
| REQ-MIG-001 | Additive Reversible Migration & Verification Runbook | YES | L2 | W2.2 / W2.3 | `scripts/migrate-crm.mjs` | node --test | Migration dry-run log | PLANNED | PENDING |
| REQ-REL-001 | Build Verification, E2E Test & Evidence Pack | YES | L7 | W7.1 / W7.4 | `work/12-evidence-index.md` | vitest, tsc, firebase deploy | Release log | PLANNED | PENDING |

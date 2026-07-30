# 07 — FILE OWNERSHIP AND LOCKING LEDGER

**Audit Timestamp:** 2026-07-30T14:38:13+07:00  
**Specification:** `GOAL_NNC_FDE_AGENTIC_VALUE_CRM_BAI19_v2.4.md`  
**Auditor:** L0 Recovery & Architecture Leader  

---

## 1. FILE OWNERSHIP & LOCK MATRIX FOR PHASES P1–P12

| Path / Glob | Owner Agent | Reviewer Agent | Lock Status | Reason & Scope |
|---|---|---|---|---|
| `app/src/App.tsx` | L0 Architecture Leader | AO-00 | LOCKED | Shared App Router & Route Declarations |
| `app/src/components/Shell.tsx` | L3 CRM UX Leader | L0 | DELEGATED | Header Nav & Shared App Shell |
| `app/src/types/os.ts` & `crm.ts` | L1 Product Leader | L0 | LOCKED | Value CRM & Agentic Domain Schemas |
| `app/src/services/osStore.ts` | L2 Data Leader | L0 | DELEGATED | Value CRM & Firestore Store Engine |
| `services/course-api/src/*` | L4 Services Leader | L3 | DELEGATED | Express API, Email, Routing & Telegram |
| `app/src/pages/os/*` | L3 / W3.1 / W3.2 | L3 | DELEGATED | Value Pipeline, Inbox, Person 360, Agent Lab |
| `app/src/services/agenticRuntime.ts` | L5 AI Leader | L5 | DELEGATED | Agentic Layer (Goal, Plan, Tool, Approval) |
| `firestore.rules` | L2 Security Leader | L0 | LOCKED | Firestore Security Rules & Owner Auth |
| `work/*` | AO-00 Orchestrator | AO-00 | LOCKED | Audit, Gap Matrices & Ledgers |
| `evidence/*` | L6 Quality Leader | AO-00 | DELEGATED | Verification Evidence & Release Audit |

---

## 2. CONCURRENCY RULES

1. No two Workers may modify the same file simultaneously.
2. Shared contract files (`types/os.ts`, `App.tsx`, `firestore.rules`) are locked by Leaders.
3. Feature implementation WORKERS may only edit files within their explicit file ownership scope.

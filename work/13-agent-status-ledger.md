# 13 — AGENT STATUS LEDGER & PRODUCT REQUIREMENT MATRIX

**Framework:** ANTIGRAVITY BUILD AGENT OS v2.1  
**Goal Specification:** `GOAL_NNC_FDE_AGENTIC_VALUE_CRM_BAI19_v2.4.md` (v2.4 Goal)  
**Updated:** 2026-07-30T14:38:13+07:00  
**Orchestrator:** AO-00 Build Agent OS  

---

## 1. PRESERVED SUBAGENT BOOTSTRAP EVIDENCE (6 CONVERSATION IDs)

| Conversation ID | Subagent Role Name | Role Title | Parent ID | Bootstrap Scope | Status | Reviewer | Verdict |
|---|---|---|---|---|---|---|---|
| `aa8701b3-e5f1-452d-9d2c-d70fc1149d96` | `AO-00-Build-Agent-OS` | Program Integrator | Main | Subagent Harness Orchestration | COMPLETE | AO-00 | BOOTSTRAP_VERIFIED |
| `6c59dda7-4efd-44e0-9dfa-efb43cb09c4a` | `L0-Recovery-Architecture-Leader` | Architecture Leader | `aa8701b3` | Architecture & Recovery Audit | COMPLETE | AO-00 | BOOTSTRAP_VERIFIED |
| `586ba9c9-2f9c-4660-9682-627d6c40f368` | `W0.1-Repo-Auditor` | Repo Auditor | `6c59dda7` | Codebase Facts Audit | COMPLETE | L0 Leader | BOOTSTRAP_VERIFIED |
| `e387ec9d-a278-4a1a-8b4c-161589db801f` | `W0.2-Live-Auditor` | Live App Auditor | `6c59dda7` | Live Route Audit | COMPLETE | L0 Leader | BOOTSTRAP_VERIFIED |
| `e9aa127f-40b1-4d1e-8f10-8a8ce8b0cd9b` | `L6-Quality-Release-Leader` | Quality Leader | `aa8701b3` | Release & Purity Audit | COMPLETE | AO-00 | BOOTSTRAP_VERIFIED |
| `82291179-a701-4ad2-ad51-682a3cd63650` | `W6.2-Security-Release-Auditor` | Security Auditor | `e9aa127f` | Secret & Security Audit | COMPLETE | L6 Leader | BOOTSTRAP_VERIFIED |

*Note: The 6 conversation IDs above represent subagent setup bootstrap verification. All v2.4 Goal product requirement PASS claims have been RESET.*

---

## 2. RESET PRODUCT REQUIREMENT MATRIX (GOAL v2.4)

### A. Bài 19 Deterministic Core Requirements

| Req ID | Description | Mandatory | Leader | Worker | Target Files | Status | Review |
|---|---|---|---|---|---|---|---|
| `REQ-B19-01` | Multi-source Value Intake (web, email, CSV, webhook, dedup) | YES | L4 | W4.1 | `app/src/pages/os/InboxPage.tsx` | DISCOVERING | PENDING |
| `REQ-B19-02` | Accounts, Roles & RBAC (Owner, Collaborator, Viewer, Service) | YES | L2 | W2.2 | `firestore.rules`, `osStore.ts` | DISCOVERING | PENDING |
| `REQ-B19-03` | Configurable Routing & Assignment Rules engine | YES | L4 | W4.1 | `services/course-api/src/server.js` | DISCOVERING | PENDING |
| `REQ-B19-04` | 4-Column Drag-and-Drop Value Pipeline with metrics | YES | L3 | W3.1 | `app/src/pages/os/PipelinePage.tsx` | DISCOVERING | PENDING |
| `REQ-B19-05` | Risk Alerts (high value stalled, response overdue) + Telegram | YES | L4 | W4.2 | `services/course-api/src/telegram.js` | DISCOVERING | PENDING |
| `REQ-B19-06` | Automated Status Communication jobs, templates & audit | YES | L4 | W4.2 | `services/course-api/src/email.js` | DISCOVERING | PENDING |

### B. Value CRM Requirements

| Req ID | Description | Mandatory | Leader | Worker | Target Files | Status | Review |
|---|---|---|---|---|---|---|---|
| `REQ-VCRM-01` | Canonical Person 360 & Organization linked to `/dat-lich` | YES | L1 / L3 | W1.2 / W3.1 | `app/src/types/os.ts`, `osStore.ts` | DISCOVERING | PENDING |
| `REQ-VCRM-02` | ValueOpportunity schema separating financial vs non-financial value | YES | L1 | W1.2 | `app/src/types/os.ts` | DISCOVERING | PENDING |
| `REQ-VCRM-03` | Timeline & Next Actions without fictional sales staff or fake revenue | YES | L3 | W3.1 | `app/src/pages/os/Person360Page.tsx` | DISCOVERING | PENDING |

### C. Agentic Runtime Requirements (Layer 3)

| Req ID | Description | Mandatory | Leader | Worker | Target Files | Status | Review |
|---|---|---|---|---|---|---|---|
| `REQ-AGT-01` | AgentGoal, AgentPlan, Tool, Approval, Observation, Evidence loop | YES | L5 | W5.1 | `app/src/services/agenticRuntime.ts` | DISCOVERING | PENDING |
| `REQ-AGT-02` | Bounded Context Loader (`loadBoundedContext`) with source refs | YES | L5 | W5.1 | `app/src/services/aiContext.ts` | DISCOVERING | PENDING |
| `REQ-AGT-03` | Product Agents PA-01 to PA-06 (Intake, Plan, Relation, Risk, Comm, Outcome) | YES | L5 | W5.2 | `app/src/pages/os/AgentsPage.tsx` | DISCOVERING | PENDING |
| `REQ-AGT-04` | Tool Registry with side-effect levels (READ_ONLY, PROTECTED_WRITE) | YES | L5 | W5.1 | `app/src/services/agenticRuntime.ts` | DISCOVERING | PENDING |
| `REQ-AGT-05` | Owner Approval Queue (`/os/approvals`) for protected side-effects | YES | L3 / L5 | W3.1 / W5.1 | `app/src/pages/os/ApprovalsPage.tsx` | DISCOVERING | PENDING |
| `REQ-AGT-06` | Indirect Prompt Injection protection and instruction/data separation | YES | L5 | W5.2 | `app/src/services/agenticRuntime.ts` | DISCOVERING | PENDING |

---

## 3. P0 AUDIT GATE VERDICT

```text
P0_AUDIT_GATE = PASS
PRODUCT REQUIREMENT STATUS: RESET & DISCOVERING
FEATURE IMPLEMENTATION ALLOWED: NO
NEXT GATE: USER APPROVAL FOR RECOVERY PLAN
```

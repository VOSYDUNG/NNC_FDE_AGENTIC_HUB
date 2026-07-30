# 01 — CURRENT OS INVENTORY

**Audit Timestamp:** 2026-07-30T14:38:13+07:00  
**Auditor:** L0 Recovery & Architecture Leader  

---

## 1. EXISTING OS COMPONENT INVENTORY

| Component ID | Actual Route / File Path | Purpose / Capability | Source Data | Current Status | Goal v2.4 Decision |
|---|---|---|---|---|---|
| OS-COMP-001 | `/os` (`OsDashboardPage.tsx`) | Executive Command Center Dashboard | `osStore.ts` seed data | Mock / Prototype | CONNECT & EXTEND to Value CRM |
| OS-COMP-002 | `/os` (Inbox Tab) | Intake Inbox view | `initialIntakes` array | Mock / Partial | EXTEND to Multi-Source Value Inbox (`CRM-01`) |
| OS-COMP-003 | `/os` (People Tab) | Person 360 & Contact cards | `initialPersons` array | Seed / Prototype | CONNECT to Canonical Person 360 (`CRM-01`, `CRM-02`) |
| OS-COMP-004 | `/os` (Agents Tab) | Agent Registry & Lab view | `initialAgents` array | Seed / Prototype | REFACTOR to Product Runtime Agents (`PA-01`..`PA-06`) |
| OS-COMP-005 | `/os` (Goals Tab) | OKRs Management view | `initialObjectives` array | Seed / Prototype | CONNECT to Goal-directed Agentic Runtime |
| OS-COMP-006 | `/os` (Projects Tab) | R&D Projects Kanban & WorkItems | `initialProjects` array | Seed / Prototype | EXTEND to 4-Column Value Pipeline (`CRM-04`) |
| OS-COMP-007 | `/os` (Decisions Tab) | Decision Log & Evidence Deliverables | `initialDecisions` array | Seed / Prototype | CONNECT to Agent Evidence Store (`PA-06`) |
| OS-COMP-008 | `/os` (Health Tab) | System & Runtime Health Panel | Static Signals | Working | KEEP & EXTEND to Service Runtime Health |

---

## 2. KEY REFACTORING DECISIONS FOR GOAL v2.4

1. **Remove Build-Agent Concepts from UI:** Ensure no internal Antigravity tags (`AO-00`, `Leader`, `Worker`, conversation IDs) are referenced in any UI view or client bundle.
2. **Implement Product Agents (`PA-01`..`PA-06`):**
   - `PA-01`: Value Intake Agent
   - `PA-02`: Opportunity Planning Agent
   - `PA-03`: Relationship Agent
   - `PA-04`: Risk Sentinel
   - `PA-05`: Communication Agent
   - `PA-06`: Outcome Review Agent
3. **Build Deterministic Layer 1 & 2 Core:** Implement the mandatory 6 Bài 19 capabilities (Multi-source intake, RBAC, Configurable Routing, 4-Column Drag-and-Drop Value Pipeline, Risk Alerts, Automated Status Communication) before Layer 3 Agentic autonomy is enabled.

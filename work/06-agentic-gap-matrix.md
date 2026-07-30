# 06 — AGENTIC LAYER GAP MATRIX (LAYER 3)

**Audit Timestamp:** 2026-07-30T14:38:13+07:00  
**Specification:** `GOAL_NNC_FDE_AGENTIC_VALUE_CRM_BAI19_v2.4.md`  
**Auditor:** L5 AI Integration Leader / W5.1 AI Context Builder  

---

## 1. AGENTIC CAPABILITY AUDIT & GAP MATRIX

| Requirement ID | Agentic Capability Name | Current Implementation in Codebase | Gap / Missing Subsystem | Proposed Delta for Goal v2.4 | Status |
|---|---|---|---|---|---|
| `REQ-AGT-01` | **Goal-directed Agent Runtime** | Basic static Agent cards in `/os` | Missing AgentGoal state machine (`Goal` -> `Context` -> `Plan` -> `Tool` -> `Approval` -> `Observation` -> `Evidence`) | Build `AgentRun` state machine in `osStore` executing Goal-directed plan cycles with step timeouts & hard limits | `GAP_IDENTIFIED` |
| `REQ-AGT-02` | **Context-Aware Retrieval** | `initialPersons` array lookups | Missing bounded context loader gathering Person, Organization, Opportunity, Timeline, and Risk history with source refs | Build `loadBoundedContext(opportunityId)` service providing grounded prompt context without secret leaks | `GAP_IDENTIFIED` |
| `REQ-AGT-03` | **Product Agents (PA-01 to PA-06)** | Antigravity build agents defined in dev | Missing Product Runtime Agents (`PA-01` Value Intake, `PA-02` Opportunity Planning, `PA-03` Relationship, `PA-04` Risk Sentinel, `PA-05` Communication, `PA-06` Outcome Review) | Implement Product Agent profiles in runtime, completely separated from Antigravity build-agent metadata | `GAP_IDENTIFIED` |
| `REQ-AGT-04` | **Tool Registry & Side-Effect Policy** | Hardcoded UI functions | Missing tool policy engine categorizing side-effects (`READ_ONLY`, `LOW_RISK_WRITE`, `PROTECTED_WRITE`, `EXTERNAL_COMMUNICATION`, `DESTRUCTIVE`) | Build ToolRegistry registering tools with strict schemas, role permissions, and approval requirements | `GAP_IDENTIFIED` |
| `REQ-AGT-05` | **Human Approval Queue** | Browser prompts for rejection reason | Missing formal ApprovalRequest queue for `PROTECTED_WRITE` and `EXTERNAL_COMMUNICATION` side-effects | Build `/os/approvals` UI & store queue blocking protected agent actions until owner explicitly approves | `GAP_IDENTIFIED` |
| `REQ-AGT-06` | **Observe & Replan Loop** | Single-pass UI rendering | Missing observation handler evaluating tool execution outputs, retrying failures, or replanning | Build step observation loop evaluating tool outputs, updating AgentPlan, and stopping safely upon limits | `GAP_IDENTIFIED` |
| `REQ-AGT-07` | **Evidence & Audit Store** | `work/12-evidence-index.md` file | Missing runtime `AgentEvidence` store recording Goal, plan, tool calls, approvals, observations, and outputs | Store structured `AgentEvidence` documents linked to `ValueOpportunity` and `AgentRun` | `GAP_IDENTIFIED` |

---

## 2. STRICT BOUNDARY ENFORCEMENT

- Product Agent names: `Value Intake Agent`, `Opportunity Planning Agent`, `Relationship Agent`, `Risk Sentinel`, `Communication Agent`, `Outcome Review Agent`.
- Antigravity build-agent names (`AO-00`, `Leader`, `Worker`, conversation IDs) MUST NEVER be stored in product runtime collections or web bundles.

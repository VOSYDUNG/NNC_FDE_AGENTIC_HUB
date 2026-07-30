# 05 — BÀI 19 DETERMINISTIC CAPABILITIES GAP MATRIX

**Audit Timestamp:** 2026-07-30T14:38:13+07:00  
**Specification:** `GOAL_NNC_FDE_AGENTIC_VALUE_CRM_BAI19_v2.4.md`  
**Auditor:** L1 Product & Domain Leader / W1.1 Requirement Analyst  

---

## 1. DETERMINISTIC BÀI 19 CAPABILITY AUDIT & GAP MATRIX

| Requirement ID | Bài 19 Capability Name | Current Implementation in Codebase | Gap / Missing Subsystem | Proposed Delta for Goal v2.4 | Status |
|---|---|---|---|---|---|
| `REQ-B19-01` | **Multi-source Value Intake** | `/dat-lich` and `/mua` web forms working | Missing CSV/XLSX import parser, email adapter intake queue, chat webhook, and formal duplicate candidate review queue | Build Unified Value Opportunity Inbox receiving `/dat-lich`, `/mua`, CSV import, and webhook. Add email/phone normalization & duplicate candidate review UI | `GAP_IDENTIFIED` |
| `REQ-B19-02` | **Accounts, Roles & Access (RBAC)** | Owner Google Auth check (`dungvs11102002@gmail.com`) in `firestore.rules` & UI | Missing explicit role model (`OWNER`, `COLLABORATOR`, `VIEWER`, `SERVICE`, `PUBLIC_VISITOR`) and invitation/revoke architecture | Implement formal UserRole model in `osStore` & security rules; enforce owner access for Dũng while supporting role hierarchy contracts | `GAP_IDENTIFIED` |
| `REQ-B19-03` | **Configurable Routing Rules** | Hardcoded backend assignment to owner | Missing configurable, ordered, testable routing rules engine (Source, Category, Value, Priority -> Queue/Owner) | Build versioned RoutingRules engine in `services/course-api` and `osStore` with order, priority, and dry-run explanation | `GAP_IDENTIFIED` |
| `REQ-B19-04` | **4-Column Value Pipeline** | List view in `/os` Projects tab | Missing exact 4-column drag-and-drop Value Pipeline (`1. TIỀM NĂNG GIÁ TRỊ`, `2. ĐANG LÀM RÕ`, `3. ĐÃ ĐỀ XUẤT GIÁ TRỊ`, `4. ĐÃ CAM KẾT`) with column metrics (count, financial value, strategic impact, operational impact) and StageHistory audit | Implement 4-Column Drag-and-Drop Value Pipeline component with column metrics, optimistic updates, and StageHistory tracking | `GAP_IDENTIFIED` |
| `REQ-B19-05` | **Risk Alerts & Sentinel** | Basic priority tags in `/admin` | Missing deterministic Risk Alert rules (`HIGH_VALUE_STALLED`, `HIGH_IMPACT_UNOWNED`, `RESPONSE_OVERDUE`, `FOLLOWUP_OVERDUE`) and Telegram alert dispatch | Build RiskAlert engine evaluating opportunity stage age, activity timeouts, and unowned high-impact items. Integrate Telegram bot alert adapter | `GAP_IDENTIFIED` |
| `REQ-B19-06` | **Automated Status Communication** | Basic single confirmation email in `/api/bai12/booking` | Missing state-transition triggered communication workflow (`REQUEST_RECEIVED`, `CLARIFICATION_REQUIRED`, `VALUE_PROPOSAL_READY`, `ENGAGEMENT_COMMITTED`), template rendering, delivery tracking, retries, and audit log | Implement CommunicationJob queue in backend server with template rendering, delivery status (`pending`, `sent`, `failed`), retries, and CommunicationAudit log | `GAP_IDENTIFIED` |

---

## 2. HARD ARCHITECTURAL PRINCIPLE

The 6 deterministic capabilities above constitute **Layer 1 (Firebase System of Record)** and **Layer 2 (CRM Services & Policy)**. AI features will NOT be used to mask or replace any missing capability in this matrix.

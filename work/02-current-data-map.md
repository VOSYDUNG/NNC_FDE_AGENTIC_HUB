# 02 — CURRENT DATA MAP

**Audit Timestamp:** 2026-07-30T12:25:00+07:00  
**Auditor:** W0.3 Data/Auth/Security Mapper  

---

## 1. EXISTING FIRESTORE COLLECTIONS

### 1.1 `bookings` Collection
- **Created by:** `POST /api/bai12/booking` (Express backend via `firebase-admin`)
- **Fields:**
  - `requesterName`: string
  - `requesterEmail`: string
  - `projectName`: string
  - `meetingType`: string
  - `objective`: string
  - `expectedOutput`: string
  - `proposedTime1`: string
  - `proposedTime2`: string
  - `durationMinutes`: number
  - `status`: `'pending' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled'`
  - `source`: `'bai12-docker-api'`
  - `emailStatus`: `'pending' | 'sent' | 'failed'`
  - `telegramStatus`: `'pending' | 'sent' | 'not_configured' | 'failed'`
  - `createdAt`: `FieldValue.serverTimestamp()`
  - `updatedAt`: `FieldValue.serverTimestamp()`
  - `schemaVersion`: `2`

### 1.2 `salesLeads` Collection
- **Created by:** `POST /api/bai13/submit` or `/api/bai13/white-lotus-order`
- **Fields:**
  - `fullName`: string
  - `email`: string
  - `phone`: string
  - `campaignSlug`: string
  - `productName`: string
  - `source`: string
  - `status`: `'new' | 'contacted' | 'qualified' | 'closed'`
  - `emailStatus`: `'pending' | 'sent' | 'failed'`
  - `createdAt`: `FieldValue.serverTimestamp()`
  - `updatedAt`: `FieldValue.serverTimestamp()`
  - `schemaVersion`: `1`

---

## 2. TARGET CANONICAL DATA MODEL (ADDITIVE MIGRATION MAP)

We will introduce new collections in a 100% additive, non-destructive manner:

- `persons`: Canonical contact record deduplicated by `normalizedEmail` and `normalizedPhone`.
- `organizations`: Organization entities linked to persons.
- `intakes`: Unified inbox item wrapping bookings, salesLeads, and training requests.
- `relationshipEvents`: Timeline event log for each Person.
- `commitments`: Follow-up action items resulting from bookings or meetings.
- `agents`: Agent registry items.
- `agentVersions`: Immutable prompt and configuration versions per Agent.
- `agentRuns`: Execution logs per Agent version.
- `agentEvaluations`: Review verdicts and pass/fail evidence per Agent run.
- `objectives`: Objectives (Mục tiêu cấp cao).
- `keyResults`: Key Results (Chỉ số/KPI).
- `projects`: R&D Projects.
- `workItems`: Task items under projects/key results.
- `blockers`: Active blockers and mitigations.
- `checkIns`: Goal/Project check-ins.
- `decisions`: Decision log and approval audit.
- `evidences`: Evidence deliverables and artifacts.
- `auditEvents`: Security & audit log.

---

## 3. MIGRATION COMPATIBILITY STRATEGY

1. **Additive Schema:** Legacy collections `bookings` and `salesLeads` will continue to function normally.
2. **Auto-linking Backfill:** An additive worker will backfill a `Person` and `Intake` for each legacy `booking` and `salesLead` record without modifying existing fields on legacy documents.
3. **Firestore Security Rules Extension:** Add owner-only read/write access for new collections (`persons`, `intakes`, `agents`, `objectives`, `projects`, etc.) while ensuring public access to internal collections remains strictly `false`.

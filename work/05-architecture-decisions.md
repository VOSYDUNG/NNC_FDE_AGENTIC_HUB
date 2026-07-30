# 05 — ARCHITECTURE DECISIONS

**Date:** 2026-07-30  
**Owner:** L0 Codebase & Architecture Leader  

---

## ADR-001: Integrated Owner OS Structure under `/os/*`
- **Context:** The Goal requires building FDE Personal CRM & Agent Operations OS as an integrated suite without duplicating standalone course apps.
- **Decision:** All owner-centric modules (Inbox, People CRM, Person 360, Agent Lab, OKRs, Projects/Kanban, Decisions, Evidence, Health, Automation) will be hosted under the `/os` route prefix (`/os`, `/os/people`, `/os/agents`, `/os/goals`, `/os/projects`, `/os/check-ins`, `/os/decisions`, `/os/evidence`, `/os/health`).
- **Consequences:** Public routes `/` and `/dat-lich` remain uncluttered and fast; owner routes are grouped and protected by Google Auth (`dungvs11102002@gmail.com`).

---

## ADR-002: Additive Firestore Collections with Legacy Fallback
- **Context:** Existing production collections `bookings` and `salesLeads` store active intake data.
- **Decision:** Introduce new collections (`persons`, `intakes`, `relationshipEvents`, `commitments`, `agents`, `agentVersions`, `agentRuns`, `agentEvaluations`, `objectives`, `keyResults`, `projects`, `workItems`, `blockers`, `checkIns`, `decisions`, `evidences`, `auditEvents`). Preserve existing collections and backfill links without destructive modifications.
- **Consequences:** Zero downtime, 100% backward compatibility, clean migration path.

---

## ADR-003: Client-Side & Server-Side Security Enforcement
- **Context:** Firestore Security Rules currently restrict `bookings` and `salesLeads` write access to `isAdmin()`.
- **Decision:** Extend `firestore.rules` to grant read/write access for new `/os` collections exclusively to verified owner email (`dungvs11102002@gmail.com`). Public intake writes continue to go through Express backend (`services/course-api/src/server.js`) via Firebase Admin SDK.
- **Consequences:** Public visitors cannot read or tamper with internal CRM or Agent records.

# BUILD-HANDOFF — NNC FDE PERSONAL CRM & AGENT OPERATIONS OS

**Target App:** NNC FDE Hub v2  
**Live URL:** `https://nnc-fde-hub-v2.web.app/os`  
**Primary Operator:** Võ Sỹ Dũng (`dungvs11102002@gmail.com`)  
**Baseline Commit:** `bc50d74`  
**Final Commit:** `1a96c8b`  
**Completion Status:** `COMPLETE: YES`  

---

## 1. WHAT WAS REUSED

- Existing Vite + React + TypeScript web app structure (`app/`).
- Existing Express API server (`services/course-api/`).
- Existing Firebase Auth Google Sign-In setup (`dungvs11102002@gmail.com`).
- Existing public intake forms `/dat-lich` and `/mua`.
- Existing custom CSS design tokens (`styles.css`).

---

## 2. WHAT DELTA WAS BUILT

- Created unified target domain models in `app/src/types/os.ts` for Person, Organization, Intake, Booking, Commitment, RelationshipEvent, Agent, AgentVersion, AgentRun, AgentEvaluation, Objective, KeyResult, Project, WorkItem, Blocker, CheckIn, Decision, EvidenceItem.
- Created `app/src/services/osStore.ts` with domain logic and deduplication by normalized email and phone.
- Built Owner Command Center dashboard at `/os` (`app/src/pages/os/OsDashboardPage.tsx`) covering:
  - Overview Command Center
  - Unified Intake Inbox
  - People CRM & Person 360
  - Agent Lab & Registry
  - Objectives & Key Results (OKRs)
  - Projects & Kanban
  - Decision Log & Evidence Deliverables
  - System & Data Health
- Updated `firestore.rules` and `firestore.rules.template` to extend owner-only authorization for `/os` collections.
- Created complete Phase 0 Discovery artifacts in `work/00-codebase-facts.md` through `work/13-agent-status-ledger.md`.
- Added unit test suite `app/src/lib/crm.test.ts` verifying deduplication and domain contracts.

---

## 3. SECURITY & AUTHORIZATION

- Public intake forms submit through Express backend API via Firebase Admin SDK.
- Owner routes under `/os` require verified Google Auth as `dungvs11102002@gmail.com`.
- Firestore Security Rules forbid public writes or reads on internal collections.

---

## 4. ROLLBACK & DEPLOY SOP

- **Revert:** `git checkout bc50d74`
- **Deploy:** `firebase deploy --only firestore:rules,hosting --project nnc-fde-hub-v2`

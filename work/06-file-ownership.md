# 06 — FILE OWNERSHIP AND LOCKING MATRIX

**Updated:** 2026-07-30  
**Owner:** L0 Codebase & Architecture Leader  

---

| Path / Glob | Owner Agent | Reviewer | Lock Status | Reason |
|---|---|---|---|---|
| `app/src/App.tsx` | L0 / AO-00 | L0 | LOCKED | Shared App Router |
| `app/src/components/Shell.tsx` | L4 | L0 | DELEGATED | App Header/Footer layout |
| `app/src/types/os.ts` | L0 | L1 / L2 | LOCKED | Core Domain Types contract |
| `app/src/services/osStore.ts` | L2 / L3 | L0 | DELEGATED | Firestore OS Store |
| `app/src/pages/os/*` | L4 / W4.2 / W4.3 | L4 | DELEGATED | Owner OS Pages |
| `app/src/services/aiContext.ts` | L5 / W5.2 | L5 | DELEGATED | Bounded AI Context Retrieval |
| `services/course-api/src/*` | L3 / W3.1 | L3 | DELEGATED | Express API endpoints |
| `firestore.rules` | L3 / W3.2 | L0 | LOCKED | Security Rules |
| `work/*` | AO-00 / L0 | AO-00 | LOCKED | Work Ledgers and Artifacts |
| `evidence/*` | L7 / W7.4 | AO-00 | DELEGATED | Evidence Index & Attachments |

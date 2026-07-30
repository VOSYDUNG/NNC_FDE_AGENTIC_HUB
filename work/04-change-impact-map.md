# 04 — CHANGE IMPACT MAP

**Audit Timestamp:** 2026-07-30T12:25:00+07:00  
**Auditor:** L0 Codebase & Architecture Leader  

---

## 1. TOUCHED & OWNED MODULES

| Component Layer | Files Affected | Potential Risk | Mitigation Strategy |
|---|---|---|---|
| Routing & App Shell | `app/src/App.tsx`, `app/src/components/Shell.tsx` | Breaking public route navigation | Keep `/` and `/dat-lich` intact. Add `/os/*` owner routes under protected owner layout. |
| Navigation Header | `app/src/components/Shell.tsx` | Visual disruption to public visitors | Show `FDE OS` link only when owner is authenticated or in owner view. |
| Domain Models & Types | `app/src/types/os.ts` (NEW) | Type mismatch | Create strict TypeScript interfaces matching target domain model contracts. |
| Data Layer & Firestore | `app/src/services/osStore.ts` (NEW), `firestore.rules` | Permission denial / data corruption | Implement additive collections with fallback; update `firestore.rules` for owner auth. |
| Backend & Express API | `services/course-api/src/server.js` | Disruption to `/api/bai12/booking` & `/api/bai13/submit` | Preserve existing endpoint signatures & behavior; add additive person/intake creation. |

---

## 2. REVERSIBILITY & ROLLBACK ASSURANCE

- All new Firestore collections (`persons`, `intakes`, `agents`, `objectives`, etc.) are isolated and additive.
- Legacy collections `bookings` and `salesLeads` will not have any existing fields removed or modified.
- Rollback can be accomplished by reverting the Git commit and redeploying existing Firebase hosting bundle.

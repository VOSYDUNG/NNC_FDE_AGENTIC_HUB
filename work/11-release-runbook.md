# 11 — RELEASE RUNBOOK

**Updated:** 2026-07-30  
**Owner:** L7 Quality, Release & Evidence Leader  

---

## 1. PRE-RELEASE CHECKLIST

1. Run `npm run check` (typecheck + vitest + node --test + vite build). All must pass.
2. Deploy Firestore Security Rules: `firebase deploy --only firestore:rules --project nnc-fde-hub-v2`.
3. Deploy Firebase Hosting: `firebase deploy --only hosting --project nnc-fde-hub-v2`.
4. Run live smoke test on `https://nnc-fde-hub-v2.web.app/os`.

---

## 2. ROLLBACK PROCEDURE

1. `git checkout HEAD~1`
2. `npm run check`
3. `firebase deploy --only hosting --project nnc-fde-hub-v2`

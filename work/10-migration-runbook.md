# 10 — MIGRATION RUNBOOK

**Updated:** 2026-07-30  
**Owner:** L2 Data & Migration Leader / W2.2 Migration Builder  

---

## 1. MIGRATION GOALS

1. Backfill legacy `bookings` documents into canonical `persons` and `intakes` documents.
2. Backfill legacy `salesLeads` documents into canonical `persons` and `intakes` documents.
3. Deduplicate `persons` by `normalizedEmail` (`email.trim().toLowerCase()`) and `normalizedPhone`.
4. Ensure 0 documents are deleted or mutated in `bookings` or `salesLeads`.

---

## 2. DRY-RUN AND VERIFICATION PROCEDURE

```bash
# Dry-run script to inspect candidates without writing to Firestore:
node scripts/migrate-crm.mjs --dry-run
```

Verification Invariants:
- `persons.length` >= distinct emails in (`bookings` + `salesLeads`).
- `intakes.length` == `bookings.length` + `salesLeads.length`.
- All legacy documents retain their original IDs and fields intact.

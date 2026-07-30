# 07 — DEPENDENCY GRAPH

**Updated:** 2026-07-30  
**Owner:** L0 Codebase & Architecture Leader  

---

```mermaid
graph TD
    P0[Phase 0: Discovery & Baseline] --> P1[Phase 1: Domain Contracts & Types]
    P1 --> P2[Phase 2: CRM Core & Person 360]
    P1 --> P3[Phase 3: Agent Operations & Lab]
    P1 --> P4[Phase 4: Goals, Projects & OKRs]
    P2 --> P5[Phase 5: AI Context & Workflows]
    P3 --> P5
    P4 --> P5
    P5 --> P6[Phase 6: Integration, Security & Release Gate]
```

---

## DEPENDENCY MATRIX BY WORKER

- **W2.1 / W3.1** depend on **W1.2** (Domain Model Design).
- **W4.2 (People CRM)** depends on **W2.1 (Firestore Schema)** & **W3.2 (Security Rules)**.
- **W4.3 (Agent/Goals/Projects UI)** depends on **W5.1 (Agent Registry)** & **W6.2 (OKR/Project State)**.
- **W5.2 (AI Context Retrieval)** depends on **W4.2 (Person 360)** & **W4.3 (Work Items)**.
- **W7.1 (E2E Tests)** & **W7.4 (Release)** depend on all implementation workers passing self-review.

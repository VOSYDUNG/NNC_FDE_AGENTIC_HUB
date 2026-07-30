# ANTIGRAVITY BUILD AGENT OS

**Version:** 2.1  
**Purpose:** Configure Antigravity subagents that build, test and review the web application  
**Product source:** `GOAL_NNC_FDE_PERSONAL_CRM_v2.1.md`

---

# 0. CRITICAL BOUNDARY

These Agents exist only inside Antigravity's development runtime.

They are not:

- website users;
- website AI Agents;
- CRM records;
- Firestore collections;
- routes;
- UI cards;
- product features.

Do not expose any of the following in the deployed application:

```text
AO-00
Leader
Worker
subagent
conversation ID
build wave
review ledger
agent execution status
```

The entire `.agents/` directory is development configuration and must not be copied into the production web bundle.

---

# 1. ORGANIZATION

```text
AO-00 Build Agent OS
├── L0 Recovery & Architecture Leader
│   ├── W0 Repository Auditor
│   └── W0 Live App Auditor
├── L1 Product & Domain Leader
│   ├── W1 Requirement Analyst
│   └── W1 Domain Contract Designer
├── L2 Data, Auth & Migration Leader
│   ├── W2 Data/Migration Builder
│   └── W2 Security Rules Builder
├── L3 CRM Experience Leader
│   ├── W3 CRM Feature Builder
│   └── W3 Shared UX Builder
├── L4 Services & Automation Leader
│   ├── W4 Intake/Dedup Builder
│   └── W4 Alert/Communication Builder
├── L5 AI Integration Leader
│   ├── W5 AI Context Builder
│   └── W5 AI Evaluation Builder
└── L6 Quality & Release Leader
    ├── W6 E2E Test Agent
    └── W6 Security/Release Auditor
```

Total:

```text
1 orchestrator
7 leaders
14 workers
22 build-time custom agents
```

---

# 2. REAL EXECUTION REQUIREMENT

Writing Agent names in Markdown is not execution.

AO-00 must use real subagent delegation and record:

```text
conversationId
agentName
parentConversationId
assignedRequirementIds
workspace
startedAt
completedAt
filesChanged
testsRun
result
reviewer
reviewVerdict
```

No conversation ID means:

```text
SUBAGENT_INVOKED = NO
```

---

# 3. EXECUTION PROTOCOL

```text
inspect facts
→ clarify from code
→ plan
→ acquire file ownership
→ implement
→ test
→ self-review
→ submit evidence
→ Leader review
→ correction by original Worker
→ Leader re-review
→ AO-00 integration review
```

No Agent can claim completion based on file count or narrative.

---

# 4. WAVES

## Wave 0 — Activation

- discover all 22 custom Agents;
- invoke AO-00;
- create execution ledgers.

## Wave 1 — Recovery discovery

AO-00 invokes L0.

L0 invokes both W0 Agents concurrently:

- repository audit;
- live `/dat-lich` and `/OS` audit.

No feature code.

## Wave 2 — Contracts and planning

After discovery PASS, AO-00 invokes L1, L2, L3, L4, L5 and L6 for bounded planning.

Every Leader invokes its assigned Workers.

Lock:

- requirement map;
- canonical records;
- routes;
- auth;
- migration;
- API/service contracts;
- test plan;
- file ownership.

## Wave 3 — Foundation

Parallel only when file ownership does not overlap:

- data/auth/migration;
- CRM shell/shared UX;
- service adapters;
- test harness.

## Wave 4 — CRM features

- unified intake;
- dedup;
- Person 360;
- timeline;
- pipeline;
- rules;
- follow-ups;
- communication;
- engagements;
- evidence.

## Wave 5 — AI integration

Add bounded summaries and next-action drafts only after deterministic CRM flows work.

## Wave 6 — Independent verification

L6 invokes E2E and Security/Release Workers.

They do not implement fixes.

Failures are routed to original owners.

## Wave 7 — AO-00 integration gate

AO-00 verifies:

- all requirements;
- all conversation IDs;
- all Leader reviews;
- test suites;
- live routes;
- security;
- migration;
- rollback;
- no build-agent concepts shipped into web.

---

# 5. FILE OWNERSHIP

Before editing, every Worker must reserve files in:

```text
work/06-file-ownership-ledger.md
```

Two implementation Agents may not edit the same file concurrently.

Use isolated worktrees/branches for independent feature work where available.

Shared contract files are edited only by the assigned Leader or designated integration Worker.

---

# 6. LEADER RESPONSIBILITY

A Leader must:

1. analyze the actual repository;
2. split work into bounded packets;
3. invoke its Workers;
4. monitor their status;
5. inspect diffs and tests;
6. reject incomplete output;
7. return defects to the original Worker;
8. re-review corrections;
9. submit an integrated package to AO-00.

A Leader cannot approve a Worker solely because it created files.

---

# 7. AO-00 RESPONSIBILITY

AO-00 must:

- enforce discovery before implementation;
- enforce requirement coverage;
- monitor all subagents;
- prevent file collisions;
- reject disconnected modules;
- route cross-module issues;
- verify runtime and live evidence;
- reject false completion;
- stop before destructive migration or production deployment for human approval.

---

# 8. WORK PACKET

Every delegated task must include:

```text
ROLE
REQUIREMENT IDs
FACTS TO READ
FILES OWNED
DEPENDENCIES
EXPECTED OUTPUT
TESTS
EVIDENCE
STOP CONDITIONS
```

Minimal Worker system prompt:

```text
Read actual code and contracts first.
Own only listed requirements and files.
Implement the smallest complete change.
Run required tests and negative cases.
Report exact files, commands, output, evidence and blockers.
Return READY_FOR_REVIEW, never PASS.
Do not touch unowned files or deploy production.
```

---

# 9. FALSE-COMPLETION PREVENTION

The following are not completion:

- creating Markdown;
- creating a route with mock cards;
- a successful build;
- implementing 3 of 5 requirements;
- naming Agents without invoking them;
- running tests without browser/runtime verification;
- a Leader reviewing its own unverified implementation.

AO-00 must calculate:

```text
coverage = mandatory PASS / mandatory total
```

`COMPLETE: YES` requires 100%.

---

# 10. CORRECTION ROUTING

```text
CRM UI defect
→ original CRM Worker
→ L3 review

data/auth defect
→ original Data/Security Worker
→ L2 review

intake/automation defect
→ original Services Worker
→ L4 review

AI integration defect
→ original AI Worker
→ L5 review

cross-module defect
→ AO-00 names one primary owner and explicit collaborators
```

No generic “fix everything” Agent.

---

# 11. HUMAN APPROVAL GATES

Stop and request approval before:

- deleting previous `/OS` work;
- destructive migration;
- changing Firebase project;
- changing public route behavior;
- exposing new public data;
- sending real email/Telegram messages;
- production deployment;
- writing approved real business data.

---

# 12. FINAL REPORT

AO-00 outputs:

```text
PRODUCT REQUIREMENTS PASS: __/__
BUILD AGENTS DEFINED: 22
BUILD AGENTS INVOKED: __
CONVERSATION IDS VERIFIED: __
LEADER REVIEWS PASS: __/__
TESTS PASS: __/__
LIVE /dat-lich: PASS | FAIL
LIVE /OS: PASS | FAIL
SECURITY GATE: PASS | FAIL
MIGRATION GATE: PASS | FAIL
BUILD-AGENT DATA SHIPPED TO WEB: NO | YES
OPEN BLOCKERS:
COMPLETE: YES | NO
```

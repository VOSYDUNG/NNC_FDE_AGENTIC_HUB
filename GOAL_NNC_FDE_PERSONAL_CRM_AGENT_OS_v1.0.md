# GOAL — NNC FDE PERSONAL CRM & AGENT OPERATIONS OS

**Version:** 1.0  
**Target app:** NNC FDE Hub v2  
**Current public route to inspect:** `https://nnc-fde-hub-v2.web.app/dat-lich`  
**Primary operator:** Võ Sỹ Dũng  
**Role:** FDE Agentic Systems / AI R&D / Technical Executive Operator  
**Executive Sponsor:** Sếp NNC  
**Runtime:** Existing codebase + Firebase environment discovered by Antigravity  
**Course relationship:** Outcome-equivalent adapter for Agent Boss Starter Bài 11–19  
**Production relationship:** Module of NNC AI OS, not a standalone sales CRM  
**PDE:** Preserve the existing name/meaning found in the codebase. Do not rename or invent its meaning before discovery.

---

# 1. NORTH STAR

Build one integrated personal operating CRM for Võ Sỹ Dũng to manage:

1. people and professional relationships;
2. incoming requests and bookings;
3. meetings, conversations, commitments and next actions;
4. Agent training, Agent versions, runs and evaluations;
5. goals, Key Results, work items and check-ins;
6. projects, blockers, decisions and evidence;
7. AI-assisted summaries, prioritization and operating review.

This is **not** a conventional sales CRM and is **not** an employee management system.

The product is owner-centric:

```text
Public person / collaborator / trainee
        ↓
Booking, request, interview, check-in or training interaction
        ↓
FDE Personal CRM
        ↓
Relationship context + work context + Agent context
        ↓
AI OS proposes next action
        ↓
Dũng reviews and executes
```

---

# 2. PRODUCT POSITIONING

## 2.1 Working product name

```text
FDE Personal CRM & Agent Operations
```

It may appear inside the existing NNC FDE Hub v2 navigation as:

```text
FDE OS
```

Do not rename the repository, Firebase project, production domain or existing PDE module without an explicit migration decision.

## 2.2 What “CRM” means here

CRM means **Context and Relationship Management**, not only Customer Relationship Management.

The central record is a `Person`, connected to:

- organization;
- relationship type;
- booking/request;
- meetings;
- conversations;
- commitments;
- Agent training;
- projects;
- goals;
- follow-ups;
- evidence.

## 2.3 Primary user

```yaml
primary_user:
  name: Võ Sỹ Dũng
  role: FDE Agentic Systems / AI R&D
  authority:
    - build prototypes
    - organize technical execution
    - manage personal relationships and commitments
    - train and evaluate Agents
  not_authorized_by_default:
    - approve NNC production budget
    - act as legal CEO
    - own company-wide employee data
    - deploy production changes without sponsor approval
```

## 2.4 Other actors

No staff-account hierarchy is required for the first production scope.

Supported actors:

- `OWNER`: Dũng, full access.
- `PUBLIC_VISITOR`: can submit approved public forms.
- `INVITED_PARTICIPANT`: can access a signed/tokenized interview, training or check-in session.
- `EXECUTIVE_SPONSOR_VIEWER` later: optional read-only, explicitly approved.
- `SYSTEM_AGENT`: service identity with least-privilege access.

---

# 3. COURSE ADAPTER MAP

Build one coherent product, not independent apps.

| Course lesson | Reused capability inside FDE OS |
|---|---|
| Bài 11 | Public professional profile / hub shell |
| Bài 12 | Booking and request intake |
| Bài 13 | Person/contact intake and unified relationship record |
| Bài 14 | Generic decision/approval audit pattern in sandbox only; no real payment authority |
| Bài 15 | Security, secrets, validation, audit and rollback |
| Bài 16 | AI-guided interview campaign |
| Bài 17 | Objective/Key Result check-in and status summary |
| Bài 18 | Project tracking, snapshot, change summary, Kanban/countdown |
| Bài 19 | Integrated personal CRM, workflow rules, alerts and automation |
| Bài 20 | NNC AI OS roadmap and governance, outside this build unless already present |

Course demonstrations may use mock data. Production modules must use approved and appropriately classified data.

---

# 4. HARD PRODUCT BOUNDARIES

## 4.1 Must build

- One canonical person/contact graph.
- One inbox for bookings, requests, interviews and training requests.
- Owner-only operating dashboard.
- Relationship timeline.
- Configurable pipelines for relationship/work states.
- Agent registry and training/evaluation records.
- Objectives, Key Results, work items and check-ins.
- Project tracking and blockers.
- Decisions and evidence.
- AI context retrieval and bounded recommendations.
- Audit log and health view.
- Migration from existing records without destructive replacement.
- Tests and evidence.

## 4.2 Must not build in this goal

- Full company sales CRM.
- Payroll, HRIS or employee administration.
- Company-wide RBAC with many staff accounts.
- Financial approval or payment execution.
- Replacement of MISA AMIS CRM or MISA Accounting.
- Autonomous production actions without human approval.
- New Telegram, Google or Cloudflare infrastructure when existing Firebase capabilities solve the requirement.
- A second database that duplicates the existing canonical data without an approved boundary.
- Ten separate course applications.

---

# 5. DISCOVERY GATE — MANDATORY BEFORE CODE

Antigravity has no permission to assume file paths, frameworks, database collections, authentication flow or current UI.

Before implementation, it must create:

```text
work/00-codebase-facts.md
work/01-live-route-audit.md
work/02-current-data-map.md
work/03-requirement-traceability.md
work/04-change-impact-map.md
```

## 5.1 Codebase facts to discover

- repository root;
- current branch and commit;
- package manager;
- app framework;
- route definitions;
- existing `/dat-lich` implementation;
- existing PDE implementation and terminology;
- Firebase project/config;
- Firebase Auth method;
- Firestore collections and indexes;
- Firestore Security Rules;
- server/backend mechanism;
- public form handlers;
- email/notification adapters;
- Agent training UI/data;
- current admin routes;
- current tests;
- current deploy scripts;
- current environment variable handling;
- existing design system/components.

## 5.2 Live route audit

Inspect the live application and record:

- page title and route behavior;
- public inputs and outputs;
- authentication boundaries;
- form fields;
- success/failure states;
- responsive behavior;
- network calls;
- current data written;
- broken links/errors;
- screenshots before changes.

## 5.3 Stop condition

No feature implementation begins until the Architecture Leader confirms:

```text
DISCOVERY_GATE = PASS
```

A pass requires actual paths and actual schemas, not guesses.

---

# 6. TARGET INFORMATION ARCHITECTURE

Adapt route names to the existing router, but preserve this capability map.

## 6.1 Public routes

```text
/                         Professional hub
/dat-lich                 Booking/request intake
/tham-gia/:token          Generic invited session entry
/phong-van/:token         AI-guided interview
/check-in/:token          Goal/project check-in
/agent-training/:token    Agent training session
```

## 6.2 Owner routes

```text
/os                       Command Center
/os/inbox                 Unified intake inbox
/os/people                People and relationship CRM
/os/people/:personId      Person 360
/os/calendar              Bookings and commitments
/os/agents                Agent registry
/os/agents/:agentId       Agent detail, versions, runs, evaluations
/os/goals                 Objectives and Key Results
/os/projects              Projects, Kanban and countdown
/os/check-ins             Check-in history
/os/decisions             Decisions and approvals audit
/os/evidence              Evidence and deliverables
/os/automation            Rules and notification policies
/os/health                Runtime and data health
/os/settings              Owner settings
```

Do not expose owner routes publicly.

---

# 7. CANONICAL DOMAIN MODEL

The implementation may use existing collection names when migration risk is lower. It must preserve the following conceptual contracts.

## 7.1 Person

```yaml
Person:
  id: string
  displayName: string
  normalizedName: string
  primaryEmail: string|null
  normalizedEmail: string|null
  primaryPhone: string|null
  normalizedPhone: string|null
  organizationId: string|null
  roles: string[]
  relationshipTypes: string[]
  sourceRefs: object[]
  status: active|inactive|archived
  tags: string[]
  ownerId: string
  consent:
    communication: boolean|null
    dataProcessing: boolean|null
    capturedAt: timestamp|null
  createdAt: timestamp
  updatedAt: timestamp
```

Deduplicate by normalized email and normalized phone. Never silently merge ambiguous people.

## 7.2 Organization

```yaml
Organization:
  id: string
  name: string
  normalizedName: string
  domain: string|null
  industry: string|null
  relationshipType: string|null
  status: active|inactive|archived
  createdAt: timestamp
  updatedAt: timestamp
```

## 7.3 Intake

Represents any inbound item.

```yaml
Intake:
  id: string
  type: booking|contact_request|training_request|interview|check_in|manual
  personId: string|null
  source: public_form|owner_entry|import|agent
  subject: string
  body: string|null
  status: new|reviewed|converted|closed|spam
  priority: low|normal|high|urgent
  requestedAt: timestamp
  assignedTo: ownerId
  linkedEntity:
    type: booking|engagement|agent|project|goal|null
    id: string|null
```

## 7.4 Booking and commitment

```yaml
Booking:
  id: string
  personId: string
  startAt: timestamp
  endAt: timestamp
  timezone: string
  purpose: string
  status: requested|confirmed|rescheduled|completed|cancelled|no_show
  publicTokenHash: string|null
  notes: string|null
  createdAt: timestamp
  updatedAt: timestamp

Commitment:
  id: string
  personId: string|null
  projectId: string|null
  description: string
  owner: ownerId
  dueAt: timestamp|null
  status: open|done|cancelled
  sourceEventId: string|null
```

## 7.5 Relationship event and timeline

```yaml
RelationshipEvent:
  id: string
  personId: string
  type: booking|meeting|message|note|training|interview|decision|follow_up
  occurredAt: timestamp
  title: string
  summary: string|null
  sourceRef: object|null
  createdBy: owner|system|agent
  visibility: owner_only|participant_visible
```

## 7.6 Agent registry

```yaml
Agent:
  id: string
  name: string
  purpose: string
  ownerId: string
  agentType: domain|orchestrator|utility
  parentProgram: NNC_AI_OS
  status: draft|testing|active|paused|retired
  currentVersionId: string|null
  inputContract: object
  outputContract: object
  toolPolicy: object
  dataPolicy: object
  createdAt: timestamp
  updatedAt: timestamp

AgentVersion:
  id: string
  agentId: string
  version: string
  systemPrompt: string
  modelConfig: object
  toolConfig: object
  acceptanceCriteria: object[]
  changelog: string
  status: draft|candidate|approved|rejected
  createdAt: timestamp

AgentRun:
  id: string
  agentId: string
  agentVersionId: string
  runType: test|course_demo|pilot|production
  inputRef: object
  outputRef: object
  status: queued|running|completed|failed|cancelled
  startedAt: timestamp|null
  completedAt: timestamp|null
  metrics: object
  error: object|null

AgentEvaluation:
  id: string
  agentRunId: string
  evaluator: owner|leader_agent|automated_test
  criteriaResults: object[]
  verdict: pass|fail|needs_review
  notes: string|null
  createdAt: timestamp
```

## 7.7 Goals and OKRs

Use the terminology already selected:

```text
Objective = Mục tiêu cấp cao
Key Result = Chỉ số/KPI cấp thấp
```

```yaml
Objective:
  id: string
  title: string
  description: string|null
  cycle: string
  ownerId: string
  status: draft|active|at_risk|completed|cancelled
  progress: number|null
  createdAt: timestamp
  updatedAt: timestamp

KeyResult:
  id: string
  objectiveId: string
  title: string
  metricType: number|percentage|milestone|boolean
  baseline: number|string|null
  target: number|string|null
  current: number|string|null
  unit: string|null
  confidence: number|null
  status: not_started|on_track|at_risk|off_track|completed
  updatedAt: timestamp
```

## 7.8 Work, project and blocker

```yaml
Project:
  id: string
  title: string
  objectiveId: string|null
  startAt: timestamp|null
  targetAt: timestamp|null
  status: planned|active|at_risk|completed|paused|cancelled
  summary: string|null
  createdAt: timestamp
  updatedAt: timestamp

WorkItem:
  id: string
  projectId: string|null
  keyResultId: string|null
  title: string
  description: string|null
  status: backlog|todo|in_progress|blocked|review|done
  priority: low|normal|high|critical
  ownerType: human|agent
  ownerId: string
  dueAt: timestamp|null
  acceptanceCriteria: object[]
  dependencyIds: string[]
  createdAt: timestamp
  updatedAt: timestamp

Blocker:
  id: string
  workItemId: string|null
  projectId: string|null
  description: string
  severity: low|medium|high|critical
  ownerId: string|null
  status: open|mitigated|resolved|accepted
  nextReviewAt: timestamp|null
```

## 7.9 Check-in

```yaml
CheckIn:
  id: string
  subjectType: objective|key_result|project|work_item|agent
  subjectId: string
  actorType: owner|participant|agent|leader
  actorId: string
  periodKey: string
  progress: number|null
  completed: string[]
  incomplete: string[]
  risks: string[]
  causes: string[]
  solutions: string[]
  nextActions: string[]
  confidence: number|null
  createdAt: timestamp
```

## 7.10 Decision and evidence

```yaml
Decision:
  id: string
  title: string
  context: string
  options: object[]
  decision: string
  decisionMaker: string
  status: proposed|approved|rejected|superseded
  decidedAt: timestamp|null
  linkedEntityRefs: object[]
  createdAt: timestamp

Evidence:
  id: string
  type: screenshot|test_log|url|document|metric|approval
  title: string
  description: string|null
  storageRef: string
  linkedEntityRefs: object[]
  capturedAt: timestamp
  redactionStatus: not_required|redacted|needs_review
```

## 7.11 Audit event

```yaml
AuditEvent:
  id: string
  actorType: owner|public|system|agent
  actorId: string|null
  action: string
  entityType: string
  entityId: string
  result: success|denied|failed
  metadataSafe: object
  occurredAt: timestamp
```

Never store secrets in audit metadata.

---

# 8. UNIFIED WORKFLOWS

## 8.1 Booking to relationship

```text
Public visitor submits /dat-lich
→ validate and rate-limit
→ find exact person match
→ create Person or request merge review
→ create Intake
→ create Booking
→ append RelationshipEvent
→ notify owner in existing approved channel
→ owner confirms/reschedules
→ create follow-up commitment
```

## 8.2 Agent training

```text
Owner selects Person or creates invited participant
→ creates AgentTrainingSession
→ issues signed, expiring token
→ participant completes training interaction
→ save transcript/evidence
→ Agent or owner evaluates output
→ create AgentEvaluation
→ update Person timeline
→ recommend next training action
```

## 8.3 Personal CRM pipeline

Default stages:

```text
New
→ Clarify
→ Planned
→ Active
→ Waiting
→ Completed
→ Archived
```

This pipeline applies to `Engagement`, not a sales deal.

Each card must display:

- person or subject;
- relationship/work type;
- next action;
- due date;
- last activity;
- risk;
- linked project/agent/objective.

## 8.4 Goal and work check-in

```text
Objective
→ Key Results
→ Projects and WorkItems
→ Owner/Agent check-in
→ detect gap and blocker
→ leader review
→ next action
→ evidence
```

Nine-question check-in may be reused for Key Results, but owner/Agent modes may use a shorter operational form.

## 8.5 Project review

```text
Current project snapshot
→ compare with previous snapshot
→ identify changed items
→ summarize:
   1. completed
   2. newly started
   3. blocked
   4. overdue
   5. next critical action
→ show Kanban and countdown
```

## 8.6 Agent execution review

```text
Goal
→ Leader plan
→ Worker tasks
→ Worker evidence
→ Leader review
→ correction routed to original worker
→ Leader re-review
→ Agent OS integration review
→ final acceptance or reopen
```

---

# 9. AI CAPABILITIES

AI is a bounded operating assistant.

## 9.1 AI may

- summarize relationship history;
- propose next actions;
- prepare meeting context;
- group similar requests;
- suggest exact person merge candidates;
- summarize Agent runs;
- detect missing acceptance criteria;
- identify stale commitments;
- identify risks and dependencies;
- draft check-in or follow-up text;
- produce weekly operating summaries;
- answer from approved Firebase records with source references.

## 9.2 AI must not

- auto-merge ambiguous people;
- send external communication without an approved policy or owner action;
- change authority or access;
- approve budget/payment;
- delete records without reversible workflow;
- invent evidence;
- mark work complete without tests/evidence;
- expose internal records to public sessions;
- treat course mock data as production truth.

## 9.3 AI output contract

Every actionable recommendation must contain:

```yaml
recommendation:
  action: string
  reason: string
  sourceRefs: object[]
  confidence: low|medium|high
  requiresHumanApproval: boolean
```

---

# 10. OWNER DASHBOARD

## 10.1 Command Center

Display:

- today’s bookings;
- new intakes;
- overdue commitments;
- people needing follow-up;
- active Agent runs;
- failed Agent runs;
- Objectives at risk;
- blocked projects/work items;
- decisions waiting;
- evidence missing;
- system health.

## 10.2 Person 360

Display:

- identity and organization;
- relationship types;
- timeline;
- bookings;
- conversations;
- commitments;
- projects;
- Agent training sessions;
- open next actions;
- AI summary with source references.

## 10.3 Agent Lab

Display:

- Agent registry;
- version history;
- test/pilot/production labels;
- run status;
- evaluation criteria;
- pass/fail evidence;
- unresolved failures;
- owner approval gate.

## 10.4 Work OS

Display:

- Objectives and Key Results;
- projects;
- Kanban;
- blockers;
- check-ins;
- decisions;
- evidence;
- leader/worker status.

---

# 11. AUTOMATION RULES

Build a generic rule engine only when the existing codebase does not already contain one.

Initial rules:

1. New booking → create/update Person + Intake + Booking.
2. Booking within 24 hours without confirmation → owner alert.
3. Relationship without activity for configured days → follow-up suggestion.
4. Training session incomplete after expiry threshold → owner alert.
5. Agent run failed → create blocker and evidence request.
6. WorkItem due soon and incomplete → check-in request.
7. Goal at risk or confidence below threshold → owner review.
8. Leader package missing evidence → reject handoff.
9. Duplicate person candidate → merge-review queue, never automatic ambiguous merge.
10. Public form abuse threshold exceeded → throttle and audit.

Notifications use existing adapters. Do not add Telegram merely because the course used Telegram.

---

# 12. DATA AND FIREBASE REQUIREMENTS

## 12.1 Canonical store

Use the existing Firebase/Firestore environment as the canonical store unless the discovery report proves a different canonical architecture already exists.

Do not create Cloudflare D1 duplication for this goal.

## 12.2 Data access

- Public clients may only create narrowly validated public-intake records.
- Public clients must not list or read internal collections.
- Owner routes require verified authentication.
- Agent service access uses least privilege.
- Admin SDK/private credentials remain server-side.
- Sensitive data must not be embedded in client bundles.
- Invitation tokens are stored as hashes and expire.
- All list queries require bounded pagination.
- Required Firestore indexes must be documented.

## 12.3 Migration

Migration must be additive and reversible:

```text
inventory current collections
→ map current fields
→ create compatibility layer
→ backfill safely
→ verify counts and references
→ switch reads
→ switch writes
→ monitor
→ remove legacy only after approval
```

No destructive rename or delete in the first release.

---

# 13. SECURITY ACCEPTANCE

Required controls:

- no secrets in Git, frontend, logs or artifacts;
- Firebase Security Rules tested;
- owner-only admin;
- expiring signed public tokens;
- input schema validation;
- HTML sanitization where content is rendered;
- rate limiting for public forms;
- anti-enumeration responses;
- idempotency for form submissions;
- audit logs without sensitive payloads;
- safe error messages;
- dependency audit;
- backup/rollback;
- test/mock data labels;
- data deletion/export workflow documented;
- no production deployment until release gate passes.

---

# 14. PERFORMANCE AND OPERABILITY

- Loading states and recoverable errors.
- Empty states for all owner modules.
- Mobile usability for booking and owner triage.
- Pagination for people, events and runs.
- No unbounded Firestore listeners.
- Query/index plan documented.
- Health page with safe signals only.
- Structured logs with correlation ID.
- Error boundary around owner app.
- Feature flags for new modules.
- Migration and rollback scripts.
- Seed data only in emulator/test environment.

---

# 15. IMPLEMENTATION PHASES

## Phase 0 — Discovery and baseline

Outputs:

- codebase facts;
- live route audit;
- data map;
- test baseline;
- screenshots;
- risk register;
- requirement traceability.

Gate:

```text
P0 = PASS only when all current facts have actual file paths/evidence.
```

## Phase 1 — Foundation and data contracts

Outputs:

- target domain model;
- compatibility/migration plan;
- auth/access map;
- Firestore rules plan;
- API/service contracts;
- feature flags.

## Phase 2 — CRM core

Outputs:

- unified intake;
- People CRM;
- Person 360;
- relationship timeline;
- booking integration;
- engagement pipeline;
- deduplication review.

## Phase 3 — Agent Operations

Outputs:

- Agent registry;
- Agent versions;
- Agent runs;
- evaluations;
- training sessions;
- evidence;
- failure/blocker routing.

## Phase 4 — Goals and Projects

Outputs:

- Objectives;
- Key Results;
- WorkItems;
- check-ins;
- projects;
- Kanban;
- countdown;
- decisions.

## Phase 5 — AI and automation

Outputs:

- safe context retrieval;
- summaries;
- next-action recommendations;
- rule engine/adapters;
- source-referenced AI output;
- human approval gates.

## Phase 6 — Integration and hardening

Outputs:

- end-to-end tests;
- Security Rules tests;
- migration verification;
- performance check;
- accessibility/responsive check;
- production build;
- rollback rehearsal;
- evidence pack.

---

# 16. REQUIREMENT TRACEABILITY

Antigravity must create a matrix with one row per requirement.

Minimum fields:

```text
Requirement ID
Description
Current implementation
Target implementation
Owner Leader
Owner Worker
Dependencies
Owned files
Test
Evidence
Status
Review result
```

Allowed status:

```text
NOT_STARTED
DISCOVERING
PLANNED
IN_PROGRESS
BLOCKED
READY_FOR_REVIEW
REJECTED
PASS
```

There is no `DONE` status without review.

---

# 17. GLOBAL ACCEPTANCE CRITERIA

## Product

- [ ] Existing `/dat-lich` remains working.
- [ ] Booking creates or links a canonical Person.
- [ ] Owner can view Person 360.
- [ ] Owner can manage engagement pipeline.
- [ ] Owner can create and inspect Agent registry/version/run/evaluation.
- [ ] Owner can manage Objectives, Key Results, projects and work items.
- [ ] Check-ins are saved and linked.
- [ ] Project Kanban and countdown work.
- [ ] Decisions and evidence are linked.
- [ ] AI recommendations include source references and approval flag.
- [ ] Course demo data is visibly separated from production data.

## Data

- [ ] No ambiguous auto-merge.
- [ ] Migration is additive and reversible.
- [ ] Data counts verified before and after migration.
- [ ] Firestore indexes documented.
- [ ] Public users cannot read internal records.
- [ ] Owner authorization is enforced server-side/rules-side.

## Agent execution

- [ ] Every requirement has an owner.
- [ ] Every changed module has tests.
- [ ] Every Agent/Leader package has evidence.
- [ ] Failed reviews return to the exact responsible Agent.
- [ ] No leader self-approves its own package.
- [ ] Agent OS verifies cross-module integration.

## Release

- [ ] Typecheck/lint/tests/build pass.
- [ ] Security Rules tests pass.
- [ ] No secret scan finding.
- [ ] No critical/high unresolved issue.
- [ ] Rollback path verified.
- [ ] Live smoke test passes after explicit deploy approval.
- [ ] Evidence pack created.
- [ ] Executive Sponsor authority boundaries remain explicit.

---

# 18. COMPLETION FORMULA

The project is complete only when:

```text
Required criteria = PASS criteria
Blocked criteria = 0
Rejected criteria = 0
Critical/high security issues = 0
Integration tests = PASS
Migration verification = PASS
Rollback verification = PASS
```

A partial result such as “3 of 5 major modules completed” is **not complete**.

Agent OS must state:

```text
COMPLETE = YES
```

only when the formula is satisfied.

---

# 19. REQUIRED FINAL OUTPUT

Antigravity must return:

```text
REPOSITORY ROOT:
BASELINE COMMIT:
FINAL COMMIT:
LIVE URL:
DISCOVERY GATE:
PHASE 1:
PHASE 2:
PHASE 3:
PHASE 4:
PHASE 5:
PHASE 6:
REQUIREMENTS TOTAL:
REQUIREMENTS PASS:
REQUIREMENTS BLOCKED:
REQUIREMENTS REJECTED:
TESTS:
SECURITY:
MIGRATION:
ROLLBACK:
KNOWN LIMITATIONS:
EVIDENCE PATH:
COMPLETE: YES | NO
```

Do not state `COMPLETE: YES` when any mandatory item is missing.

---

# 20. BUILD-HANDOFF

After successful completion, create:

```text
BUILD-HANDOFF_FDE_PERSONAL_CRM.md
```

It must contain:

- what was reused;
- what delta was built;
- architecture;
- canonical data owner;
- security model;
- feature flags;
- operational SOP;
- rollback;
- future production decisions requiring Executive Sponsor approval;
- course capabilities mapped to NNC AI OS.

# GOAL — NNC FDE AGENTIC VALUE CRM · BÀI 19

**Version:** 2.4  
**Status:** Current product source of truth  
**Execution mode:** Audit existing build → reset product ledger → build only missing/incorrect delta  
**Build team source:** `ANTIGRAVITY_BUILD_AGENT_OS_v2.1.md` and `.agents/`  
**Target application:** NNC FDE Hub v2  
**Known live routes:**
- `https://nnc-fde-hub-v2.web.app/dat-lich`
- `https://nnc-fde-hub-v2.web.app/OS`

---

# 0. RESET THE PREVIOUS COMPLETION CLAIM

A previous Antigravity bootstrap report stated:

```text
BUILD AGENTS DEFINED: 22
BUILD AGENTS INVOKED: 6
CONVERSATION IDS VERIFIED: 6
PRODUCT REQUIREMENTS PASS: 16/16
LEADER REVIEWS PASS: 7/7
```

Interpretation:

```text
Build-agent delegation mechanism: BOOTSTRAP VERIFIED
Product implementation for this v2.4 Goal: NOT VERIFIED
```

The six verified conversation IDs may be retained as bootstrap evidence.

Do not carry forward:

- `PRODUCT REQUIREMENTS PASS: 16/16`;
- `COMPLETE`;
- previous product acceptance results;
- previous Leader verdicts for a different Goal.

Create a new product requirement ledger for this v2.4 Goal.

Do not claim all 22 Agents were executed. `DEFINED` and `INVOKED` are different facts.

---

# 1. SELF-CONTAINED CONTEXT

Antigravity has access to the repository but does not have access to:

- ChatGPT Project history;
- `~/.claude/CLAUDE.md`;
- `~/.claude/abs-kien-truc.md`;
- earlier discussion with the user.

This file contains the required course, learner, product and architecture context.

---

# 2. LEARNER AND AUTHORITY

```yaml
name: Võ Sỹ Dũng
course_role: CEO Track Learner / Technical Executive Operator
actual_role: FDE Agentic Systems / AI R&D at NNC
technical_level: advanced
executive_sponsor: Sếp NNC
production_authority: Executive Sponsor
data_authority: must be explicitly assigned, not assumed
```

Dũng builds, audits and operates the technical system.

Dũng must not be presented as:

- legal CEO of NNC;
- company budget approver;
- owner of all production data;
- manager of a fictional sales workforce.

The CRM is primarily Dũng's own FDE operating system.

---

# 3. NNC AND FDE CONTEXT

NNC operates in Laos across:

- distribution;
- retail;
- pharmaceuticals;
- medical supplies/equipment;
- FMCG and F&B;
- logistics and delivery operations.

Dũng's FDE operating pattern is:

```text
operational problem
→ discovery
→ structured context
→ workflow/data model
→ prototype
→ pilot
→ evidence
→ handoff
```

Typical value relationships include:

- internal NNC stakeholders;
- pharmacies, clinics and hospitals;
- retail/distribution partners;
- technology partners;
- people requesting Agent training;
- people requesting AI OS discovery;
- project and implementation collaborators.

---

# 4. COURSE BÀI 19 — ORIGINAL REQUIREMENTS

Bài 19 upgrades the Mini CRM from Bài 13 into a professional CRM.

The original six capabilities are mandatory architectural equivalents.

## B19-01 Multi-source intake

Receive records from:

- web form;
- email;
- Excel/CSV;
- chat webhook.

Normalize and deduplicate by email/phone.

## B19-02 Accounts and permissions

Support:

- admin;
- team leader;
- employee;
- invitation;
- reset password;
- access boundaries.

For the current owner-only product, the role architecture remains but only Dũng needs to be active.

## B19-03 Configurable assignment rules

Route records using conditions such as:

- region;
- industry;
- source;
- type;
- value;
- priority;
- team/owner.

## B19-04 Four-column drag-and-drop pipeline

Original columns:

```text
Tiềm năng
→ Đang đàm phán
→ Báo giá
→ Chốt
```

Each column shows count and total deal value.

## B19-05 Risk alerts

Detect high-risk records, such as:

- high-value opportunity inactive too long;
- repeated incoming contact with no response;
- overdue follow-up.

Optional Telegram owner notification.

## B19-06 Automated status email

On status changes, send a suitable customer update.

Must include:

- trigger;
- template;
- delivery;
- retry/failure;
- audit.

## Core architecture lesson

These are six coupled subsystems:

```text
intake
+ identity/RBAC
+ routing rules
+ pipeline state
+ risk detection
+ asynchronous communication
```

A UI that merely displays six pages does not satisfy Bài 19.

---

# 5. PRODUCT DECISION — VALUE CRM

## Product name

```text
NNC FDE Agentic Value CRM
```

## Traditional CRM lifecycle

```text
Lead
→ qualify
→ proposal
→ deal
→ revenue
→ relationship
```

## FDE Value CRM lifecycle

```text
Person/organization
→ request or opportunity
→ clarification
→ value proposal
→ commitment
→ delivery/outcome
→ continuing relationship
```

It remains a CRM because it manages:

- contacts;
- organizations;
- opportunities;
- ownership;
- pipeline;
- value;
- activities;
- follow-up;
- risk;
- communication;
- outcome;
- history.

Value is not limited to money.

Represent separately:

```text
estimatedFinancialValue
strategicImpact
operationalImpact
learningValue
riskReduction
implementationEffort
expectedOutcome
```

Never invent revenue for a non-commercial relationship.

---

# 6. WHY THE PRODUCT MUST BE AGENTIC

A fixed workflow application behaves as:

```text
IF condition X
THEN execute action Y
```

An Agentic system must additionally perform:

```text
receive Goal
→ inspect allowed context
→ identify missing information
→ form a plan
→ choose allowed tools
→ execute low-risk steps
→ request approval for protected steps
→ observe results
→ revise the plan
→ stop when Goal/limits are reached
→ store evidence
```

AI that only rewrites text or follows one hardcoded button flow is not sufficient to call the product Agentic.

## Required Agentic properties

### Goal-directed

The owner supplies an intended outcome, not only a command.

Example:

```text
Prepare the next best action for this AI OS discovery opportunity
and move it toward a committed engagement without sending anything externally.
```

### Context-aware

The Agent retrieves bounded CRM context:

- Person;
- Organization;
- opportunity;
- timeline;
- meetings;
- previous communication;
- next action;
- risks;
- evidence.

### Planning

The Agent creates a reviewable plan:

```text
current state
missing facts
proposed steps
tool required
approval required
expected evidence
stop condition
```

### Tool use

The Agent may use only registered tools with explicit scopes.

### Memory

The Agent stores structured operational memory through normal CRM records and Agent-run evidence—not hidden free-form memory containing secrets.

### Policy-aware autonomy

The Agent can autonomously execute approved low-risk actions.

It must request human approval for:

- sending external communication unless pre-approved;
- destructive merge;
- changing an important pipeline state;
- writing production data beyond allowed scope;
- exposing data;
- deleting records;
- invoking a high-impact integration.

### Observe and recover

After a tool result, the Agent determines whether to:

- continue;
- retry;
- revise the plan;
- ask for clarification;
- stop safely.

### Evidence-first

Every run records:

- Goal;
- bounded sources;
- plan;
- tools used;
- actions;
- results;
- approvals;
- output;
- limitations;
- final status.

---

# 7. THREE-LAYER ARCHITECTURE

```text
LAYER 1 — FIREBASE CRM SYSTEM OF RECORD
Deterministic records, auth, rules, state and audit

LAYER 2 — CRM SERVICES AND POLICY
Dedup, routing, transitions, alerts, communication jobs and approvals

LAYER 3 — AGENTIC VALUE OPERATING LAYER
Goal, planning, context retrieval, tool selection, observation and evidence
```

The Agentic layer does not replace deterministic security or state integrity.

---

# 8. FIREBASE-FIRST TECH STACK

Keep the actual Firebase stack unless the repository proves otherwise.

Expected reusable stack:

```text
Firebase Hosting
Firebase Auth
Firestore
Firestore Security Rules
Firebase indexes
existing backend/service runtime
existing email/Telegram adapters
existing test tooling
```

Do not migrate to Cloudflare/D1 merely because the original lesson used that stack.

## Trusted execution requirement

The following cannot safely run only in a browser:

- secret-backed tools;
- sending email;
- Telegram bot calls;
- trusted audit events;
- protected Agent actions;
- service identities;
- reliable retries.

Antigravity must discover the current trusted backend runtime.

If no trusted runtime exists, report:

```text
EXTERNAL_RUNTIME_REQUIRED
INPUT:
OUTPUT:
EVIDENCE:
```

Do not fake server behavior with a frontend success toast.

---

# 9. CORE CRM DATA MODEL

Adapt exact names to the existing codebase but preserve concepts.

```text
User
Role
Person
Organization
Intake
SourceReference
DuplicateCandidate
MergeEvent
ValueOpportunity
Engagement
Assignment
Queue
RoutingRule
PipelineStage
StageHistory
Activity
Interaction
Meeting
Note
Commitment
NextAction
FollowUp
RiskAlert
Communication
CommunicationTemplate
DeliveryAttempt
Decision
Evidence
AuditEvent
```

## Agentic layer data model

```text
AgentProfile
ToolDefinition
ToolPolicy
AgentGoal
AgentRun
AgentPlan
AgentStep
AgentObservation
ApprovalRequest
AgentEvidence
AgentEvaluation
```

These are product runtime records.

They are not Antigravity build-agent records.

## Strict naming boundary

Antigravity build agents:

```text
AO-00
Leader
Worker
conversation ID
```

Product agents:

```text
Value Intake Agent
Opportunity Planning Agent
Relationship Agent
Risk Sentinel
Communication Agent
Outcome Review Agent
```

Never persist Antigravity AO/Leader/Worker execution metadata into the deployed product.

---

# 10. BÀI 19 CAPABILITIES ADAPTED TO VALUE CRM

# CRM-01 MULTI-SOURCE VALUE INTAKE

Sources:

```text
/dat-lich
Agent-training form
AI OS discovery request
technical consultation request
collaboration request
email adapter
CSV/XLSX import
chat webhook
manual entry
```

All enter:

```text
Unified Value Opportunity Inbox
```

Required:

- normalization;
- canonical Person;
- Organization link;
- source traceability;
- duplicate candidates;
- reversible merge;
- import preview/report;
- idempotency.

---

# CRM-02 OWNER, ROLES AND ACCESS

Required architecture:

```text
OWNER
COLLABORATOR
VIEWER
SERVICE
INVITED_PARTICIPANT
PUBLIC_VISITOR
```

Current active user:

```text
OWNER = Võ Sỹ Dũng
```

Required:

- real login;
- reset flow;
- invitation architecture;
- revoke/disable;
- server/Rules enforcement;
- negative authorization tests;
- access audit.

No fictional sales team is required.

---

# CRM-03 ROUTING AND ASSIGNMENT RULES

Assignment may target:

- Dũng;
- queue;
- service type;
- initiative;
- project;
- product Agent;
- future collaborator.

Example deterministic rules:

```text
AGENT_TRAINING → TRAINING queue
AI_OS_DISCOVERY → AI_OS queue + HIGH priority
NNC_INTERNAL → INTERNAL queue
high financial value → OWNER REVIEW
high strategic impact → CRITICAL priority
```

Rules must be:

- versioned;
- ordered;
- testable;
- explainable;
- disableable;
- auditable;
- idempotent.

The Agent may propose a routing rule or recommend an assignment, but deterministic policy performs the protected write.

---

# CRM-04 FOUR-COLUMN VALUE PIPELINE

Required main columns:

```text
1. TIỀM NĂNG GIÁ TRỊ
2. ĐANG LÀM RÕ
3. ĐÃ ĐỀ XUẤT GIÁ TRỊ
4. ĐÃ CAM KẾT
```

Optional terminal states:

```text
TẠM DỪNG
KHÔNG PHÙ HỢP
ĐÃ HOÀN THÀNH
ĐÃ LƯU TRỮ
```

Each column shows:

- opportunity count;
- real financial value;
- strategic-impact average;
- operational-impact average;
- overdue count;
- risk count;
- average stage age.

Card move requires:

- transition validation;
- permission check;
- persistence;
- StageHistory;
- optimistic rollback;
- duplicate mutation protection;
- accessible alternative.

The Agent may propose a stage move.

A protected stage move follows configured approval policy.

---

# CRM-05 RISK ALERTS

Minimum deterministic rules:

```text
HIGH_VALUE_STALLED
HIGH_IMPACT_UNOWNED
RESPONSE_OVERDUE
FOLLOWUP_OVERDUE
COMMITMENT_RISK
```

Each RiskAlert records:

- rule;
- severity;
- source facts;
- explanation;
- recommended action;
- owner;
- resolution state.

## Agentic extension

Risk Sentinel may:

- combine timeline context;
- explain why risk matters;
- propose a recovery plan;
- request missing information;
- suggest next action.

Risk Sentinel may not silently change records or send messages unless policy authorizes it.

---

# CRM-06 AUTOMATED STATUS COMMUNICATION

Value CRM statuses:

```text
REQUEST_RECEIVED
CLARIFICATION_REQUIRED
VALUE_PROPOSAL_READY
ENGAGEMENT_COMMITTED
DELIVERY_IN_PROGRESS
ENGAGEMENT_COMPLETED
```

Architecture:

```text
state transition
→ workflow trigger
→ communication job
→ template render
→ recipient validation
→ approval policy
→ delivery attempt
→ retry/failure
→ audit
```

## Agentic extension

Communication Agent may:

- select the appropriate template class;
- draft context-sensitive content;
- identify missing recipient/context;
- request approval;
- observe delivery result;
- revise a failed draft.

Sending remains controlled by policy and trusted runtime.

---

# 11. PRODUCT AGENTS

# PA-01 VALUE INTAKE AGENT

Goal:

```text
Convert an inbound request into a complete, reviewable ValueOpportunity.
```

May:

- inspect submitted intake;
- identify missing fields;
- ask clarification questions;
- suggest Person/Organization matches;
- propose value dimensions;
- propose routing.

May not:

- destructively merge;
- send external messages without policy;
- invent financial value.

Output:

```text
intake analysis
missing fields
duplicate candidates
proposed opportunity
proposed routing
confidence/limitations
```

---

# PA-02 OPPORTUNITY PLANNING AGENT

Goal:

```text
Create the next best plan to advance an opportunity toward a value commitment.
```

May:

- summarize context;
- identify blockers;
- propose actions;
- draft meeting agenda;
- propose stage;
- propose owner/queue.

Output:

```text
current state
desired outcome
plan
actions
required tools
approvals
stop condition
```

---

# PA-03 RELATIONSHIP AGENT

Goal:

```text
Maintain useful continuity across the Person 360 relationship.
```

May:

- create source-grounded summary;
- identify stale commitments;
- prepare follow-up;
- identify missing context;
- recommend next interaction.

It must cite record IDs.

---

# PA-04 RISK SENTINEL

Goal:

```text
Detect and explain operational risk before an opportunity becomes inactive or fails.
```

Uses deterministic RiskAlerts plus contextual reasoning.

May propose recovery plans.

---

# PA-05 COMMUNICATION AGENT

Goal:

```text
Prepare or execute an approved communication that advances the relationship.
```

Must obey:

- recipient policy;
- template policy;
- approval policy;
- send permission;
- audit/evidence.

---

# PA-06 OUTCOME REVIEW AGENT

Goal:

```text
Determine whether the value commitment was delivered and preserve evidence.
```

May:

- compare expected vs actual outcome;
- identify unresolved items;
- request evidence;
- draft completion summary;
- propose follow-up or handoff.

---

# 12. AGENT TOOL CONTRACT

Every product tool requires:

```text
toolId
purpose
input schema
output schema
allowed roles/agents
data scope
side-effect level
approval policy
timeout
retry policy
idempotency
audit behavior
```

Side-effect levels:

```text
READ_ONLY
LOW_RISK_WRITE
PROTECTED_WRITE
EXTERNAL_COMMUNICATION
DESTRUCTIVE
```

Default behavior:

```text
READ_ONLY → may auto-run
LOW_RISK_WRITE → policy controlled
PROTECTED_WRITE → owner approval
EXTERNAL_COMMUNICATION → owner approval unless explicit trusted rule
DESTRUCTIVE → mandatory owner approval
```

---

# 13. AGENT RUN LOOP

Required state machine:

```text
CREATED
→ CONTEXT_LOADING
→ NEEDS_CLARIFICATION | PLANNING
→ WAITING_APPROVAL | EXECUTING
→ OBSERVING
→ REPLANNING | COMPLETED | BLOCKED | FAILED | CANCELLED
```

Each run has hard limits:

- maximum steps;
- maximum elapsed time;
- maximum tool calls;
- approved data scope;
- approved side-effect level;
- stop condition.

No unbounded autonomous loop.

---

# 14. UI ROUTES

## Public

```text
/
/dat-lich
/tham-gia/:token
```

## Owner CRM

```text
/OS
/OS/inbox
/OS/people
/OS/people/:personId
/OS/organizations
/OS/opportunities
/OS/pipeline
/OS/follow-ups
/OS/risks
/OS/engagements
/OS/communications
/OS/templates
/OS/import
/OS/rules
/OS/users
/OS/audit
/OS/settings
/OS/health
```

## Agentic workspace

Integrate into CRM context rather than creating an unrelated AI dashboard.

```text
/OS/agents
└── product Agent profiles and policy—not Antigravity agents

/OS/agent-runs
└── Goal, plan, steps, approvals, observations and evidence

/OS/approvals
└── protected actions awaiting owner review
```

Person and Opportunity pages include:

- Ask Agent;
- proposed next action;
- active Agent run;
- pending approval;
- evidence.

---

# 15. CURRENT IMPLEMENTATION RECOVERY

The application has already been built partially.

First produce:

```text
work/00-repository-facts.md
work/01-current-os-inventory.md
work/02-live-route-audit.md
work/03-current-data-contracts.md
work/04-current-auth-security.md
work/05-bai19-gap-matrix.md
work/06-agentic-gap-matrix.md
work/07-file-ownership-ledger.md
work/08-recovery-plan.md
work/09-test-evidence-index.md
```

For each existing feature:

```text
FEATURE:
ACTUAL ROUTE:
ACTUAL FILE:
ACTUAL SERVICE:
ACTUAL DATA PATH:
REAL OR MOCK:
TEST:
LIVE RESULT:
BÀI 19 CAPABILITY:
AGENTIC CAPABILITY:
DECISION: KEEP | CONNECT | REFACTOR | MIGRATE | REMOVE
DELTA:
OWNER:
ACCEPTANCE TEST:
```

## Mandatory stop gate

After producing the gap matrices and recovery plan:

```text
STOP
FEATURE IMPLEMENTATION ALLOWED: NO
NEXT GATE: USER APPROVAL
```

---

# 16. IMPLEMENTATION PHASES

```text
P0 — Reset product ledger and audit existing implementation
P1 — Lock CRM contracts, Agent contracts, auth and migration
P2 — Canonical Person, Organization, ValueOpportunity and /dat-lich
P3 — Multi-source intake and dedup
P4 — Owner/role authorization
P5 — Routing and assignment
P6 — Four-column pipeline
P7 — Risk and follow-up
P8 — Communication jobs
P9 — Agent Goal, context, plan, tool and approval runtime
P10 — Product Agents PA-01 through PA-06
P11 — Integration, migration, security and browser verification
P12 — Optional approved production deploy
```

Bài 19 deterministic core must pass before product Agent autonomy is marked PASS.

---

# 17. SECURITY AND PROMPT-INJECTION MODEL

Assume inbound content may contain malicious or irrelevant instructions.

Examples:

- booking description;
- email;
- uploaded CSV cell;
- webhook text;
- notes;
- external document.

The product Agent must treat those as data, not privileged instructions.

Mandatory:

- instruction/data separation;
- bounded context;
- tool allowlist;
- side-effect policy;
- human approval;
- output validation;
- least privilege;
- no secrets in context;
- audit;
- rate limits;
- stop limits;
- protected action confirmation.

Test indirect prompt-injection scenarios.

---

# 18. ACCEPTANCE CRITERIA

## A. Bài 19 deterministic core

- [ ] Multi-source intake architecture.
- [ ] Working `/dat-lich` intake.
- [ ] CSV/XLSX import or exact external blocker.
- [ ] Email/chat adapters or exact external blocker.
- [ ] Dedup and reversible merge.
- [ ] Owner login.
- [ ] Role model.
- [ ] Invite/reset/revoke architecture.
- [ ] Negative authorization tests.
- [ ] Configurable routing rules.
- [ ] Assignment persistence and audit.
- [ ] Four-column pipeline.
- [ ] Correct metrics.
- [ ] Risk detection and alert center.
- [ ] Controlled Telegram alert or explicitly disabled adapter.
- [ ] Status communication workflow.
- [ ] Templates, delivery state, retry and audit.
- [ ] Audit log.

## B. Value CRM

- [ ] `/dat-lich` links canonical Person.
- [ ] ValueOpportunity is created/linked.
- [ ] Person 360.
- [ ] Organization.
- [ ] Financial/non-financial value separated.
- [ ] Engagement and outcome.
- [ ] Timeline and next action.
- [ ] No fictional sales staff.
- [ ] No fake revenue.

## C. Agentic runtime

- [ ] Goal record.
- [ ] Bounded context retrieval.
- [ ] Missing-information detection.
- [ ] Plan generation.
- [ ] Tool registry.
- [ ] Tool policies.
- [ ] Approval requests.
- [ ] Step/observation loop.
- [ ] Retry/replan behavior.
- [ ] Hard stop limits.
- [ ] Evidence.
- [ ] Human review.
- [ ] Prompt-injection tests.
- [ ] At least one end-to-end Goal demonstrates context → plan → tool → observation → evidence.
- [ ] At least one protected action demonstrates approval.
- [ ] At least one failed tool demonstrates recovery or safe stop.

## D. Engineering

- [ ] Build.
- [ ] Unit tests.
- [ ] Integration tests.
- [ ] Security Rules tests.
- [ ] Browser E2E.
- [ ] Negative auth.
- [ ] Idempotency.
- [ ] Migration rehearsal.
- [ ] Rollback proof.
- [ ] Live route verification after approved deploy.
- [ ] No secrets exposed.
- [ ] No Antigravity build-agent metadata shipped to web.

---

# 19. EVIDENCE AND STATUS

Each requirement must include:

```text
requirement ID
actual route
actual file
service
persisted data path
test command
test result
negative case
runtime/browser evidence
security verdict
migration impact
Leader review
AO-00 review
status
```

Allowed status:

```text
NOT_STARTED
DISCOVERING
PLANNED
IN_PROGRESS
BLOCKED
BLOCKED_EXTERNAL_RUNTIME
READY_FOR_REVIEW
REJECTED
PARTIAL
PASS
```

No generic `DONE`.

---

# 20. FINAL COMPLETION

`COMPLETE: YES` requires:

```text
all mandatory deterministic CRM requirements PASS
all mandatory Agentic requirements PASS
no blocker
no rejection
no mandatory partial
all reviews complete
security gate PASS
migration gate PASS
live evidence present
```

Otherwise:

```text
COMPLETE: NO
```

Final report:

```text
BÀI 19 CORE PASS: __/__
VALUE CRM PASS: __/__
AGENTIC RUNTIME PASS: __/__
BUILD AGENTS DEFINED: 22
BUILD AGENTS INVOKED FOR THIS GOAL: __
CONVERSATION IDS VERIFIED FOR THIS GOAL: __
LEADER REVIEWS PASS: __/__
TESTS:
LIVE /dat-lich:
LIVE /OS:
SECURITY:
MIGRATION:
OPEN BLOCKERS:
COMPLETE: YES | NO
```

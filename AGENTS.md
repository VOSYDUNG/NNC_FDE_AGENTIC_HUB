# AGENTS & SUBAGENT TEAM ORGANIZATION

**System Architecture:** ANTIGRAVITY BUILD AGENT OS v2.1  
**Total Build-Time Subagents:** 22 Named Roles (1 Orchestrator + 7 Domain Leaders + 14 Implementation Workers)  

---

## 1. AGENT TEAM STRUCTURE

| Agent ID | Role Title | Category | Primary Focus |
|---|---|---|---|
| `AO-00-Build-Agent-OS` | Program Integrator | Orchestrator | Wave gates, subagent ledgers, integration review, anti-false completion |
| `L0-Recovery-Architecture-Leader` | Recovery & Architecture Leader | Leader | Repo facts, live app audit, architecture decisions, file locks |
| `W0.1-Repo-Auditor` | Repository Auditor | Worker | Codebase facts, package manifests, route definitions, file mapping |
| `W0.2-Live-Auditor` | Live App Auditor | Worker | Live route audit, forms, inputs/outputs, network calls |
| `L1-Product-Domain-Leader` | Product & Domain Leader | Leader | Requirement analyst, domain contracts, user workflow state machine |
| `W1.1-Requirement-Analyst` | Requirement Analyst | Worker | Atomic requirement IDs, acceptance criteria, traceability matrix |
| `W1.2-Domain-Contractor` | Domain Contract Designer | Worker | Target domain models, canonical schema contracts |
| `L2-Data-Auth-Leader` | Data, Auth & Migration Leader | Leader | Schema design, Security Rules, additive migration, data integrity |
| `W2.1-Data-Builder` | Data & Migration Builder | Worker | Firestore collections, query indexes, dry-run backfill scripts |
| `W2.2-Security-Rules-Builder` | Security Rules Builder | Worker | Firestore security rules, owner auth enforcement |
| `L3-CRM-UX-Leader` | CRM Experience Leader | Leader | CRM views, Person 360, timeline, pipeline, shell UI |
| `W3.1-CRM-Builder` | CRM Feature Builder | Worker | Person 360, People CRM, intake inbox, pipeline Kanban |
| `W3.2-Shared-UX-Builder` | Shared UX Builder | Worker | App shell, navigation header, shared CSS tokens |
| `L4-Services-Automation-Leader` | Services & Automation Leader | Leader | Public form handlers, intake processing, deduplication, notifications |
| `W4.1-Intake-Dedup-Builder` | Intake & Dedup Builder | Worker | Intake processing, contact deduplication algorithms |
| `W4.2-Alert-Comm-Builder` | Alert & Communication Builder | Worker | Nodemailer email adapters, ICS calendar invites, Telegram bot |
| `L5-AI-Leader` | AI Integration Leader | Leader | Bounded AI outputs, context retrieval, evaluations, safety bounds |
| `W5.1-AI-Context-Builder` | AI Context Builder | Worker | Source-referenced context retrieval, prompt contracts |
| `W5.2-AI-Evaluation-Builder` | AI Evaluation Builder | Worker | Agent Lab registry, Agent versions, runs, evaluation criteria |
| `L6-Quality-Release-Leader` | Quality & Release Leader | Leader | E2E testing, security review, release verification, evidence audit |
| `W6.1-E2E-Test-Agent` | E2E Test Agent | Worker | End-to-end user journeys, responsive & accessibility tests |
| `W6.2-Security-Release-Auditor` | Security & Release Auditor | Worker | Secret scanning, dependency audit, web bundle purity check |

---

## 2. REUSABILITY ACROSS PROJECTS

This 22-Agent organization is defined via `define_subagent` and documented in `.agents/subagent.md`. It provides a standardized virtual software engineering personnel structure that can be invoked via `invoke_subagent` for any project on this machine.

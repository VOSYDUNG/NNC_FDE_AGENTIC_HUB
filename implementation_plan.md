# IMPLEMENTATION PLAN: Production-Grade NNC FDE Value CRM

**Goal:** Transform the NNC FDE Value CRM from a prototype/demo layout into a fully interactive, production-ready enterprise CRM with real state persistence, real CRUD modals/drawers, real data synchronization, and zero internal build/spec documentation leaking into the user interface.

---

## User Review Required

> [!IMPORTANT]
> **Key Production Transformations:**
> 1. **Zero Specification Leakage:** All internal build agent tags (`AO-00`, `B19-01`), course references, and raw deployment documentation will be removed from all UI screens.
> 2. **Real State Persistence Engine:** Implement `localStorage` + Firestore state synchronization in `osStore.ts` so all user edits (creating contacts, adding opportunities, dragging pipeline cards, resolving risks) persist seamlessly across reloads.
> 3. **Full Interactive CRUD:** Add real modal dialogs for creating/editing Persons, Value Opportunities, Intakes, Routing Rules, and Processing Approvals.
> 4. **Unified Multi-Source Intake & CSV Import:** Interactive CSV parser to bulk-import contacts/leads directly into the CRM.

---

## Proposed Changes

### `app/src/services/osStore.ts`
- Implement local persistence layer with reactive subscribers (`saveState`, `loadState`).
- Add full CRUD functions: `createPerson`, `updatePerson`, `deletePerson`, `createOpportunity`, `updateOpportunity`, `moveOpportunityStage`, `convertIntakeToOpportunity`, `importCsvContacts`, `createRoutingRule`, `resolveRiskAlert`, `dispatchCommunication`.

### `app/src/services/agenticRuntime.ts`
- Add interactive agent run triggers for PA-01 through PA-06.
- Implement real step execution that creates pending approval requests and generates evidence upon owner approval.

### `app/src/pages/os/OsDashboardPage.tsx`
- Refactor the entire UI into a production-grade Executive CRM System.
- Add interactive Modal forms for:
  - **Create / Edit Person Modal**
  - **Create / Edit Opportunity Modal**
  - **Convert Intake Modal**
  - **CSV Import Modal**
  - **Opportunity Detail Drawer / Modal**
- Implement real HTML5 Drag-and-Drop and Filter / Search controls for the 4-Column Pipeline.
- Clean up headers and navigation: remove all technical spec / course lesson labels.

### `app/src/lib/crm.test.ts`
- Add unit tests for CRUD operations, persistence logic, CSV parsing, and pipeline stage transitions.

---

## Verification Plan

### Automated Tests
- Run `npm run check` (TypeScript typecheck, Vitest 6/6 tests, Node native tests, Vite production build).

### Manual Verification
- Test creating a new Person and verifying it appears in Person 360.
- Test creating a new Value Opportunity and dragging it to "4. ĐÃ CAM KẾT".
- Test converting an Intake request into a Value Opportunity.
- Verify zero internal spec text or build-agent metadata appears in the web client.
- Deploy to Firebase Hosting and test on live URL.

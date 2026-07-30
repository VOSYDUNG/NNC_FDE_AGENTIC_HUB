# 03 — CURRENT DATA CONTRACTS & SCHEMAS

**Audit Timestamp:** 2026-07-30T14:38:13+07:00  
**Auditor:** W1.2 Domain Contract Designer  

---

## 1. EXISTING FIRESTORE DATA COLLECTIONS

### 1.1 `bookings` Collection
- `requesterName`: string
- `requesterEmail`: string
- `projectName`: string
- `meetingType`: string
- `objective`: string
- `expectedOutput`: string
- `proposedTime1`: string
- `proposedTime2`: string
- `durationMinutes`: number
- `status`: `'pending' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled'`
- `emailStatus`: `'pending' | 'sent' | 'failed'`
- `telegramStatus`: `'pending' | 'sent' | 'not_configured' | 'failed'`
- `createdAt`: `FieldValue.serverTimestamp()`
- `schemaVersion`: `2`

### 1.2 `salesLeads` Collection
- `fullName`: string
- `email`: string
- `phone`: string
- `campaignSlug`: string
- `productName`: string
- `source`: string
- `status`: `'new' | 'contacted' | 'qualified' | 'closed'`
- `emailStatus`: `'pending' | 'sent' | 'failed'`
- `createdAt`: `FieldValue.serverTimestamp()`
- `schemaVersion`: `1`

---

## 2. GOAL v2.4 CANONICAL VALUE CRM SCHEMAS

To be implemented in Layer 1 & 2 without mutating legacy documents:

- `persons`: `id`, `displayName`, `normalizedName`, `primaryEmail`, `normalizedEmail`, `primaryPhone`, `normalizedPhone`, `organizationId`, `roles`, `relationshipTypes`, `sourceRefs`, `status`, `tags`, `ownerId`, `consent`, `createdAt`, `updatedAt`
- `organizations`: `id`, `name`, `normalizedName`, `domain`, `industry`, `relationshipType`, `status`, `createdAt`, `updatedAt`
- `valueOpportunities`: `id`, `personId`, `organizationId`, `title`, `source`, `category`, `estimatedFinancialValue`, `strategicImpact`, `operationalImpact`, `learningValue`, `riskReduction`, `implementationEffort`, `expectedOutcome`, `pipelineStageId`, `ownerId`, `status`, `createdAt`, `updatedAt`
- `routingRules`: `id`, `ruleName`, `condition`, `targetQueueOrOwner`, `priority`, `active`, `order`
- `pipelineStages`: `1. TIỀM NĂNG GIÁ TRỊ`, `2. ĐANG LÀM RÕ`, `3. ĐÃ ĐỀ XUẤT GIÁ TRỊ`, `4. ĐÃ CAM KẾT`
- `riskAlerts`: `id`, `ruleKey`, `opportunityId`, `personId`, `severity`, `sourceFacts`, `explanation`, `recommendedAction`, `status`, `createdAt`
- `communications`: `id`, `triggerEvent`, `templateKey`, `recipientEmail`, `subject`, `bodyText`, `bodyHtml`, `status`, `attemptCount`, `errorLog`, `createdAt`, `sentAt`

---

## 3. AGENTIC RUNTIME SCHEMAS (LAYER 3)

- `agentGoals`: `id`, `targetOpportunityId`, `personId`, `goalDescription`, `status`, `createdAt`
- `agentPlans`: `id`, `goalId`, `currentState`, `missingFacts`, `proposedSteps`, `toolRequired`, `approvalRequired`, `expectedEvidence`, `createdAt`
- `agentToolPolicies`: `id`, `toolId`, `sideEffectLevel` (`READ_ONLY`, `LOW_RISK_WRITE`, `PROTECTED_WRITE`, `EXTERNAL_COMMUNICATION`, `DESTRUCTIVE`), `approvalRequired`
- `agentRuns`: `id`, `goalId`, `planId`, `agentProfileId`, `status`, `steps`, `observations`, `approvals`, `evidenceId`, `startedAt`, `completedAt`

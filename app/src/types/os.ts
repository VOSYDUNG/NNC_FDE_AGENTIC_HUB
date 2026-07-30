// NNC FDE Agentic Value CRM · Bài 19 v2.4 Target Domain Models

export type UserRoleType = 'OWNER' | 'COLLABORATOR' | 'VIEWER' | 'SERVICE' | 'PUBLIC_VISITOR';
export type RelationshipStatus = 'active' | 'inactive' | 'archived';
export type IntakeType = 'booking' | 'contact_request' | 'training_request' | 'interview' | 'check_in' | 'csv_import' | 'webhook' | 'manual';
export type IntakeStatus = 'new' | 'reviewed' | 'converted' | 'closed' | 'spam';
export type PriorityLevel = 'low' | 'normal' | 'high' | 'urgent' | 'critical';

// User & Role
export interface UserRole {
  id: string;
  email: string;
  displayName: string;
  role: UserRoleType;
  active: boolean;
  invitedAt: string;
}

// Person & Organization
export interface Person {
  id: string;
  displayName: string;
  normalizedName: string;
  primaryEmail: string | null;
  normalizedEmail: string | null;
  primaryPhone: string | null;
  normalizedPhone: string | null;
  organizationId: string | null;
  roles: string[];
  relationshipTypes: string[];
  sourceRefs: Array<{ source: string; id: string }>;
  status: RelationshipStatus;
  tags: string[];
  ownerId: string;
  consent: {
    communication: boolean | null;
    dataProcessing: boolean | null;
    capturedAt: string | null;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Organization {
  id: string;
  name: string;
  normalizedName: string;
  domain: string | null;
  industry: string | null;
  relationshipType: string | null;
  status: RelationshipStatus;
  createdAt: string;
  updatedAt: string;
}

// Value Opportunity & 4-Column Pipeline
export type PipelineStageId = 'stage_1_potential' | 'stage_2_clarifying' | 'stage_3_proposed' | 'stage_4_committed';

export interface ValueOpportunity {
  id: string;
  personId: string;
  organizationId: string | null;
  title: string;
  description: string;
  source: string; // e.g. /dat-lich, /mua, CSV, Webhook
  category: 'AI_OS_DISCOVERY' | 'AGENT_TRAINING' | 'TECHNICAL_CONSULTATION' | 'COLLABORATION' | 'GENERAL';
  estimatedFinancialValue: number; // 0 if non-commercial
  strategicImpact: number; // 1-10
  operationalImpact: number; // 1-10
  learningValue: number; // 1-10
  riskReduction: number; // 1-10
  implementationEffort: number; // 1-10
  expectedOutcome: string;
  pipelineStageId: PipelineStageId;
  assignedOwnerId: string;
  assignedQueue: string;
  priority: PriorityLevel;
  status: 'active' | 'paused' | 'unqualified' | 'completed' | 'archived';
  createdAt: string;
  updatedAt: string;
  stageEnteredAt: string;
}

export interface StageHistory {
  id: string;
  opportunityId: string;
  fromStage: PipelineStageId;
  toStage: PipelineStageId;
  movedBy: string; // user email or agent name
  reason: string;
  timestamp: string;
}

// Intake Inbox & Duplicate Candidates
export interface Intake {
  id: string;
  type: IntakeType;
  personId: string | null;
  source: string;
  subject: string;
  body: string | null;
  status: IntakeStatus;
  priority: PriorityLevel;
  requestedAt: string;
  assignedTo: string;
  linkedEntity: {
    type: 'booking' | 'opportunity' | 'agent' | 'project' | 'goal' | null;
    id: string | null;
  };
  createdAt: string;
}

export interface DuplicateCandidate {
  id: string;
  existingPersonId: string;
  incomingData: {
    name: string;
    email: string;
    phone: string;
    source: string;
  };
  matchedBy: 'normalizedEmail' | 'normalizedPhone';
  status: 'pending_review' | 'merged' | 'rejected_as_distinct';
  createdAt: string;
}

// Routing Rules
export interface RoutingRule {
  id: string;
  ruleName: string;
  category: string;
  minFinancialValue: number;
  minStrategicImpact: number;
  targetQueue: string;
  targetOwner: string;
  priority: PriorityLevel;
  active: boolean;
  order: number;
}

// Risk Alerts
export type RiskType = 'HIGH_VALUE_STALLED' | 'HIGH_IMPACT_UNOWNED' | 'RESPONSE_OVERDUE' | 'FOLLOWUP_OVERDUE' | 'COMMITMENT_RISK';

export interface RiskAlert {
  id: string;
  ruleKey: RiskType;
  opportunityId: string;
  personId: string | null;
  severity: 'low' | 'medium' | 'high' | 'critical';
  explanation: string;
  recommendedAction: string;
  ownerId: string;
  status: 'open' | 'mitigated' | 'resolved';
  telegramSent: boolean;
  createdAt: string;
}

// Automated Status Communication
export type CommTriggerType = 'REQUEST_RECEIVED' | 'CLARIFICATION_REQUIRED' | 'VALUE_PROPOSAL_READY' | 'ENGAGEMENT_COMMITTED' | 'DELIVERY_IN_PROGRESS' | 'ENGAGEMENT_COMPLETED';

export interface CommunicationJob {
  id: string;
  triggerEvent: CommTriggerType;
  opportunityId: string;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  bodyText: string;
  bodyHtml: string;
  status: 'pending' | 'sent' | 'failed';
  attemptCount: number;
  lastError: string | null;
  createdAt: string;
  sentAt: string | null;
}

// Product Agents (Layer 3)
export type ProductAgentType = 'PA-01' | 'PA-02' | 'PA-03' | 'PA-04' | 'PA-05' | 'PA-06';

export interface ProductAgentProfile {
  id: string;
  agentCode: ProductAgentType;
  name: string;
  purpose: string;
  allowedTools: string[];
  maxStepsPerRun: number;
  status: 'active' | 'paused';
}

export type SideEffectLevel = 'READ_ONLY' | 'LOW_RISK_WRITE' | 'PROTECTED_WRITE' | 'EXTERNAL_COMMUNICATION' | 'DESTRUCTIVE';

export interface ToolDefinition {
  toolId: string;
  name: string;
  description: string;
  sideEffectLevel: SideEffectLevel;
  requiresHumanApproval: boolean;
}

export type AgentRunStatus = 'CREATED' | 'CONTEXT_LOADING' | 'PLANNING' | 'WAITING_APPROVAL' | 'EXECUTING' | 'OBSERVING' | 'REPLANNING' | 'COMPLETED' | 'BLOCKED' | 'FAILED' | 'CANCELLED';

export interface AgentGoal {
  id: string;
  opportunityId: string;
  personId: string;
  agentCode: ProductAgentType;
  goalStatement: string;
  status: 'active' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface AgentPlan {
  id: string;
  goalId: string;
  currentStateSummary: string;
  missingFacts: string[];
  proposedSteps: Array<{
    stepNumber: number;
    action: string;
    toolId: string;
    sideEffectLevel: SideEffectLevel;
    requiresApproval: boolean;
  }>;
  createdAt: string;
}

export interface ApprovalRequest {
  id: string;
  runId: string;
  goalId: string;
  toolId: string;
  toolName: string;
  proposedAction: string;
  sideEffectLevel: SideEffectLevel;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  reviewedAt: string | null;
  reviewedBy: string | null;
}

export interface AgentRun {
  id: string;
  goalId: string;
  planId: string;
  agentCode: ProductAgentType;
  status: AgentRunStatus;
  currentStepIndex: number;
  observations: string[];
  approvals: ApprovalRequest[];
  evidenceId: string | null;
  startedAt: string;
  completedAt: string | null;
}

export interface AgentEvidence {
  id: string;
  runId: string;
  goalId: string;
  opportunityId: string;
  goalStatement: string;
  boundedSourcesUsed: string[];
  planSummary: string;
  toolsExecuted: string[];
  approvalsObtained: string[];
  outputSummary: string;
  status: 'verified_pass' | 'failed' | 'needs_review';
  capturedAt: string;
}

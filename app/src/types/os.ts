// Target Domain Model Interfaces for NNC FDE Personal CRM & Agent Operations OS

export type RelationshipStatus = 'active' | 'inactive' | 'archived';
export type IntakeType = 'booking' | 'contact_request' | 'training_request' | 'interview' | 'check_in' | 'manual';
export type IntakeStatus = 'new' | 'reviewed' | 'converted' | 'closed' | 'spam';
export type PriorityLevel = 'low' | 'normal' | 'high' | 'urgent' | 'critical';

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

export interface Intake {
  id: string;
  type: IntakeType;
  personId: string | null;
  source: 'public_form' | 'owner_entry' | 'import' | 'agent';
  subject: string;
  body: string | null;
  status: IntakeStatus;
  priority: PriorityLevel;
  requestedAt: string;
  assignedTo: string;
  linkedEntity: {
    type: 'booking' | 'engagement' | 'agent' | 'project' | 'goal' | null;
    id: string | null;
  };
  createdAt: string;
}

export interface Commitment {
  id: string;
  personId: string | null;
  projectId: string | null;
  description: string;
  ownerId: string;
  dueAt: string | null;
  status: 'open' | 'done' | 'cancelled';
  sourceEventId: string | null;
  createdAt: string;
}

export interface RelationshipEvent {
  id: string;
  personId: string;
  type: 'booking' | 'meeting' | 'message' | 'note' | 'training' | 'interview' | 'decision' | 'follow_up';
  occurredAt: string;
  title: string;
  summary: string | null;
  createdBy: 'owner' | 'system' | 'agent';
  visibility: 'owner_only' | 'participant_visible';
}

// Agent Domain
export type AgentStatus = 'draft' | 'testing' | 'active' | 'paused' | 'retired';

export interface Agent {
  id: string;
  name: string;
  purpose: string;
  ownerId: string;
  agentType: 'domain' | 'orchestrator' | 'utility';
  parentProgram: 'NNC_AI_OS';
  status: AgentStatus;
  currentVersionId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AgentVersion {
  id: string;
  agentId: string;
  version: string;
  systemPrompt: string;
  modelConfig: Record<string, unknown>;
  acceptanceCriteria: Array<{ id: string; title: string }>;
  changelog: string;
  status: 'draft' | 'candidate' | 'approved' | 'rejected';
  createdAt: string;
}

export interface AgentRun {
  id: string;
  agentId: string;
  agentVersionId: string;
  runType: 'test' | 'course_demo' | 'pilot' | 'production';
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  startedAt: string;
  completedAt: string | null;
  metrics: { executionTimeMs: number; tokensUsed?: number };
  error: string | null;
}

export interface AgentEvaluation {
  id: string;
  agentRunId: string;
  evaluator: 'owner' | 'leader_agent' | 'automated_test';
  verdict: 'pass' | 'fail' | 'needs_review';
  criteriaResults: Array<{ criteriaId: string; pass: boolean; note?: string }>;
  notes: string | null;
  createdAt: string;
}

// Goals & OKRs Domain
export interface Objective {
  id: string;
  title: string;
  description: string | null;
  cycle: string;
  ownerId: string;
  status: 'draft' | 'active' | 'at_risk' | 'completed' | 'cancelled';
  progress: number; // 0-100
  createdAt: string;
  updatedAt: string;
}

export interface KeyResult {
  id: string;
  objectiveId: string;
  title: string;
  metricType: 'number' | 'percentage' | 'milestone' | 'boolean';
  baseline: number;
  target: number;
  current: number;
  unit: string;
  status: 'not_started' | 'on_track' | 'at_risk' | 'off_track' | 'completed';
  updatedAt: string;
}

// Projects & Work Items
export interface Project {
  id: string;
  title: string;
  objectiveId: string | null;
  startAt: string | null;
  targetAt: string | null;
  status: 'planned' | 'active' | 'at_risk' | 'completed' | 'paused' | 'cancelled';
  summary: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkItem {
  id: string;
  projectId: string | null;
  keyResultId: string | null;
  title: string;
  description: string | null;
  status: 'backlog' | 'todo' | 'in_progress' | 'blocked' | 'review' | 'done';
  priority: PriorityLevel;
  ownerType: 'human' | 'agent';
  ownerId: string;
  dueAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Blocker {
  id: string;
  workItemId: string | null;
  projectId: string | null;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  ownerId: string | null;
  status: 'open' | 'mitigated' | 'resolved' | 'accepted';
  createdAt: string;
}

export interface CheckIn {
  id: string;
  subjectType: 'objective' | 'key_result' | 'project' | 'work_item' | 'agent';
  subjectId: string;
  actorId: string;
  progress: number | null;
  summary: string;
  risks: string[];
  nextActions: string[];
  createdAt: string;
}

export interface Decision {
  id: string;
  title: string;
  context: string;
  decision: string;
  decisionMaker: string;
  status: 'proposed' | 'approved' | 'rejected' | 'superseded';
  decidedAt: string;
  createdAt: string;
}

export interface EvidenceItem {
  id: string;
  type: 'screenshot' | 'test_log' | 'url' | 'document' | 'metric' | 'approval';
  title: string;
  description: string | null;
  storageRef: string;
  capturedAt: string;
}

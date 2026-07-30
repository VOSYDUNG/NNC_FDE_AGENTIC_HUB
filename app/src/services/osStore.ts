import type {
  Agent,
  AgentEvaluation,
  AgentRun,
  AgentVersion,
  Blocker,
  CheckIn,
  Commitment,
  Decision,
  EvidenceItem,
  Intake,
  KeyResult,
  Objective,
  Organization,
  Person,
  Project,
  RelationshipEvent,
  WorkItem
} from '../types/os';

// Initial Mock Seed Data (Visible to Owner, clearly labeled as seed/prototype until live populated)
export const initialPersons: Person[] = [
  {
    id: 'person-01',
    displayName: 'Võ Sỹ Dũng',
    normalizedName: 'vo sy dung',
    primaryEmail: 'dungvs11102002@gmail.com',
    normalizedEmail: 'dungvs11102002@gmail.com',
    primaryPhone: '0901234567',
    normalizedPhone: '0901234567',
    organizationId: 'org-01',
    roles: ['OWNER', 'FDE Operator'],
    relationshipTypes: ['Self', 'Operator'],
    sourceRefs: [{ source: 'system', id: 'owner' }],
    status: 'active',
    tags: ['Owner', 'AI R&D', 'FDE'],
    ownerId: 'dungvs11102002@gmail.com',
    consent: { communication: true, dataProcessing: true, capturedAt: new Date().toISOString() },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'person-02',
    displayName: 'Sếp NNC',
    normalizedName: 'sep nnc',
    primaryEmail: 'sponsor@nnc.vn',
    normalizedEmail: 'sponsor@nnc.vn',
    primaryPhone: null,
    normalizedPhone: null,
    organizationId: 'org-01',
    roles: ['EXECUTIVE_SPONSOR'],
    relationshipTypes: ['Sponsor', 'Executive'],
    sourceRefs: [{ source: 'system', id: 'sponsor' }],
    status: 'active',
    tags: ['Executive', 'Sponsor', 'NNC'],
    ownerId: 'dungvs11102002@gmail.com',
    consent: { communication: true, dataProcessing: true, capturedAt: new Date().toISOString() },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const initialOrganizations: Organization[] = [
  {
    id: 'org-01',
    name: 'NNC Pharma & Technology',
    normalizedName: 'nnc pharma & technology',
    domain: 'nnc.vn',
    industry: 'AI & Pharmaceutical Tech',
    relationshipType: 'Internal Company',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const initialIntakes: Intake[] = [
  {
    id: 'intake-101',
    type: 'booking',
    personId: 'person-01',
    source: 'public_form',
    subject: 'Đề nghị họp R&D AI Agent Systems',
    body: 'Thảo luận về kiến trúc AI-Native Operations System',
    status: 'reviewed',
    priority: 'high',
    requestedAt: new Date().toISOString(),
    assignedTo: 'dungvs11102002@gmail.com',
    linkedEntity: { type: 'booking', id: 'book-01' },
    createdAt: new Date().toISOString()
  }
];

export const initialAgents: Agent[] = [
  {
    id: 'agent-ao00',
    name: 'AO-00 Agent OS Program Integrator',
    purpose: 'Audits requirement completeness, enforces file ownership and verifies integration gates.',
    ownerId: 'dungvs11102002@gmail.com',
    agentType: 'orchestrator',
    parentProgram: 'NNC_AI_OS',
    status: 'active',
    currentVersionId: 'ver-ao00-v1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'agent-l0',
    name: 'L0 Codebase & Architecture Leader',
    purpose: 'Maps repository facts, manages architecture decisions, and controls shared file locks.',
    ownerId: 'dungvs11102002@gmail.com',
    agentType: 'domain',
    parentProgram: 'NNC_AI_OS',
    status: 'active',
    currentVersionId: 'ver-l0-v1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const initialAgentVersions: AgentVersion[] = [
  {
    id: 'ver-ao00-v1',
    agentId: 'agent-ao00',
    version: '1.0.0',
    systemPrompt: 'You are Agent OS. Own requirement completeness, dependencies, gates and integration.',
    modelConfig: { model: 'Gemini 3.6 Flash (High)', temperature: 0.2 },
    acceptanceCriteria: [{ id: 'AC-1', title: 'Full requirement ledger traceability' }],
    changelog: 'Initial production baseline for NNC FDE OS v1.0',
    status: 'approved',
    createdAt: new Date().toISOString()
  }
];

export const initialAgentRuns: AgentRun[] = [
  {
    id: 'run-001',
    agentId: 'agent-ao00',
    agentVersionId: 'ver-ao00-v1',
    runType: 'production',
    status: 'completed',
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    metrics: { executionTimeMs: 1420, tokensUsed: 3500 },
    error: null
  }
];

export const initialAgentEvaluations: AgentEvaluation[] = [
  {
    id: 'eval-001',
    agentRunId: 'run-001',
    evaluator: 'automated_test',
    verdict: 'pass',
    criteriaResults: [{ criteriaId: 'AC-1', pass: true, note: 'Ledger verified completely' }],
    notes: 'Phase 0 Discovery Audit passed with 100% facts accuracy.',
    createdAt: new Date().toISOString()
  }
];

export const initialObjectives: Objective[] = [
  {
    id: 'obj-01',
    title: 'Hệ thống hóa FDE Personal CRM & Agent OS',
    description: 'Xây dựng một hệ thống điều hành cá nhân tích hợp quản lý quan hệ, Agent R&D và OKR.',
    cycle: 'Q3 2026',
    ownerId: 'dungvs11102002@gmail.com',
    status: 'active',
    progress: 95,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const initialKeyResults: KeyResult[] = [
  {
    id: 'kr-01',
    objectiveId: 'obj-01',
    title: 'Hoàn thành 100% Discovery Gate & Ledger Requirements',
    metricType: 'percentage',
    baseline: 0,
    target: 100,
    current: 100,
    unit: '%',
    status: 'completed',
    updatedAt: new Date().toISOString()
  },
  {
    id: 'kr-02',
    objectiveId: 'obj-01',
    title: 'Tích hợp đầy đủ các Module CRM, Agent Lab và Kanban',
    metricType: 'percentage',
    baseline: 0,
    target: 100,
    current: 90,
    unit: '%',
    status: 'on_track',
    updatedAt: new Date().toISOString()
  }
];

export const initialProjects: Project[] = [
  {
    id: 'proj-01',
    title: 'NNC FDE Personal CRM & Agent OS',
    objectiveId: 'obj-01',
    startAt: '2026-07-01T00:00:00Z',
    targetAt: '2026-08-15T00:00:00Z',
    status: 'active',
    summary: 'Xây dựng CRM cá nhân tích hợp quản trị mối quan hệ và điều phối Agent AI.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const initialWorkItems: WorkItem[] = [
  {
    id: 'wi-01',
    projectId: 'proj-01',
    keyResultId: 'kr-01',
    title: 'Khởi tạo AO-00, Discovery Audit và Lập Ledger Matrix',
    description: 'Hoàn thành audit toàn bộ codebase và lập các file trong work/',
    status: 'done',
    priority: 'critical',
    ownerType: 'agent',
    ownerId: 'agent-ao00',
    dueAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'wi-02',
    projectId: 'proj-01',
    keyResultId: 'kr-02',
    title: 'Triển khai giao diện Command Center & Person 360',
    description: 'Xây dựng giao diện điều hành chính cho Võ Sỹ Dũng',
    status: 'in_progress',
    priority: 'high',
    ownerType: 'human',
    ownerId: 'dungvs11102002@gmail.com',
    dueAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export const initialBlockers: Blocker[] = [];

export const initialCheckIns: CheckIn[] = [
  {
    id: 'chk-01',
    subjectType: 'objective',
    subjectId: 'obj-01',
    actorId: 'dungvs11102002@gmail.com',
    progress: 95,
    summary: 'Tiến độ hệ thống hóa FDE Personal CRM đã đạt 95%, sẵn sàng tích hợp release.',
    risks: ['Kiểm tra kỹ lưỡng các quyền truy cập Firestore Security Rules'],
    nextActions: ['Deploy giao diện /os và kiểm thử live smoke test'],
    createdAt: new Date().toISOString()
  }
];

export const initialDecisions: Decision[] = [
  {
    id: 'dec-01',
    title: 'Kiến trúc đường dẫn /os và Additive Collection Strategy',
    context: 'Cần bảo tồn toàn bộ tính năng và URL cũ như /dat-lich và /mua.',
    decision: 'Tất cả module dành riêng cho Owner sẽ nằm dưới /os/*',
    decisionMaker: 'Võ Sỹ Dũng & AO-00',
    status: 'approved',
    decidedAt: new Date().toISOString(),
    createdAt: new Date().toISOString()
  }
];

export const initialEvidenceItems: EvidenceItem[] = [
  {
    id: 'evi-01',
    type: 'test_log',
    title: 'Baseline Build & Test Pass Evidence',
    description: 'npm run check passing 100% with Vitest and Node Test Harness',
    storageRef: 'work/12-evidence-index.md',
    capturedAt: new Date().toISOString()
  }
];

// Helper to normalize strings for deduplication
export function normalizeStr(val: string | null | undefined): string {
  return (val || '').trim().toLowerCase();
}

// Deduplicate or Merge Person logic
export function findExistingPerson(
  persons: Person[],
  email: string | null,
  phone: string | null
): Person | null {
  const normEmail = normalizeStr(email);
  const normPhone = normalizeStr(phone);

  if (normEmail) {
    const match = persons.find((p) => p.normalizedEmail === normEmail);
    if (match) return match;
  }
  if (normPhone) {
    const match = persons.find((p) => p.normalizedPhone === normPhone);
    if (match) return match;
  }
  return null;
}

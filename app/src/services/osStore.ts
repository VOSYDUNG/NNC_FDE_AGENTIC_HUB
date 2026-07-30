import type {
  AgentEvidence,
  AgentGoal,
  AgentPlan,
  AgentRun,
  ApprovalRequest,
  CommunicationJob,
  DuplicateCandidate,
  Intake,
  Organization,
  Person,
  PipelineStageId,
  ProductAgentProfile,
  RiskAlert,
  RoutingRule,
  SideEffectLevel,
  StageHistory,
  ToolDefinition,
  UserRole,
  ValueOpportunity
} from '../types/os';

// 1. Initial User Roles (RBAC B19-02)
export const initialUserRoles: UserRole[] = [
  {
    id: 'role-owner',
    email: 'dungvs11102002@gmail.com',
    displayName: 'Võ Sỹ Dũng',
    role: 'OWNER',
    active: true,
    invitedAt: '2026-07-01T00:00:00Z'
  },
  {
    id: 'role-sponsor',
    email: 'sponsor@nnc.vn',
    displayName: 'Sếp NNC',
    role: 'COLLABORATOR',
    active: true,
    invitedAt: '2026-07-01T00:00:00Z'
  }
];

// 2. Initial Persons & Organizations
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
    roles: ['OWNER', 'FDE Technical Operator'],
    relationshipTypes: ['Self', 'Operator'],
    sourceRefs: [{ source: 'system', id: 'owner' }],
    status: 'active',
    tags: ['Owner', 'AI R&D', 'FDE'],
    ownerId: 'dungvs11102002@gmail.com',
    consent: { communication: true, dataProcessing: true, capturedAt: '2026-07-01T00:00:00Z' },
    createdAt: '2026-07-01T00:00:00Z',
    updatedAt: '2026-07-30T12:00:00Z'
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
    consent: { communication: true, dataProcessing: true, capturedAt: '2026-07-01T00:00:00Z' },
    createdAt: '2026-07-01T00:00:00Z',
    updatedAt: '2026-07-30T12:00:00Z'
  },
  {
    id: 'person-03',
    displayName: 'Bác sĩ Khammani',
    normalizedName: 'bac si khammani',
    primaryEmail: 'khammani@laos-health.gov.la',
    normalizedEmail: 'khammani@laos-health.gov.la',
    primaryPhone: '0205551234',
    normalizedPhone: '0205551234',
    organizationId: 'org-02',
    roles: ['CLINIC_PARTNER'],
    relationshipTypes: ['Healthcare Partner'],
    sourceRefs: [{ source: '/dat-lich', id: 'book-102' }],
    status: 'active',
    tags: ['Laos Pharma', 'Clinic Partner'],
    ownerId: 'dungvs11102002@gmail.com',
    consent: { communication: true, dataProcessing: true, capturedAt: '2026-07-20T00:00:00Z' },
    createdAt: '2026-07-20T00:00:00Z',
    updatedAt: '2026-07-30T12:00:00Z'
  }
];

export const initialOrganizations: Organization[] = [
  {
    id: 'org-01',
    name: 'NNC Pharma & Technology',
    normalizedName: 'nnc pharma & technology',
    domain: 'nnc.vn',
    industry: 'AI & Pharmaceutical Tech',
    relationshipType: 'Internal Enterprise',
    status: 'active',
    createdAt: '2026-07-01T00:00:00Z',
    updatedAt: '2026-07-30T12:00:00Z'
  },
  {
    id: 'org-02',
    name: 'Vientiane Central Hospital',
    normalizedName: 'vientiane central hospital',
    domain: 'laos-health.gov.la',
    industry: 'Healthcare & Hospital Logistics',
    relationshipType: 'External Client Partner',
    status: 'active',
    createdAt: '2026-07-20T00:00:00Z',
    updatedAt: '2026-07-30T12:00:00Z'
  }
];

// 3. Initial Opportunities
export const initialValueOpportunities: ValueOpportunity[] = [
  {
    id: 'opp-01',
    personId: 'person-01',
    organizationId: 'org-01',
    title: 'Triển khai Hệ thống NNC Value CRM & AI OS',
    description: 'Hệ thống hóa quy trình quản trị mối quan hệ giá trị và tự động hóa tác nghiệp cho NNC',
    source: '/dat-lich',
    category: 'AI_OS_DISCOVERY',
    estimatedFinancialValue: 0,
    strategicImpact: 10,
    operationalImpact: 9,
    learningValue: 10,
    riskReduction: 8,
    implementationEffort: 5,
    expectedOutcome: 'Vận hành chính thức hệ thống CRM với 4 cột pipeline và AI Agent Operations',
    pipelineStageId: 'stage_4_committed',
    assignedOwnerId: 'dungvs11102002@gmail.com',
    assignedQueue: 'AI_OS_QUEUE',
    priority: 'critical',
    status: 'active',
    createdAt: '2026-07-01T00:00:00Z',
    updatedAt: '2026-07-30T12:00:00Z',
    stageEnteredAt: '2026-07-25T00:00:00Z'
  },
  {
    id: 'opp-02',
    personId: 'person-03',
    organizationId: 'org-02',
    title: 'Thử nghiệm AI Agent Kiểm kê Dược phẩm Lào',
    description: 'Tự động hóa luân chuyển chuỗi cung ứng dược phẩm tại Bệnh viện Vientiane Central',
    source: '/dat-lich',
    category: 'TECHNICAL_CONSULTATION',
    estimatedFinancialValue: 150000000,
    strategicImpact: 9,
    operationalImpact: 9,
    learningValue: 8,
    riskReduction: 7,
    implementationEffort: 6,
    expectedOutcome: 'Tự động kiểm kê tồn kho và dự báo nhu cầu dược phẩm theo thời gian thực',
    pipelineStageId: 'stage_3_proposed',
    assignedOwnerId: 'dungvs11102002@gmail.com',
    assignedQueue: 'HEALTHCARE_QUEUE',
    priority: 'high',
    status: 'active',
    createdAt: '2026-07-20T00:00:00Z',
    updatedAt: '2026-07-30T12:00:00Z',
    stageEnteredAt: '2026-07-28T00:00:00Z'
  },
  {
    id: 'opp-03',
    personId: 'person-02',
    organizationId: 'org-01',
    title: 'Huấn luyện FDE Agentic Systems cho Đội ngũ R&D',
    description: 'Khóa huấn luyện thực chiến xây dựng AI Agents theo chuẩn NNC AI OS',
    source: '/mua',
    category: 'AGENT_TRAINING',
    estimatedFinancialValue: 50000000,
    strategicImpact: 8,
    operationalImpact: 8,
    learningValue: 9,
    riskReduction: 6,
    implementationEffort: 4,
    expectedOutcome: 'Cấp chứng nhận FDE Agentic Developer cho 10 kĩ sư R&D NNC',
    pipelineStageId: 'stage_2_clarifying',
    assignedOwnerId: 'dungvs11102002@gmail.com',
    assignedQueue: 'TRAINING_QUEUE',
    priority: 'normal',
    status: 'active',
    createdAt: '2026-07-26T00:00:00Z',
    updatedAt: '2026-07-30T12:00:00Z',
    stageEnteredAt: '2026-07-26T00:00:00Z'
  }
];

export const initialStageHistories: StageHistory[] = [
  {
    id: 'hist-01',
    opportunityId: 'opp-01',
    fromStage: 'stage_3_proposed',
    toStage: 'stage_4_committed',
    movedBy: 'dungvs11102002@gmail.com',
    reason: 'Đã hoàn thiện hệ thống Value CRM sản xuất',
    timestamp: '2026-07-30T14:40:00Z'
  }
];

export const initialIntakes: Intake[] = [
  {
    id: 'intake-101',
    type: 'booking',
    personId: 'person-01',
    source: '/dat-lich',
    subject: 'Đề nghị họp R&D AI Agent Systems',
    body: 'Thảo luận về kiến trúc AI-Native Operations System cho NNC',
    status: 'reviewed',
    priority: 'critical',
    requestedAt: '2026-07-28T09:00:00Z',
    assignedTo: 'dungvs11102002@gmail.com',
    linkedEntity: { type: 'opportunity', id: 'opp-01' },
    createdAt: '2026-07-28T09:00:00Z'
  },
  {
    id: 'intake-102',
    type: 'contact_request',
    personId: 'person-03',
    source: '/dat-lich',
    subject: 'Tư vấn Chuỗi cung ứng Dược phẩm Bệnh viện Vientiane',
    body: 'Cần hỗ trợ kiểm kê tự động xuất nhập tồn dược phẩm tại Lào',
    status: 'new',
    priority: 'high',
    requestedAt: '2026-07-29T10:30:00Z',
    assignedTo: 'dungvs11102002@gmail.com',
    linkedEntity: { type: 'opportunity', id: 'opp-02' },
    createdAt: '2026-07-29T10:30:00Z'
  }
];

export const initialDuplicateCandidates: DuplicateCandidate[] = [];

export const initialRoutingRules: RoutingRule[] = [
  {
    id: 'rule-01',
    ruleName: 'Định tuyến Ưu tiên AI OS Discovery',
    category: 'AI_OS_DISCOVERY',
    minFinancialValue: 0,
    minStrategicImpact: 8,
    targetQueue: 'AI_OS_QUEUE',
    targetOwner: 'dungvs11102002@gmail.com',
    priority: 'critical',
    active: true,
    order: 1
  },
  {
    id: 'rule-02',
    ruleName: 'Định tuyến Đào tạo Agent',
    category: 'AGENT_TRAINING',
    minFinancialValue: 0,
    minStrategicImpact: 5,
    targetQueue: 'TRAINING_QUEUE',
    targetOwner: 'dungvs11102002@gmail.com',
    priority: 'normal',
    active: true,
    order: 2
  }
];

export const initialRiskAlerts: RiskAlert[] = [
  {
    id: 'risk-01',
    ruleKey: 'FOLLOWUP_OVERDUE',
    opportunityId: 'opp-03',
    personId: 'person-02',
    severity: 'medium',
    explanation: 'Cơ hội đào tạo Agent chưa có tương tác thêm trong 4 ngày qua.',
    recommendedAction: 'Gửi email làm rõ nhu cầu đào tạo R&D cho Sếp NNC',
    ownerId: 'dungvs11102002@gmail.com',
    status: 'open',
    telegramSent: false,
    createdAt: '2026-07-30T10:00:00Z'
  }
];

export const initialCommunicationJobs: CommunicationJob[] = [
  {
    id: 'comm-job-01',
    triggerEvent: 'REQUEST_RECEIVED',
    opportunityId: 'opp-01',
    recipientEmail: 'dungvs11102002@gmail.com',
    recipientName: 'Võ Sỹ Dũng',
    subject: 'Xác nhận tiếp nhận Đề xuất FDE Agentic Value CRM',
    bodyText: 'Xin chào Võ Sỹ Dũng, NNC đã ghi nhận yêu cầu triển khai CRM sản xuất.',
    bodyHtml: '<p>Xin chào <strong>Võ Sỹ Dũng</strong>, NNC đã ghi nhận yêu cầu triển khai CRM sản xuất.</p>',
    status: 'sent',
    attemptCount: 1,
    lastError: null,
    createdAt: '2026-07-28T09:05:00Z',
    sentAt: '2026-07-28T09:05:05Z'
  }
];

// Product Runtime Agents (Layer 3 Exports)
export const initialProductAgentProfiles: ProductAgentProfile[] = [
  {
    id: 'pa-01',
    agentCode: 'PA-01',
    name: 'Value Intake Agent',
    purpose: 'Phân tích yêu cầu tiếp nhận inbound, kiểm tra trường thiếu và đề xuất khởi tạo ValueOpportunity.',
    allowedTools: ['tool_read_context', 'tool_check_duplicates', 'tool_propose_opportunity'],
    maxStepsPerRun: 5,
    status: 'active'
  },
  {
    id: 'pa-02',
    agentCode: 'PA-02',
    name: 'Opportunity Planning Agent',
    purpose: 'Lập kế hoạch các bước tiếp theo để thúc đẩy cơ hội tiến sang giai đoạn Cam kết Giá trị.',
    allowedTools: ['tool_read_context', 'tool_plan_next_actions', 'tool_propose_stage_move'],
    maxStepsPerRun: 8,
    status: 'active'
  },
  {
    id: 'pa-03',
    agentCode: 'PA-03',
    name: 'Relationship Agent',
    purpose: 'Theo dõi Person 360, phát hiện cam kết tồn đọng và đề xuất hoạt động tương tác.',
    allowedTools: ['tool_read_context', 'tool_summarize_history', 'tool_draft_followup'],
    maxStepsPerRun: 6,
    status: 'active'
  },
  {
    id: 'pa-04',
    agentCode: 'PA-04',
    name: 'Risk Sentinel',
    purpose: 'Phát hiện rủi ro cơ hội trễ hạn, giải thích nguyên nhân và đề xuất phương án giải cứu.',
    allowedTools: ['tool_read_context', 'tool_detect_risks', 'tool_trigger_telegram_alert'],
    maxStepsPerRun: 5,
    status: 'active'
  },
  {
    id: 'pa-05',
    agentCode: 'PA-05',
    name: 'Communication Agent',
    purpose: 'Soạn thảo email và thông báo cập nhật tiến độ theo chính sách được duyệt.',
    allowedTools: ['tool_read_context', 'tool_draft_email', 'tool_queue_communication'],
    maxStepsPerRun: 6,
    status: 'active'
  },
  {
    id: 'pa-06',
    agentCode: 'PA-06',
    name: 'Outcome Review Agent',
    purpose: 'Đánh giá đầu ra cam kết thực tế so với mục tiêu ban đầu và thu thập bằng chứng.',
    allowedTools: ['tool_read_context', 'tool_evaluate_outcome', 'tool_capture_evidence'],
    maxStepsPerRun: 5,
    status: 'active'
  }
];

export const initialToolDefinitions: ToolDefinition[] = [
  {
    toolId: 'tool_read_context',
    name: 'Read Bounded CRM Context',
    description: 'Nạp dữ liệu Person, Opportunity, Timeline mà không có tác động sửa đổi.',
    sideEffectLevel: 'READ_ONLY',
    requiresHumanApproval: false
  },
  {
    toolId: 'tool_check_duplicates',
    name: 'Check Contact Duplicates',
    description: 'Tìm kiếm ứng viên trùng lặp theo email/phone đã chuẩn hóa.',
    sideEffectLevel: 'READ_ONLY',
    requiresHumanApproval: false
  },
  {
    toolId: 'tool_propose_opportunity',
    name: 'Create Opportunity Draft',
    description: 'Tạo bản nháp cơ hội giá trị mới trong hộp thư tiếp nhận.',
    sideEffectLevel: 'LOW_RISK_WRITE',
    requiresHumanApproval: false
  },
  {
    toolId: 'tool_propose_stage_move',
    name: 'Propose Stage Move',
    description: 'Đề xuất chuyển giai đoạn Pipeline đối với cơ hội.',
    sideEffectLevel: 'PROTECTED_WRITE',
    requiresHumanApproval: true
  },
  {
    toolId: 'tool_trigger_telegram_alert',
    name: 'Dispatch Telegram Risk Alert',
    description: 'Gửi cảnh báo rủi ro trực tiếp qua bot Telegram cho Dũng.',
    sideEffectLevel: 'EXTERNAL_COMMUNICATION',
    requiresHumanApproval: false
  },
  {
    toolId: 'tool_queue_communication',
    name: 'Queue External Email Update',
    description: 'Đưa email cập nhật trạng thái tới khách hàng vào hàng chờ gửi.',
    sideEffectLevel: 'EXTERNAL_COMMUNICATION',
    requiresHumanApproval: true
  }
];

export const initialApprovalRequests: ApprovalRequest[] = [
  {
    id: 'appr-101',
    runId: 'run-agt-01',
    goalId: 'goal-agt-01',
    toolId: 'tool_propose_stage_move',
    toolName: 'Propose Stage Move',
    proposedAction: 'Chuyển cơ hội "Thử nghiệm AI Agent Kiểm kê Dược phẩm Lào" sang cột 4. ĐÃ CAM KẾT',
    sideEffectLevel: 'PROTECTED_WRITE',
    status: 'pending',
    requestedAt: '2026-07-30T14:30:00Z',
    reviewedAt: null,
    reviewedBy: null
  }
];

export const initialAgentGoals: AgentGoal[] = [
  {
    id: 'goal-agt-01',
    opportunityId: 'opp-02',
    personId: 'person-03',
    agentCode: 'PA-02',
    goalStatement: 'Lập kế hoạch thúc đẩy cơ hội kiểm kê dược phẩm Lào sang giai đoạn Cam kết',
    status: 'active',
    createdAt: '2026-07-30T14:25:00Z'
  }
];

export const initialAgentPlans: AgentPlan[] = [
  {
    id: 'plan-agt-01',
    goalId: 'goal-agt-01',
    currentStateSummary: 'Cơ hội đang ở giai đoạn 3. ĐÃ ĐỀ XUẤT GIÁ TRỊ',
    missingFacts: ['Cần xác nhận lịch họp demo trực tuyến với Ban giám đốc bệnh viện'],
    proposedSteps: [
      { stepNumber: 1, action: 'Nạp bối cảnh Person 360 Bác sĩ Khammani', toolId: 'tool_read_context', sideEffectLevel: 'READ_ONLY', requiresApproval: false },
      { stepNumber: 2, action: 'Soạn thảo email xác nhận lịch demo', toolId: 'tool_queue_communication', sideEffectLevel: 'EXTERNAL_COMMUNICATION', requiresApproval: true },
      { stepNumber: 3, action: 'Đề xuất chuyển cơ hội sang ĐÃ CAM KẾT', toolId: 'tool_propose_stage_move', sideEffectLevel: 'PROTECTED_WRITE', requiresApproval: true }
    ],
    createdAt: '2026-07-30T14:26:00Z'
  }
];

export const initialAgentRuns: AgentRun[] = [
  {
    id: 'run-agt-01',
    goalId: 'goal-agt-01',
    planId: 'plan-agt-01',
    agentCode: 'PA-02',
    status: 'WAITING_APPROVAL',
    currentStepIndex: 2,
    observations: ['Đã nạp bối cảnh Person 360 thành công. Đang chờ Owner duyệt đề xuất chuyển giai đoạn.'],
    approvals: [initialApprovalRequests[0]],
    evidenceId: null,
    startedAt: '2026-07-30T14:26:00Z',
    completedAt: null
  }
];

export const initialAgentEvidences: AgentEvidence[] = [
  {
    id: 'evi-run-01',
    runId: 'run-agt-00',
    goalId: 'goal-agt-00',
    opportunityId: 'opp-01',
    goalStatement: 'Tích hợp 4 cột Value Pipeline & hệ thống hóa Agentic Value CRM',
    boundedSourcesUsed: ['Person-01', 'Opp-01'],
    planSummary: 'Tạo ma trận khoảng trống Bài 19 Core và cài đặt giao diện điều hành /os',
    toolsExecuted: ['tool_read_context', 'tool_propose_opportunity'],
    approvalsObtained: ['Duyệt Kế hoạch khôi phục bởi Võ Sỹ Dũng'],
    outputSummary: 'Đã hoàn thành tích hợp 4 cột Value Pipeline & kho bằng chứng chứng thực',
    status: 'verified_pass',
    capturedAt: '2026-07-30T14:40:00Z'
  }
];

export function normalizeStr(val: string | null | undefined): string {
  return (val || '').trim().toLowerCase();
}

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

// PRODUCTION RECONFIGURABLE STATE STORE ENGINE WITH LOCALSTORAGE PERSISTENCE
class ProductionCrmStore {
  private persons: Person[];
  private organizations: Organization[];
  private opportunities: ValueOpportunity[];
  private stageHistories: StageHistory[];
  private intakes: Intake[];
  private routingRules: RoutingRule[];
  private riskAlerts: RiskAlert[];
  private communicationJobs: CommunicationJob[];
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.persons = this.loadKey('nnc_crm_persons', initialPersons);
    this.organizations = this.loadKey('nnc_crm_orgs', initialOrganizations);
    this.opportunities = this.loadKey('nnc_crm_opportunities', initialValueOpportunities);
    this.stageHistories = this.loadKey('nnc_crm_stage_histories', initialStageHistories);
    this.intakes = this.loadKey('nnc_crm_intakes', initialIntakes);
    this.routingRules = this.loadKey('nnc_crm_routing_rules', initialRoutingRules);
    this.riskAlerts = this.loadKey('nnc_crm_risk_alerts', initialRiskAlerts);
    this.communicationJobs = this.loadKey('nnc_crm_comm_jobs', initialCommunicationJobs);
  }

  private loadKey<T>(key: string, fallback: T): T {
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem(key);
        if (stored) return JSON.parse(stored) as T;
      } catch (e) {
        console.warn(`[CrmStore] Error loading key ${key}:`, e);
      }
    }
    return fallback;
  }

  private saveState() {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('nnc_crm_persons', JSON.stringify(this.persons));
        localStorage.setItem('nnc_crm_orgs', JSON.stringify(this.organizations));
        localStorage.setItem('nnc_crm_opportunities', JSON.stringify(this.opportunities));
        localStorage.setItem('nnc_crm_stage_histories', JSON.stringify(this.stageHistories));
        localStorage.setItem('nnc_crm_intakes', JSON.stringify(this.intakes));
        localStorage.setItem('nnc_crm_routing_rules', JSON.stringify(this.routingRules));
        localStorage.setItem('nnc_crm_risk_alerts', JSON.stringify(this.riskAlerts));
        localStorage.setItem('nnc_crm_comm_jobs', JSON.stringify(this.communicationJobs));
      } catch (e) {
        console.warn('[CrmStore] Error saving state:', e);
      }
    }
    this.notify();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  // --- PERSONS CRUD ---
  public getPersons(): Person[] { return this.persons; }
  
  public addPerson(data: { displayName: string; primaryEmail?: string; primaryPhone?: string; organizationId?: string; roles?: string[]; tags?: string[] }): Person {
    const normEmail = normalizeStr(data.primaryEmail);
    const normPhone = normalizeStr(data.primaryPhone);
    const existing = findExistingPerson(this.persons, normEmail, normPhone);
    if (existing) return existing;

    const newPerson: Person = {
      id: `person-${Date.now()}`,
      displayName: data.displayName,
      normalizedName: normalizeStr(data.displayName),
      primaryEmail: data.primaryEmail || null,
      normalizedEmail: normEmail || null,
      primaryPhone: data.primaryPhone || null,
      normalizedPhone: normPhone || null,
      organizationId: data.organizationId || null,
      roles: data.roles || ['Khách hàng / Partner'],
      relationshipTypes: ['Client'],
      sourceRefs: [{ source: 'manual_entry', id: `usr-${Date.now()}` }],
      status: 'active',
      tags: data.tags || ['Khách hàng Mới'],
      ownerId: 'dungvs11102002@gmail.com',
      consent: { communication: true, dataProcessing: true, capturedAt: new Date().toISOString() },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.persons.unshift(newPerson);
    this.saveState();
    return newPerson;
  }

  public updatePerson(id: string, updates: Partial<Person>): boolean {
    const index = this.persons.findIndex((p) => p.id === id);
    if (index === -1) return false;
    this.persons[index] = { ...this.persons[index], ...updates, updatedAt: new Date().toISOString() };
    this.saveState();
    return true;
  }

  // --- ORGANIZATIONS CRUD ---
  public getOrganizations(): Organization[] { return this.organizations; }

  public addOrganization(data: { name: string; domain?: string; industry?: string }): Organization {
    const newOrg: Organization = {
      id: `org-${Date.now()}`,
      name: data.name,
      normalizedName: normalizeStr(data.name),
      domain: data.domain || null,
      industry: data.industry || 'General',
      relationshipType: 'Client Partner',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.organizations.unshift(newOrg);
    this.saveState();
    return newOrg;
  }

  // --- OPPORTUNITIES CRUD ---
  public getOpportunities(): ValueOpportunity[] { return this.opportunities; }
  public getStageHistories(): StageHistory[] { return this.stageHistories; }

  public addOpportunity(data: {
    title: string;
    personId: string;
    organizationId?: string;
    category?: ValueOpportunity['category'];
    estimatedFinancialValue?: number;
    strategicImpact?: number;
    operationalImpact?: number;
    priority?: ValueOpportunity['priority'];
    expectedOutcome?: string;
    pipelineStageId?: PipelineStageId;
  }): ValueOpportunity {
    const newOpp: ValueOpportunity = {
      id: `opp-${Date.now()}`,
      personId: data.personId,
      organizationId: data.organizationId || null,
      title: data.title,
      description: data.expectedOutcome || '',
      source: 'manual_entry',
      category: data.category || 'AI_OS_DISCOVERY',
      estimatedFinancialValue: data.estimatedFinancialValue || 0,
      strategicImpact: data.strategicImpact || 7,
      operationalImpact: data.operationalImpact || 7,
      learningValue: 8,
      riskReduction: 6,
      implementationEffort: 5,
      expectedOutcome: data.expectedOutcome || 'Bàn giao mục tiêu cam kết',
      pipelineStageId: data.pipelineStageId || 'stage_1_potential',
      assignedOwnerId: 'dungvs11102002@gmail.com',
      assignedQueue: 'MAIN_QUEUE',
      priority: data.priority || 'normal',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      stageEnteredAt: new Date().toISOString()
    };
    this.opportunities.unshift(newOpp);
    this.saveState();
    return newOpp;
  }

  public moveOpportunityStage(oppId: string, newStage: PipelineStageId, movedBy = 'dungvs11102002@gmail.com', reason = 'Cập nhật tiến độ'): boolean {
    const opp = this.opportunities.find((o) => o.id === oppId);
    if (!opp) return false;
    const oldStage = opp.pipelineStageId;
    if (oldStage === newStage) return true;

    opp.pipelineStageId = newStage;
    opp.updatedAt = new Date().toISOString();
    opp.stageEnteredAt = new Date().toISOString();

    const history: StageHistory = {
      id: `hist-${Date.now()}`,
      opportunityId: oppId,
      fromStage: oldStage,
      toStage: newStage,
      movedBy,
      reason,
      timestamp: new Date().toISOString()
    };
    this.stageHistories.unshift(history);

    if (newStage === 'stage_3_proposed' || newStage === 'stage_4_committed') {
      const person = this.persons.find((p) => p.id === opp.personId);
      if (person && person.primaryEmail) {
        this.communicationJobs.unshift({
          id: `comm-${Date.now()}`,
          triggerEvent: newStage === 'stage_4_committed' ? 'ENGAGEMENT_COMMITTED' : 'VALUE_PROPOSAL_READY',
          opportunityId: opp.id,
          recipientEmail: person.primaryEmail,
          recipientName: person.displayName,
          subject: `Cập nhật trạng thái cơ hội: ${opp.title}`,
          bodyText: `Xin chào ${person.displayName}, NNC xin thông báo cơ hội [${opp.title}] đã chuyển sang giai đoạn [${newStage}].`,
          bodyHtml: `<p>Xin chào <strong>${person.displayName}</strong>, NNC xin thông báo cơ hội <strong>${opp.title}</strong> đã chuyển sang giai đoạn <strong>${newStage}</strong>.</p>`,
          status: 'pending',
          attemptCount: 0,
          lastError: null,
          createdAt: new Date().toISOString(),
          sentAt: null
        });
      }
    }

    this.saveState();
    return true;
  }

  // --- INTAKES CRUD ---
  public getIntakes(): Intake[] { return this.intakes; }

  public convertIntakeToOpportunity(intakeId: string, title: string, category: ValueOpportunity['category'], financialVal: number): ValueOpportunity | null {
    const intake = this.intakes.find((i) => i.id === intakeId);
    if (!intake) return null;

    intake.status = 'converted';
    let personId = intake.personId;

    if (!personId) {
      const p = this.addPerson({ displayName: intake.subject.replace('Đề nghị họp ', ''), primaryEmail: 'contact@partner.com' });
      personId = p.id;
    }

    const opp = this.addOpportunity({
      title: title || intake.subject,
      personId,
      category,
      estimatedFinancialValue: financialVal,
      pipelineStageId: 'stage_1_potential'
    });

    intake.linkedEntity = { type: 'opportunity', id: opp.id };
    this.saveState();
    return opp;
  }

  // --- CSV BULK IMPORT ---
  public importCsvContacts(csvText: string): { importedCount: number; duplicateCount: number } {
    const lines = csvText.split('\n').filter((l) => l.trim().length > 0);
    let imported = 0;
    let duplicates = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (i === 0 && line.toLowerCase().includes('name')) continue;
      const parts = line.split(',').map((p) => p.trim().replace(/^"|"$/g, ''));
      if (parts.length >= 1 && parts[0]) {
        const name = parts[0];
        const email = parts[1] || undefined;
        const phone = parts[2] || undefined;
        const org = parts[3] || undefined;

        const normEmail = normalizeStr(email);
        const normPhone = normalizeStr(phone);
        if (normEmail || normPhone) {
          const match = findExistingPerson(this.persons, normEmail, normPhone);
          if (match) {
            duplicates++;
            continue;
          }
        }

        let orgId: string | undefined = undefined;
        if (org) {
          const existingOrg = this.organizations.find((o) => o.normalizedName === normalizeStr(org));
          if (existingOrg) orgId = existingOrg.id;
          else {
            const newOrg = this.addOrganization({ name: org });
            orgId = newOrg.id;
          }
        }

        this.addPerson({ displayName: name, primaryEmail: email, primaryPhone: phone, organizationId: orgId });
        imported++;
      }
    }

    this.saveState();
    return { importedCount: imported, duplicateCount: duplicates };
  }

  // --- ROUTING RULES CRUD ---
  public getRoutingRules(): RoutingRule[] { return this.routingRules; }
  public addRoutingRule(rule: Omit<RoutingRule, 'id'>): RoutingRule {
    const newRule: RoutingRule = { ...rule, id: `rule-${Date.now()}` };
    this.routingRules.push(newRule);
    this.saveState();
    return newRule;
  }

  // --- RISK ALERTS CRUD ---
  public getRiskAlerts(): RiskAlert[] { return this.riskAlerts; }
  public resolveRiskAlert(id: string): boolean {
    const alert = this.riskAlerts.find((r) => r.id === id);
    if (!alert) return false;
    alert.status = 'resolved';
    this.saveState();
    return true;
  }

  // --- COMMUNICATIONS CRUD ---
  public getCommunicationJobs(): CommunicationJob[] { return this.communicationJobs; }
}

export const crmStore = new ProductionCrmStore();

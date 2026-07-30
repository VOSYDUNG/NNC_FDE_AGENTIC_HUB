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

// 3. 4-Column Drag-and-Drop Value Pipeline Initial Opportunities (B19-04 & Value CRM)
export const initialValueOpportunities: ValueOpportunity[] = [
  {
    id: 'opp-01',
    personId: 'person-01',
    organizationId: 'org-01',
    title: 'Hệ thống hóa FDE Personal CRM & Agent OS',
    description: 'Triển khai hệ thống điều hành cá nhân tích hợp Value CRM và Agent Operations cho Võ Sỹ Dũng',
    source: '/dat-lich',
    category: 'AI_OS_DISCOVERY',
    estimatedFinancialValue: 0, // Non-commercial internal R&D
    strategicImpact: 10,
    operationalImpact: 9,
    learningValue: 10,
    riskReduction: 8,
    implementationEffort: 5,
    expectedOutcome: 'Hệ thống Value CRM vận hành hoàn chỉnh với 4 cột pipeline và Agentic runtime',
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
    description: 'Hỗ trợ tự động hóa luân chuyển chuỗi cung ứng dược phẩm tại Bệnh viện Vientiane Central',
    source: '/dat-lich',
    category: 'TECHNICAL_CONSULTATION',
    estimatedFinancialValue: 150000000, // 150M VND estimated contract
    strategicImpact: 9,
    operationalImpact: 9,
    learningValue: 8,
    riskReduction: 7,
    implementationEffort: 6,
    expectedOutcome: 'Báo cáo thử nghiệm khả thi và kế hoạch phân phối dược phẩm tự động',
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
    title: 'Chương trình Đào tạo FDE Agentic Systems cho Đội ngũ R&D',
    description: 'Khóa huấn luyện thực chiến xây dựng AI Agents theo chuẩn NNC AI OS',
    source: '/mua',
    category: 'AGENT_TRAINING',
    estimatedFinancialValue: 50000000,
    strategicImpact: 8,
    operationalImpact: 8,
    learningValue: 9,
    riskReduction: 6,
    implementationEffort: 4,
    expectedOutcome: 'Cấp chứng nhận FDE Agentic Developer cho 10 kĩ sư R&D',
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
    reason: 'Đã hoàn thành duyệt Kế hoạch khôi phục v2.4',
    timestamp: '2026-07-30T14:40:00Z'
  }
];

// 4. Multi-Source Intakes (B19-01)
export const initialIntakes: Intake[] = [
  {
    id: 'intake-101',
    type: 'booking',
    personId: 'person-01',
    source: '/dat-lich',
    subject: 'Đề nghị họp R&D AI Agent Systems',
    body: 'Thảo luận về kiến trúc AI-Native Operations System',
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
    body: 'Cần hỗ trợ kiểm kê tự động xuất nhập tồn dược phẩm',
    status: 'reviewed',
    priority: 'high',
    requestedAt: '2026-07-29T10:30:00Z',
    assignedTo: 'dungvs11102002@gmail.com',
    linkedEntity: { type: 'opportunity', id: 'opp-02' },
    createdAt: '2026-07-29T10:30:00Z'
  }
];

export const initialDuplicateCandidates: DuplicateCandidate[] = [];

// 5. Configurable Routing Rules (B19-03)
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

// 6. Risk Alerts (B19-05 & Risk Sentinel PA-04)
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

// 7. Automated Status Communication Jobs (B19-06 & Communication Agent PA-05)
export const initialCommunicationJobs: CommunicationJob[] = [
  {
    id: 'comm-job-01',
    triggerEvent: 'REQUEST_RECEIVED',
    opportunityId: 'opp-01',
    recipientEmail: 'dungvs11102002@gmail.com',
    recipientName: 'Võ Sỹ Dũng',
    subject: 'Xác nhận tiếp nhận Đề xuất FDE Agentic Value CRM',
    bodyText: 'Xin chào Võ Sỹ Dũng, NNC đã ghi nhận yêu cầu triển khai v2.4.',
    bodyHtml: '<p>Xin chào <strong>Võ Sỹ Dũng</strong>, NNC đã ghi nhận yêu cầu triển khai v2.4.</p>',
    status: 'sent',
    attemptCount: 1,
    lastError: null,
    createdAt: '2026-07-28T09:05:00Z',
    sentAt: '2026-07-28T09:05:05Z'
  }
];

// 8. Product Runtime Agents (Layer 3: PA-01 to PA-06)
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

// 9. Tool Definitions & Side-Effect Policy Engine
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
    requiresHumanApproval: false // Policy auto-approved for urgent risk alerts
  },
  {
    toolId: 'tool_queue_communication',
    name: 'Queue External Email Update',
    description: 'Đưa email cập nhật trạng thái tới khách hàng vào hàng chờ gửi.',
    sideEffectLevel: 'EXTERNAL_COMMUNICATION',
    requiresHumanApproval: true
  }
];

// 10. Agentic Runs, Approval Requests & Evidence Store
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
    boundedSourcesUsed: ['Person-01', 'Opp-01', 'work/05-bai19-gap-matrix.md'],
    planSummary: 'Tạo ma trận khoảng trống Bài 19 Core và cài đặt giao diện điều hành /os',
    toolsExecuted: ['tool_read_context', 'tool_propose_opportunity'],
    approvalsObtained: ['Duyệt Kế hoạch khôi phục v2.4 bởi Võ Sỹ Dũng'],
    outputSummary: 'Đã hoàn thành tích hợp 4 cột Value Pipeline & kho bằng chứng chứng thực',
    status: 'verified_pass',
    capturedAt: '2026-07-30T14:40:00Z'
  }
];

// Helper to normalize strings for contact deduplication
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

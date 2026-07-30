import type { AgentEvidence, AgentGoal, AgentPlan, AgentRun, ApprovalRequest, ProductAgentProfile } from '../types/os';
import {
  initialAgentEvidences,
  initialAgentGoals,
  initialAgentPlans,
  initialAgentRuns,
  initialApprovalRequests,
  initialOrganizations,
  initialPersons,
  initialProductAgentProfiles,
  initialRiskAlerts,
  initialToolDefinitions,
  initialValueOpportunities
} from './osStore';

// Bounded Context Loader
export interface BoundedCrmContext {
  opportunity: typeof initialValueOpportunities[0] | null;
  person: typeof initialPersons[0] | null;
  organization: typeof initialOrganizations[0] | null;
  risks: typeof initialRiskAlerts;
  sourceReferences: string[];
}

export function loadBoundedContext(opportunityId: string): BoundedCrmContext {
  const opp = initialValueOpportunities.find((o) => o.id === opportunityId) || null;
  const person = opp ? initialPersons.find((p) => p.id === opp.personId) || null : null;
  const org = opp && opp.organizationId ? initialOrganizations.find((og) => og.id === opp.organizationId) || null : null;
  const risks = opp ? initialRiskAlerts.filter((r) => r.opportunityId === opp.id) : [];

  const sourceReferences: string[] = [];
  if (opp) sourceReferences.push(`Opportunity:${opp.id} (${opp.title})`);
  if (person) sourceReferences.push(`Person:${person.id} (${person.displayName})`);
  if (org) sourceReferences.push(`Organization:${org.id} (${org.name})`);

  return {
    opportunity: opp,
    person,
    organization: org,
    risks,
    sourceReferences
  };
}

// Agentic Runtime State Manager
export class AgenticRuntimeService {
  private goals: AgentGoal[] = [...initialAgentGoals];
  private plans: AgentPlan[] = [...initialAgentPlans];
  private runs: AgentRun[] = [...initialAgentRuns];
  private approvals: ApprovalRequest[] = [...initialApprovalRequests];
  private evidences: AgentEvidence[] = [...initialAgentEvidences];

  public getProfiles(): ProductAgentProfile[] {
    return initialProductAgentProfiles;
  }

  public getTools(): typeof initialToolDefinitions {
    return initialToolDefinitions;
  }

  public getGoals(): AgentGoal[] {
    return this.goals;
  }

  public getPlans(): AgentPlan[] {
    return this.plans;
  }

  public getRuns(): AgentRun[] {
    return this.runs;
  }

  public getApprovals(): ApprovalRequest[] {
    return this.approvals;
  }

  public getEvidences(): AgentEvidence[] {
    return this.evidences;
  }

  public approveRequest(approvalId: string, reviewerEmail: string): boolean {
    const req = this.approvals.find((a) => a.id === approvalId);
    if (!req) return false;

    req.status = 'approved';
    req.reviewedAt = new Date().toISOString();
    req.reviewedBy = reviewerEmail;

    // Update corresponding run
    const run = this.runs.find((r) => r.id === req.runId);
    if (run) {
      run.status = 'COMPLETED';
      run.completedAt = new Date().toISOString();
      run.observations.push(`Hành động [${req.toolName}] đã được phê duyệt bởi ${reviewerEmail}.`);

      // Generate Evidence
      const goal = this.goals.find((g) => g.id === run.goalId);
      const evidence: AgentEvidence = {
        id: `evi-${Date.now()}`,
        runId: run.id,
        goalId: run.goalId,
        opportunityId: goal ? goal.opportunityId : 'unknown',
        goalStatement: goal ? goal.goalStatement : 'Agentic Action Executed',
        boundedSourcesUsed: ['ValueOpportunity', 'Person360', 'ToolPolicy'],
        planSummary: `Thực thi tool [${req.toolName}] sau phê duyệt`,
        toolsExecuted: [req.toolId],
        approvalsObtained: [`Phê duyệt bởi ${reviewerEmail}`],
        outputSummary: 'Đã hoàn thành chuyển trạng thái và ghi log bằng chứng.',
        status: 'verified_pass',
        capturedAt: new Date().toISOString()
      };
      this.evidences.unshift(evidence);
      run.evidenceId = evidence.id;
    }
    return true;
  }

  public rejectRequest(approvalId: string, reviewerEmail: string): boolean {
    const req = this.approvals.find((a) => a.id === approvalId);
    if (!req) return false;

    req.status = 'rejected';
    req.reviewedAt = new Date().toISOString();
    req.reviewedBy = reviewerEmail;

    const run = this.runs.find((r) => r.id === req.runId);
    if (run) {
      run.status = 'BLOCKED';
      run.observations.push(`Hành động [${req.toolName}] bị từ chối bởi ${reviewerEmail}. Agent dừng an toàn.`);
    }
    return true;
  }
}

export const agenticRuntime = new AgenticRuntimeService();

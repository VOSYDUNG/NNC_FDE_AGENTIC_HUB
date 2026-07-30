import { describe, expect, it } from 'vitest';
import { agenticRuntime } from '../services/agenticRuntime';
import { findExistingPerson, initialPersons, initialValueOpportunities, normalizeStr } from '../services/osStore';

describe('Value CRM & Agentic Layer Test Suite', () => {
  it('normalizes strings correctly for contact deduplication', () => {
    expect(normalizeStr('  DUNGVS11102002@GMAIL.COM  ')).toBe('dungvs11102002@gmail.com');
    expect(normalizeStr(null)).toBe('');
  });

  it('deduplicates incoming contacts by normalized email or phone', () => {
    const match = findExistingPerson(initialPersons, 'DungVS11102002@gmail.com', null);
    expect(match).not.toBeNull();
    expect(match?.id).toBe('person-01');

    const matchPhone = findExistingPerson(initialPersons, null, '0901234567');
    expect(matchPhone).not.toBeNull();
    expect(matchPhone?.displayName).toBe('Võ Sỹ Dũng');
  });

  it('validates 4-Column Drag-and-Drop Value Pipeline initial stage distribution', () => {
    expect(initialValueOpportunities.length).toBeGreaterThan(0);
    const stages = initialValueOpportunities.map((o) => o.pipelineStageId);
    expect(stages).toContain('stage_4_committed');
    expect(stages).toContain('stage_3_proposed');
    expect(stages).toContain('stage_2_clarifying');
  });

  it('executes Layer 3 Agentic Runtime approval and generates evidence', () => {
    const approvals = agenticRuntime.getApprovals();
    expect(approvals.length).toBeGreaterThan(0);
    const targetApproval = approvals[0];

    const result = agenticRuntime.approveRequest(targetApproval.id, 'dungvs11102002@gmail.com');
    expect(result).toBe(true);
    expect(targetApproval.status).toBe('approved');

    const evidences = agenticRuntime.getEvidences();
    expect(evidences.length).toBeGreaterThan(0);
    expect(evidences[0].status).toBe('verified_pass');
  });
});

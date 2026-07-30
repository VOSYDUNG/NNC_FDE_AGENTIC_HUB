import { describe, expect, it } from 'vitest';
import { agenticRuntime } from '../services/agenticRuntime';
import { crmStore, findExistingPerson, initialPersons, initialValueOpportunities, normalizeStr } from '../services/osStore';

describe('Production Value CRM & Agentic Layer Test Suite', () => {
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

  it('executes crmStore CRUD operations for Persons and Value Opportunities', () => {
    const newPerson = crmStore.addPerson({ displayName: 'Test Partner', primaryEmail: 'partner@test.com' });
    expect(newPerson).toBeDefined();
    expect(newPerson.displayName).toBe('Test Partner');

    const newOpp = crmStore.addOpportunity({ title: 'Test Project', personId: newPerson.id, estimatedFinancialValue: 10000000 });
    expect(newOpp).toBeDefined();
    expect(newOpp.title).toBe('Test Project');

    const moveResult = crmStore.moveOpportunityStage(newOpp.id, 'stage_4_committed', 'dungvs11102002@gmail.com', 'Test move');
    expect(moveResult).toBe(true);
    expect(newOpp.pipelineStageId).toBe('stage_4_committed');
  });

  it('parses and imports CSV contact data cleanly', () => {
    const csvData = `Name,Email,Phone,Organization\nAlice Smith,alice@test.com,090888777,Company A\nBob Johnson,bob@test.com,090666555,Company B`;
    const res = crmStore.importCsvContacts(csvData);
    expect(res.importedCount).toBe(2);
    expect(res.duplicateCount).toBe(0);
  });
});

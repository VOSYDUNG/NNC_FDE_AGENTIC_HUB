import { describe, expect, it } from 'vitest';
import { findExistingPerson, initialPersons, normalizeStr } from '../services/osStore';

describe('FDE Personal CRM & Agent OS Logic Tests', () => {
  it('normalizes string correctly', () => {
    expect(normalizeStr('  DungVS11102002@Gmail.com  ')).toBe('dungvs11102002@gmail.com');
  });

  it('deduplicates person by normalized email', () => {
    const match = findExistingPerson(initialPersons, 'DungVS11102002@GMAIL.COM', null);
    expect(match).not.toBeNull();
    expect(match?.id).toBe('person-01');
    expect(match?.displayName).toBe('Võ Sỹ Dũng');
  });

  it('returns null for un-matched email and phone', () => {
    const match = findExistingPerson(initialPersons, 'unknown@domain.com', '0999999999');
    expect(match).toBeNull();
  });
});

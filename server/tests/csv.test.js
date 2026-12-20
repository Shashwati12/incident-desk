import { describe, expect, it } from 'vitest';
import { toCsv } from '../src/utils/csv.js';

// One value as a CSV cell: everything after the header line. The API trims
// what it saves, so some of these cases can only be reached directly.
const cell = (value) => {
  const csv = toCsv([{ header: 'Value', value: () => value }], [{}]);
  return csv.slice(csv.indexOf('\r\n') + 2);
};

describe('CSV cells', () => {
  it('makes text that starts like a formula show as text', () => {
    expect(cell('=1+1')).toBe(`"'=1+1"`);
    expect(cell('  =1+1')).toBe(`"'  =1+1"`);
    expect(cell('\n@SUM(A1)')).toBe(`"'\n@SUM(A1)"`);
    expect(cell('\tvalue')).toBe(`"'\tvalue"`);
    expect(cell('\rvalue')).toBe(`"'\rvalue"`);
    expect(cell('Total = 2+2')).toBe('"Total = 2+2"');
  });

  it('quotes every value and writes missing ones as empty cells', () => {
    expect(cell('Say "hi", then\r\nleave')).toBe('"Say ""hi"", then\r\nleave"');
    expect(cell(null)).toBe('""');
    expect(cell(undefined)).toBe('""');
    expect(cell(42)).toBe('"42"');
  });
});

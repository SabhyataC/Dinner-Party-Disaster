import { describe, expect, it } from 'vitest';
import { dailyId, previousDay } from './daily';

describe('dailyId', () => {
    it('uses the UTC date', () => {
        expect(dailyId(new Date('2026-12-05T23:59:59Z'))).toBe('2026-12-05');
        expect(dailyId(new Date('2026-12-06T00:00:00Z'))).toBe('2026-12-06');
    });

    it('finds the previous day across month and year ends', () => {
        expect(previousDay('2026-12-05')).toBe('2026-12-04');
        expect(previousDay('2026-03-01')).toBe('2026-02-28');
        expect(previousDay('2027-01-01')).toBe('2026-12-31');
    });
});

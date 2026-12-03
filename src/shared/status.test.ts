import { describe, it, expect } from 'vitest';
import { seatingStatus } from './status';
import { emptySeating } from './placement';
import { GUESTS } from './data/guests';

const ids = GUESTS.map((g) => g.id);

describe('seatingStatus', () => {
    it('empty table is incomplete', () => {
        const r = seatingStatus(emptySeating());
        expect(r.state).toBe('incomplete');
        expect(r.canServe).toBe(false);
        expect(r.message).toMatch(/6 guests/);
    });

    it('five seated says one guest', () => {
        const s = [...ids];
        s[5] = null as unknown as string;
        const r = seatingStatus(s);
        expect(r.canServe).toBe(false);
        expect(r.message).toMatch(/1 guest still/);
    });

    it('full table of six different guests is ready', () => {
        const r = seatingStatus(ids);
        expect(r.state).toBe('ready');
        expect(r.canServe).toBe(true);
    });

    it('duplicate guest is invalid', () => {
        const r = seatingStatus([ids[0]!, ids[0]!, ids[2]!, ids[3]!, ids[4]!, ids[5]!]);
        expect(r.state).toBe('invalid');
        expect(r.canServe).toBe(false);
    });

    it('unknown guest id is invalid', () => {
        const r = seatingStatus([...ids.slice(0, 5), 'ghost']);
        expect(r.state).toBe('invalid');
    });

    it('wrong seat count is invalid', () => {
        expect(seatingStatus(ids.slice(0, 4)).state).toBe('invalid');
    });
});
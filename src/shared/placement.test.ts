import { describe, it, expect } from 'vitest';
import {
    emptySeating, isComplete, placeGuest,
    neighbourIds, oppositeId, isValid, serialize, deserialize, unseatGuest
} from './placement';

describe('placement', () => {
    it('starts empty and incomplete', () => {
        expect(emptySeating()).toEqual([null, null, null, null, null, null]);
        expect(isComplete(emptySeating())).toBe(false);
    });

    it('places a guest in an empty seat', () => {
        expect(placeGuest(emptySeating(), 'pip', 2)[2]).toBe('pip');
    });

    it('moves an already seated guest', () => {
        const s = placeGuest(placeGuest(emptySeating(), 'pip', 2), 'pip', 4);
        expect(s[2]).toBeNull();
        expect(s[4]).toBe('pip');
    });

    it('swaps two seated guests', () => {
        let s = placeGuest(emptySeating(), 'pip', 0);
        s = placeGuest(s, 'benny', 1);
        s = placeGuest(s, 'pip', 1);
        expect(s[0]).toBe('benny');
        expect(s[1]).toBe('pip');
    });

    it('unseats the occupant when an unseated guest takes the seat', () => {
        let s = placeGuest(emptySeating(), 'pip', 0);
        s = placeGuest(s, 'roxie', 0);
        expect(s[0]).toBe('roxie');
        expect(s).not.toContain('pip');
    });

    it('is complete only when all six seats are filled', () => {
        let s = emptySeating();
        ['a', 'b', 'c', 'd', 'e'].forEach((g, i) => (s = placeGuest(s, g, i)));
        expect(isComplete(s)).toBe(false);
        s = placeGuest(s, 'f', 5);
        expect(isComplete(s)).toBe(true);
    });
});

describe('seating queries', () => {
    const s = ['marigold', 'unit7', 'victor', 'benny', 'roxie', 'pip'];
    it('neighbours wrap around', () => {
        expect(neighbourIds(s, 'marigold').sort()).toEqual(['pip', 'unit7']);
    });
    it('opposite', () => {
        expect(oppositeId(s, 'marigold')).toBe('benny');
    });
    it('detects duplicates and incompleteness', () => {
        expect(isValid(s)).toBe(true);
        expect(isValid(['a', 'a', 'b', 'c', 'd', 'e'])).toBe(false);
        expect(isValid(emptySeating())).toBe(false);
    });
    it('serialize round trip', () => {
        expect(deserialize(serialize(s))).toEqual(s);
        expect(deserialize('garbage')).toEqual(emptySeating());
    });
});

describe('unseatGuest', () => {
    it('empties the guest seat and leaves the others alone', () => {
        const s = placeGuest(placeGuest(emptySeating(), 'a', 0), 'b', 1);
        expect(unseatGuest(s, 'a')).toEqual([null, 'b', null, null, null, null]);
    });
    it('does nothing for an unseated guest', () => {
        expect(unseatGuest(emptySeating(), 'a')).toEqual(emptySeating());
    });
});
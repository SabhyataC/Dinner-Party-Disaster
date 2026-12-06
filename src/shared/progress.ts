import { previousDay } from './daily';
import type { Seating } from './placement';
import { seatingStatus } from './status';
import { SEAT_COUNT } from './table';
import { MAX_HINTS } from './hints';

// One saved serving. The seating is kept so the player can pick up where they left off.
export type StoredServing = {
    serving: number;
    total: number;
    caption: string;
    seating: Seating;
    secrets: string[];
};

export type DayProgress = {
    servings: StoredServing[];
    discovered: string[];
    hintsUsed: number;
};

export type PlayerStats = {
    streak: number;
    bestStreak: number;
    best: number;       // best single-dinner score ever
    played: number;     // days played
    lastPlayed: string | null;
};

// Totals for everyone playing today's dinner
export type CommunityStats = {
    players: number;
    servings: number;
    averageScore: number;   // average over all servings, rounded
    perfect: number;        // perfect tables served
};
export const EMPTY_COMMUNITY: CommunityStats = { players: 0, servings: 0, averageScore: 0, perfect: 0 };

export type BoardEntry = { rank: number; username: string; score: number };
export type Board = { top: BoardEntry[]; me: BoardEntry | null };

export const EMPTY_PROGRESS: DayProgress = { servings: [], discovered: [], hintsUsed: 0 };
export const EMPTY_STATS: PlayerStats = { streak: 0, bestStreak: 0, best: 0, played: 0, lastPlayed: null };

const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

// Untrusted input (request bodies) or stored JSON: returns null unless it is a table that can be served.
export function parseSeating(v: unknown): Seating | null {
    if (!Array.isArray(v) || v.length !== SEAT_COUNT) return null;
    if (!v.every((x) => x === null || typeof x === 'string')) return null;
    const seating: Seating = v.map((x) => (typeof x === 'string' ? x : null));
    return seatingStatus(seating).canServe ? seating : null;
}

export function isStoredServing(v: unknown): v is StoredServing {
    return (
        isObject(v) &&
        typeof v.serving === 'number' &&
        typeof v.total === 'number' &&
        typeof v.caption === 'string' &&
        isStringArray(v.secrets) &&
        Array.isArray(v.seating)
    );
}

export function parseServing(raw: string | undefined): StoredServing | null {
    if (!raw) return null;
    try {
        const v: unknown = JSON.parse(raw);
        return isStoredServing(v) ? v : null;
    } catch {
        return null;
    }
}

// Hints sent by the client: only known shapes and sizes are kept.
export function parseHints(v: unknown): { discovered: string[]; hintsUsed: number } | null {
    if (!isObject(v) || !isStringArray(v.discovered) || typeof v.hintsUsed !== 'number') return null;
    if (v.discovered.length > 12 || !Number.isInteger(v.hintsUsed)) return null;
    if (v.hintsUsed < 0 || v.hintsUsed > MAX_HINTS) return null;
    return { discovered: v.discovered, hintsUsed: v.hintsUsed };
}

export function parseStats(raw: string | undefined): PlayerStats {
    if (!raw) return EMPTY_STATS;
    try {
        const v: unknown = JSON.parse(raw);
        if (
            isObject(v) &&
            typeof v.streak === 'number' &&
            typeof v.bestStreak === 'number' &&
            typeof v.best === 'number' &&
            typeof v.played === 'number' &&
            (v.lastPlayed === null || typeof v.lastPlayed === 'string')
        ) {
            return { streak: v.streak, bestStreak: v.bestStreak, best: v.best, played: v.played, lastPlayed: v.lastPlayed };
        }
    } catch {
        // fall through to the empty stats
    }
    return EMPTY_STATS;
}

// Playing again on the same day never changes the streak. Missing a day resets it to 1.
export function nextStats(prev: PlayerStats, today: string, score: number): PlayerStats {
    const sameDay = prev.lastPlayed === today;
    const streak = sameDay ? prev.streak : prev.lastPlayed === previousDay(today) ? prev.streak + 1 : 1;
    return {
        streak,
        bestStreak: Math.max(prev.bestStreak, streak),
        best: Math.max(prev.best, score),
        played: sameDay ? prev.played : prev.played + 1,
        lastPlayed: today,
    };
}

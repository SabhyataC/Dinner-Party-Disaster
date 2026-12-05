import { GUESTS } from './data/guests';
import type { Guest, GuestRule, RuleType } from './types';

// Every day has its own table. The guests and their secrets stay the same, but who needs
// whom beside, across or away changes. Each puzzle is checked by the solver in puzzles.test.ts.
export type Puzzle = { id: string; index: number; title: string; guests: readonly Guest[] };

type Spec = Record<string, { hard: [RuleType, string]; soft: [RuleType, string] }>;

// Phrases that read like the guest, two per rule type. {T} is the other guest's name.
const TEXT: Record<string, Record<RuleType, [string, string]>> = {
    marigold: {
        mustNextTo: ['Needs {T} at her side to survive the toasts.', 'Cannot face the speeches without {T} to hold on to.'],
        mustNotNextTo: ['Cannot bear {T} beside her.', 'Will faint if {T} so much as brushes her sleeve.'],
        mustOpposite: ['Must see {T} across the table to aim her sighs.', 'Insists on {T} opposite, in full view of her tears.'],
        prefersNextTo: ['Loves fussing over {T}.', 'Wants {T} close enough to pinch the cheeks of.'],
        prefersOpposite: ['Likes {T} across from her, to sigh at.', 'Prefers {T} opposite, to gaze at wistfully.'],
    },
    victor: {
        mustNextTo: ['Wants {T} close to keep score.', 'Needs {T} beside him to watch every move.'],
        mustNotNextTo: ['Refuses to sit by {T}, who always beats him at trivia.', 'Will not be seated beside {T}. Too much competition.'],
        mustOpposite: ['Must face {T}, the only one he cannot beat at trivia.', 'Needs {T} across the table for a proper rivalry.'],
        prefersNextTo: ['Enjoys a polite audience in {T}.', 'Likes {T} close by to hear his boasts.'],
        prefersOpposite: ['Likes {T} opposite, a worthy opponent to stare down.', 'Prefers {T} across the table, to gloat at.'],
    },
    pip: {
        mustNextTo: ['Is calm only when {T} sits beside them.', 'Needs {T} at their elbow to keep the nerves down.'],
        mustNotNextTo: ['Panics if {T} sits beside them.', 'Cannot concentrate with {T} at their elbow.'],
        mustOpposite: ['Needs {T} across the table, close enough to wave to.', 'Must see {T} across the table to feel safe.'],
        prefersNextTo: ['Would happily whisper facts to {T}.', 'Likes explaining things to {T}.'],
        prefersOpposite: ['Likes {T} across the table, within polite staring distance.', 'Prefers {T} opposite, for easy eye contact.'],
    },
    unit7: {
        mustNextTo: ['Is programmed to assist {T} and must sit beside them.', 'Requires {T} within reach for courtesy protocols.'],
        mustNotNextTo: ['Finds {T} too unpredictable to sit beside.', 'Its sarcasm detector overloads whenever {T} is close.'],
        mustOpposite: ['Must face {T} for correct eye-contact protocol.', 'Needs {T} across the table to run its etiquette routines.'],
        prefersNextTo: ['Enjoys practising small talk with {T}.', 'Would like {T} nearby to compliment.'],
        prefersOpposite: ['Prefers {T} opposite for ideal conversation geometry.', 'Likes {T} across the table, at a polite distance.'],
    },
    benny: {
        mustNextTo: ['Needs {T} beside them to share the breadbasket.', 'Must sit next to {T}, who passes the good dishes.'],
        mustNotNextTo: ['Will not sit by {T}, who always steals bites.', 'Keeps {T} away from their plate. The last wedding was a disaster.'],
        mustOpposite: ['Must face {T} to talk across the dessert.', 'Needs {T} opposite, with the cake in clear view of both.'],
        prefersNextTo: ['Loves swapping bites with {T}.', 'Would like {T} close, for taste comparisons.'],
        prefersOpposite: ['Likes {T} opposite, safely out of fork range.', 'Prefers {T} across the table, to talk food over the candles.'],
    },
    roxie: {
        mustNextTo: ['Must sit by {T} to hear the real story.', 'Needs {T} close enough for whispering.'],
        mustNotNextTo: ['Cannot sit beside {T}, who knows too much.', 'Will not be next to {T}, who overhears everything.'],
        mustOpposite: ['Must have {T} across the table to watch every reaction.', 'Needs {T} opposite, in perfect view of the gossip.'],
        prefersNextTo: ['Loves a whisper with {T}.', 'Wants {T} close for trading secrets.'],
        prefersOpposite: ['Likes {T} across the table, to catch their expressions.', 'Prefers {T} opposite, easy to eavesdrop on.'],
    },
};

const HINT: Record<RuleType, string> = {
    mustNextTo: '{O} needs {T} right beside them.',
    mustNotNextTo: '{O} wants {T} kept well away.',
    mustOpposite: '{O} needs {T} straight across the table.',
    prefersNextTo: '{O} would enjoy {T} nearby.',
    prefersOpposite: '{O} would like {T} across from them.',
};

const nameOf = (id: string) => GUESTS.find((g) => g.id === id)?.name ?? id;
const fill = (t: string, owner: string, target: string) =>
    t.replace('{T}', nameOf(target)).replace('{O}', nameOf(owner));

function rulesFor(g: Guest, spec: Spec, variant: number): GuestRule[] {
    const s = spec[g.id];
    if (!s) return g.rules;
    const make = (n: number, hard: boolean, [type, target]: [RuleType, string]): GuestRule => ({
        id: `${g.id}-${n}`,
        owner: g.id,
        type,
        target,
        hard,
        weight: hard ? 30 : 10,
        description: fill(TEXT[g.id]![type][variant % 2]!, g.id, target),
        hint: fill(HINT[type], g.id, target),
    });
    return [make(1, true, s.hard), make(2, false, s.soft)];
}

const VARIANTS: { title: string; spec: Spec }[] = [
    {
        title: 'The Rehearsal Dinner',
        spec: {
            marigold: { hard: ['mustNotNextTo', 'roxie'], soft: ['prefersOpposite', 'pip'] },
            victor: { hard: ['mustNextTo', 'benny'], soft: ['prefersNextTo', 'pip'] },
            pip: { hard: ['mustNotNextTo', 'benny'], soft: ['prefersNextTo', 'roxie'] },
            unit7: { hard: ['mustOpposite', 'victor'], soft: ['prefersNextTo', 'marigold'] },
            benny: { hard: ['mustNotNextTo', 'unit7'], soft: ['prefersOpposite', 'roxie'] },
            roxie: { hard: ['mustNotNextTo', 'victor'], soft: ['prefersNextTo', 'unit7'] },
        },
    },
    {
        title: 'The Reception Line',
        spec: {
            marigold: { hard: ['mustNotNextTo', 'pip'], soft: ['prefersOpposite', 'unit7'] },
            victor: { hard: ['mustNotNextTo', 'pip'], soft: ['prefersNextTo', 'benny'] },
            pip: { hard: ['mustNextTo', 'roxie'], soft: ['prefersNextTo', 'unit7'] },
            unit7: { hard: ['mustNotNextTo', 'benny'], soft: ['prefersNextTo', 'victor'] },
            benny: { hard: ['mustNotNextTo', 'roxie'], soft: ['prefersOpposite', 'pip'] },
            roxie: { hard: ['mustOpposite', 'victor'], soft: ['prefersNextTo', 'marigold'] },
        },
    },
    {
        title: 'The Cake-Cutting Crisis',
        spec: {
            marigold: { hard: ['mustNotNextTo', 'victor'], soft: ['prefersNextTo', 'unit7'] },
            victor: { hard: ['mustNextTo', 'unit7'], soft: ['prefersNextTo', 'pip'] },
            pip: { hard: ['mustOpposite', 'marigold'], soft: ['prefersNextTo', 'roxie'] },
            unit7: { hard: ['mustNotNextTo', 'benny'], soft: ['prefersOpposite', 'roxie'] },
            benny: { hard: ['mustOpposite', 'victor'], soft: ['prefersNextTo', 'marigold'] },
            roxie: { hard: ['mustNotNextTo', 'marigold'], soft: ['prefersNextTo', 'benny'] },
        },
    },
    {
        title: 'The Morning-After Brunch',
        spec: {
            marigold: { hard: ['mustNotNextTo', 'victor'], soft: ['prefersOpposite', 'benny'] },
            victor: { hard: ['mustNextTo', 'unit7'], soft: ['prefersNextTo', 'benny'] },
            pip: { hard: ['mustOpposite', 'unit7'], soft: ['prefersNextTo', 'roxie'] },
            unit7: { hard: ['mustNotNextTo', 'benny'], soft: ['prefersNextTo', 'marigold'] },
            benny: { hard: ['mustNotNextTo', 'roxie'], soft: ['prefersNextTo', 'pip'] },
            roxie: { hard: ['mustOpposite', 'victor'], soft: ['prefersNextTo', 'marigold'] },
        },
    },
    {
        title: 'The Vow Renewal',
        spec: {
            marigold: { hard: ['mustNextTo', 'victor'], soft: ['prefersOpposite', 'benny'] },
            victor: { hard: ['mustNotNextTo', 'pip'], soft: ['prefersOpposite', 'roxie'] },
            pip: { hard: ['mustOpposite', 'unit7'], soft: ['prefersNextTo', 'marigold'] },
            unit7: { hard: ['mustNotNextTo', 'roxie'], soft: ['prefersNextTo', 'benny'] },
            benny: { hard: ['mustNotNextTo', 'pip'], soft: ['prefersNextTo', 'roxie'] },
            roxie: { hard: ['mustNotNextTo', 'marigold'], soft: ['prefersNextTo', 'pip'] },
        },
    },
    {
        title: 'The Bouquet Brawl',
        spec: {
            marigold: { hard: ['mustNotNextTo', 'roxie'], soft: ['prefersOpposite', 'pip'] },
            victor: { hard: ['mustNotNextTo', 'pip'], soft: ['prefersNextTo', 'marigold'] },
            pip: { hard: ['mustNextTo', 'unit7'], soft: ['prefersNextTo', 'roxie'] },
            unit7: { hard: ['mustNotNextTo', 'roxie'], soft: ['prefersNextTo', 'victor'] },
            benny: { hard: ['mustOpposite', 'unit7'], soft: ['prefersNextTo', 'marigold'] },
            roxie: { hard: ['mustOpposite', 'victor'], soft: ['prefersNextTo', 'benny'] },
        },
    },
];

export const PUZZLE_COUNT = VARIANTS.length + 1;

const cache = new Map<number, Puzzle>();

export function puzzleAt(index: number, id: string): Puzzle {
    const i = ((index % PUZZLE_COUNT) + PUZZLE_COUNT) % PUZZLE_COUNT;
    const hit = cache.get(i);
    if (hit) return { ...hit, id };
    const v = VARIANTS[i - 1];
    const puzzle: Puzzle = v
        ? { id, index: i, title: v.title, guests: GUESTS.map((g) => ({ ...g, rules: rulesFor(g, v.spec, i) })) }
        : { id, index: 0, title: 'The Wedding From Hell', guests: GUESTS };
    cache.set(i, puzzle);
    return puzzle;
}

// The same day always gives the same puzzle, and a week visits all of them.
export function puzzleFor(day: string): Puzzle {
    const days = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
    return puzzleAt(Number.isFinite(days) ? days : 0, day);
}

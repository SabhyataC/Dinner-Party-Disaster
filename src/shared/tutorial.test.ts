import { describe, expect, it } from 'vitest';
import { FIRST_STEP, STEPS, stepInfo, stepNumber, tutorialReduce, type TutorialEvent, type TutorialStep } from './tutorial';

const run = (events: TutorialEvent[], from: TutorialStep | null = FIRST_STEP) =>
    events.reduce<TutorialStep | null>(tutorialReduce, from);

describe('tutorial (6.8)', () => {
    it('follows the checklist order', () => {
        expect(STEPS.map((s) => s.id)).toEqual(['meet', 'seat', 'reaction', 'web', 'hint', 'table', 'serve', 'dinner', 'results']);
        expect(FIRST_STEP).toBe('meet');
        expect(stepNumber('results')).toBe(STEPS.length);
    });

    it('covers everything a new player must know', () => {
        const all = STEPS.map((s) => `${s.title} ${s.text}`).join(' ').toLowerCase();
        for (const word of ['guests', 'seat', 'next to', 'lines', 'reaction', 'hint', 'serve', 'servings', 'score', 'replay', 'share', 'rule']) {
            expect(all).toContain(word);
        }
        for (const s of STEPS) {
            expect(s.title.length).toBeGreaterThan(3);
            expect(s.text.length).toBeGreaterThan(20);
        }
    });

    it('moves forward as the player plays through the whole game', () => {
        let step: TutorialStep | null = FIRST_STEP;
        const path: [TutorialEvent, TutorialStep | null][] = [
            ['select', 'seat'],
            ['seat', 'reaction'],
            ['next', 'web'],
            ['web', 'hint'],
            ['hint', 'table'],
            ['full', 'serve'],
            ['serve', 'dinner'],
            ['finish', 'results'],
            ['done', null],
        ];
        for (const [event, expected] of path) {
            step = tutorialReduce(step, event);
            expect(step).toBe(expected);
        }
    });

    it('lets Next skip the explaining steps but never the doing steps', () => {
        expect(run(['next'], 'reaction')).toBe('web');
        expect(run(['next'], 'web')).toBe('hint');
        expect(run(['next'], 'hint')).toBe('table');
        for (const s of ['meet', 'seat', 'table', 'serve', 'dinner'] as const) expect(run(['next'], s)).toBe(s);
        expect(run(['next'], 'results')).toBe('results');
    });

    it('catches up when the player is ahead of the tutorial', () => {
        expect(run(['seat'], 'meet')).toBe('reaction');          // seated without opening a guest
        expect(run(['full'], 'meet')).toBe('serve');             // filled the table straight away
        expect(run(['full'], 'hint')).toBe('serve');
        expect(run(['serve'], 'table')).toBe('dinner');
        expect(run(['hint'], 'web')).toBe('table');              // used a hint before tapping a line
    });

    it('ignores events that do not belong to the step', () => {
        expect(run(['finish'], 'meet')).toBe('meet');
        expect(run(['select'], 'hint')).toBe('hint');
        expect(run(['done'], 'dinner')).toBe('dinner');
        expect(run(['web'], 'meet')).toBe('meet');
    });

    it('stays finished once skipped or done', () => {
        const events: TutorialEvent[] = ['select', 'seat', 'next', 'web', 'hint', 'full', 'serve', 'finish', 'done'];
        for (const e of events) expect(tutorialReduce(null, e)).toBeNull();
    });

    it('has a single place to read step info', () => {
        expect(stepInfo('hint').manual).toBe(true);
        expect(stepInfo('table').manual).toBe(false);
    });
});

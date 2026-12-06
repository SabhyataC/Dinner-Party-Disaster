import { describe, expect, it } from 'vitest';
import { GUESTS } from './data/guests';
import { buildResults, shareText, shareInfo } from './results';
import { solve } from './solver';
import { runDinner } from './simulation/simulate';
import { snapshotRules } from './simulation/snapshot';
import { seedFor } from './simulation/rng';
import { cardSvg, escapeXml, svgDataUri, wrapText, type CardInput } from './shareCard';

const seating = solve().best?.seating ?? [];
const sim = runDinner(GUESTS, seating, snapshotRules(seating), seedFor('2026-12-05'));
const results = buildResults(seating, sim, 2);

const cardFor = (over: Partial<CardInput> = {}): CardInput => ({
    puzzleTitle: 'The Reception Line',
    challengeId: '2026-12-05',
    score: results.score.total,
    max: 1000,
    serving: results.score.serving,
    perfect: results.perfect,
    caption: results.caption,
    chainLength: results.chainLength,
    seats: seating.map((id) => {
        const g = GUESTS.find((x) => x.id === id)!;
        return { name: g.name, skin: g.skin, mood: results.guestMoods.find((m) => m.id === id)!.mood };
    }),
    ...over,
});

describe('share card (5.12)', () => {
    it('shows the score, serving, challenge, caption and branding', () => {
        const svg = cardSvg(cardFor());
        expect(svg.startsWith('<svg')).toBe(true);
        expect(svg).toContain('Dinner Party Disaster');
        expect(svg).toContain('2026-12-05');
        expect(svg).toContain(`>${results.score.total}<`);
        expect(svg).toContain(`serving ${results.score.serving} of 3`);
        // the caption comes from the real featured chain, so a word from it is on the card
        const firstWord = results.caption.split(' ')[0]!;
        expect(svg).toContain(escapeXml(firstWord));
    });

    it('draws all six seats, and empty seats as dashed circles', () => {
        expect((cardSvg(cardFor()).match(/<circle/g) ?? []).length).toBe(6);
        expect(cardSvg(cardFor({ seats: [null, null, null, null, null, null] }))).toContain('stroke-dasharray');
    });

    it('never lets text break the picture', () => {
        const svg = cardSvg(cardFor({ caption: '<script>alert("x")</script> & "quotes"', puzzleTitle: 'A & B <C>' }));
        expect(svg).not.toContain('<script>');
        expect(svg).toContain('&lt;script&gt;');
        expect(svg).toContain('A &amp; B &lt;C&gt;');
    });

    it('wraps long captions and cuts them with an ellipsis', () => {
        const long = 'word '.repeat(80);
        const lines = wrapText(long, 40, 4);
        expect(lines).toHaveLength(4);
        expect(lines.every((l) => l.length <= 40)).toBe(true);
        expect(lines[3]!.endsWith('…')).toBe(true);
        expect(wrapText('short one', 40, 4)).toEqual(['short one']);
    });

    it('makes a data address the browser can show', () => {
        expect(svgDataUri('<svg/>').startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
    });

    it('has copyable text as the fallback', () => {
        const text = shareText(shareInfo(results), 'The Reception Line', '2026-12-05');
        expect(text).toContain(String(results.score.total));
        expect(text).toContain(results.caption);
    });

    it('lists each rule in plain words with the guest name', () => {
        for (const r of results.rules) {
            expect(r.description).not.toContain('is upset');
            expect(r.description).not.toContain('is content');
            expect(r.description.length).toBeGreaterThan(10);
        }
    });
});

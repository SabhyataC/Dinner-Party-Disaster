import { seatPosition } from './table';

// The share card is drawn as an SVG string, so it can be previewed, copied as an image, or checked in tests.
export type CardSeat = { name: string; skin: string; mood: number };

export type CardInput = {
    puzzleTitle: string;
    challengeId: string;
    score: number;
    max: number;
    serving: number;
    perfect: boolean;
    caption: string;
    chainLength: number;
    seats: readonly (CardSeat | null)[];
};

export const CARD_WIDTH = 540;
export const CARD_HEIGHT = 760;

export const escapeXml = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// Breaks text into lines of at most maxChars, at most maxLines lines. Adds "…" if it had to cut.
export function wrapText(text: string, maxChars: number, maxLines: number): string[] {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let cur = '';
    let i = 0;
    for (; i < words.length; i++) {
        const w = words[i]!;
        if (cur && (cur + ' ' + w).length > maxChars) {
            if (lines.length === maxLines - 1) break;
            lines.push(cur);
            cur = w;
        } else {
            cur = cur ? `${cur} ${w}` : w;
        }
    }
    if (cur) lines.push(i < words.length ? `${cur.slice(0, Math.max(maxChars - 1, 1)).trimEnd()}…` : cur);
    return lines.slice(0, maxLines);
}

const moodRing = (m: number) => (m >= 60 ? '#5f8f4e' : m >= 35 ? '#c9a24e' : '#b5483a');
const INK = '#2b1d16';

export function cardSvg(c: CardInput): string {
    const cx = 270;
    const cy = 262;
    const seats = c.seats
        .map((s, i) => {
            const p = seatPosition(i);
            const x = Math.round(cx + p.x * 122);
            const y = Math.round(cy + p.y * 122);
            if (!s) {
                return `<circle cx="${x}" cy="${y}" r="34" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="6 6"/>`;
            }
            const initial = escapeXml(s.name.charAt(0).toUpperCase());
            return [
                `<circle cx="${x}" cy="${y}" r="34" fill="${escapeXml(s.skin)}" stroke="${moodRing(s.mood)}" stroke-width="6"/>`,
                `<text x="${x}" y="${y + 9}" text-anchor="middle" font-family="Georgia, serif" font-size="26" font-weight="700" fill="${INK}">${initial}</text>`,
                `<text x="${x}" y="${y + 56}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" fill="${INK}">${escapeXml(s.name.split(' ').pop() ?? s.name)}</text>`,
            ].join('');
        })
        .join('');

    const caption = wrapText(c.caption, 40, 4)
        .map((l, i) => `<text x="270" y="${632 + i * 24}" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-style="italic" fill="${INK}">${escapeXml(l)}</text>`)
        .join('');

    return [
        `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}">`,
        `<rect width="${CARD_WIDTH}" height="${CARD_HEIGHT}" fill="#f5ead8"/>`,
        `<rect x="10" y="10" width="${CARD_WIDTH - 20}" height="${CARD_HEIGHT - 20}" rx="22" fill="none" stroke="#6e1f2e" stroke-width="6"/>`,
        `<text x="270" y="62" text-anchor="middle" font-family="Georgia, serif" font-size="34" font-weight="700" fill="#6e1f2e">Dinner Party Disaster</text>`,
        `<text x="270" y="90" text-anchor="middle" font-family="system-ui, sans-serif" font-size="15" fill="${INK}">${escapeXml(c.puzzleTitle)} · ${escapeXml(c.challengeId)}</text>`,
        `<polygon points="${cx - 32},${cy - 56} ${cx + 32},${cy - 56} ${cx + 64},${cy} ${cx + 32},${cy + 56} ${cx - 32},${cy + 56} ${cx - 64},${cy}" fill="#3a2519"/>`,
        `<text x="${cx}" y="${cy + 10}" text-anchor="middle" font-size="30">🕯️</text>`,
        seats,
        `<text x="270" y="548" text-anchor="middle" font-family="Georgia, serif" font-size="64" font-weight="700" fill="#6e1f2e">${c.score}</text>`,
        `<text x="270" y="578" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" fill="${INK}">out of ${c.max} · serving ${c.serving} of 3${c.perfect ? ' · perfect table ✨' : ''}</text>`,
        caption,
        `<text x="270" y="734" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" fill="#6e1f2e">A ${c.chainLength}-event disaster. Can you seat them better?</text>`,
        `</svg>`,
    ].join('');
}

export const svgDataUri = (svg: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

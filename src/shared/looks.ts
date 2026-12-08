// How each guest is drawn. The art lives in the client; this file only holds the choices,
// so a test can check that every guest has a complete look.
export type HairStyle = 'bun' | 'slick' | 'bowl' | 'messy' | 'curly' | 'none';
export type Top = 'dress' | 'suit' | 'vest' | 'tee' | 'jacket' | 'robot';
export type Accessory =
    | 'pearls' | 'earrings' | 'monocle' | 'glasses' | 'mustache' | 'bowtie'
    | 'antenna' | 'napkin' | 'camera' | 'stubble';

export type Look = {
    hair: string;
    hairStyle: HairStyle;
    top: Top;
    outfit: string;
    outfit2: string;       // collar, shirt or trim
    accessories: Accessory[];
};

export const LOOKS: Record<string, Look> = {
    marigold: { hair: '#c8c8d8', hairStyle: 'bun', top: 'dress', outfit: '#8a2f6a', outfit2: '#e9c46a', accessories: ['pearls', 'earrings'] },
    victor: { hair: '#26263a', hairStyle: 'slick', top: 'suit', outfit: '#2d3a5e', outfit2: '#fbf6ea', accessories: ['monocle', 'mustache', 'bowtie'] },
    pip: { hair: '#7a4a24', hairStyle: 'bowl', top: 'vest', outfit: '#3f7d6b', outfit2: '#fbf6ea', accessories: ['glasses', 'bowtie'] },
    unit7: { hair: '#7f8fa0', hairStyle: 'none', top: 'robot', outfit: '#5b6d7e', outfit2: '#d9e6f2', accessories: ['antenna'] },
    benny: { hair: '#3b2417', hairStyle: 'messy', top: 'tee', outfit: '#d9782b', outfit2: '#fbf6ea', accessories: ['napkin', 'stubble'] },
    roxie: { hair: '#5a2a7a', hairStyle: 'curly', top: 'jacket', outfit: '#2c2c34', outfit2: '#c9a24e', accessories: ['camera', 'earrings'] },
};

// Used for any guest without a look of their own.
export const DEFAULT_LOOK: Look = { hair: '#4a3426', hairStyle: 'slick', top: 'tee', outfit: '#6e1f2e', outfit2: '#fbf6ea', accessories: [] };

export const lookFor = (guestId: string): Look => LOOKS[guestId] ?? DEFAULT_LOOK;

const clamp = (n: number) => Math.min(255, Math.max(0, Math.round(n)));

// Lightens (amount > 0) or darkens (amount < 0) a #rrggbb colour. Used for shading faces.
export function shade(hex: string, amount: number): string {
    const m = /^#([0-9a-f]{6})$/i.exec(hex);
    if (!m) return hex;
    const n = parseInt(m[1]!, 16);
    const mix = (c: number) => clamp(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount));
    const r = mix((n >> 16) & 255);
    const g = mix((n >> 8) & 255);
    const b = mix(n & 255);
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

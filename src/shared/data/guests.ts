import type { Guest } from '../types';

// Bios are placeholders. Traits and hidden rules come on Day 2.
export const GUESTS: Guest[] = [
  { id: 'marigold', name: 'Madame Marigold', bio: "The bride's grand aunt. Loves a dramatic toast.", traits: ['dramatic', 'loud'], skin: '#f1c9a5' },
  { id: 'victor', name: 'Victor Vane', bio: "A smooth-talking rival of the groom's family.", traits: ['charming', 'vain'], skin: '#d9d2e9' },
  { id: 'pip', name: 'Pip', bio: 'The ring bearer, age uncertain. Always hungry.', traits: ['hungry', 'nosy'], skin: '#f6d7a7' },
  { id: 'unit7', name: 'Unit-7', bio: 'A catering robot that stayed for dinner.', traits: ['literal', 'polite'], skin: '#b8c7d6' },
  { id: 'benny', name: 'Benny', bio: "The groom's best friend. Has not stopped talking.", traits: ['talkative', 'clumsy'], skin: '#c68e63' },
  { id: 'roxie', name: 'Roxie', bio: 'The photographer. Hates small talk.', traits: ['blunt', 'secretive'], skin: '#a9d4a0' },
];
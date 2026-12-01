export const EXPRESSIONS = [
    'neutral',
    'happy',
    'angry',
    'confused',
    'surprised',
    'embarrassed',
] as const;

export type Expression = (typeof EXPRESSIONS)[number];

export type Guest = {
    id: string;
    name: string;
    bio: string;
    traits: string[];
    skin: string;
};
export const EXPRESSIONS = [
    'neutral',
    'happy',
    'angry',
    'confused',
    'surprised',
    'embarrassed',
] as const;

export type Expression = (typeof EXPRESSIONS)[number];

export type RuleType =
  | 'mustNextTo' | 'mustNotNextTo' | 'mustOpposite'
  | 'prefersNextTo' | 'prefersOpposite';

export type GuestRule = {
    id: string;          // e.g. 'marigold-1'
    owner: string;       // guest id
    type: RuleType;
    target: string;      // guest id
    hard: boolean;
    weight: number;
    description: string;
    hint: string;
};

export type Guest = {
    id: string;
    name: string;
    archetype: string;
    bio: string;
    traits: string[];
    skin: string;
    rules: GuestRule[];                                  // 2 per guest
    secret: string;                                      // 1 per guest
    startMood: number;                                   // 0-100
    dialogue: Partial<Record<Expression, string[]>>;
};
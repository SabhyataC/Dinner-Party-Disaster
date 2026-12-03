import { moodBand } from '../shared/mood';

const COLORS = {
    miserable: 'var(--unhappy)',
    uncomfortable: '#d98a3d',
    neutral: 'var(--gold)',
    happy: '#8fae4e',
    delighted: 'var(--happy)',
} as const;

export function moodColor(m: number) {
    return COLORS[moodBand(m).id];
}
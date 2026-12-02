export function moodColor(m: number) {
    return m <= 40 ? 'var(--unhappy)' : m <= 60 ? 'var(--gold)' : 'var(--happy)';
}
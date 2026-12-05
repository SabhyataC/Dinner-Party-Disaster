// One shared dinner per UTC day, so every player gets the same seed and result text.
export const dailyId = (now: Date = new Date()): string => now.toISOString().slice(0, 10);

export function previousDay(id: string): string {
    const d = new Date(`${id}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 1);
    return dailyId(d);
}

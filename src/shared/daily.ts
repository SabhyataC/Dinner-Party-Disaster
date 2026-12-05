// One shared dinner per UTC day, so every player gets the same seed and result text.
export const dailyId = (now: Date = new Date()): string => now.toISOString().slice(0, 10);

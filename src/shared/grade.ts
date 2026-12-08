// The title and stars shown on the end screen. Better tables earn better names.
export type Grade = { id: 'disaster' | 'awkward' | 'bumpy' | 'charming' | 'royalty' | 'flawless'; title: string; stars: number; blurb: string };

export function gradeFor(total: number, perfect: boolean): Grade {
    if (perfect) return { id: 'flawless', title: 'Flawless Dinner', stars: 5, blurb: 'Every guest got what they wanted. Almost suspicious.' };
    if (total >= 850) return { id: 'royalty', title: 'Hosting Royalty', stars: 5, blurb: 'A near-perfect table. The guests will talk about this for weeks.' };
    if (total >= 650) return { id: 'charming', title: 'Charming Host', stars: 4, blurb: 'A lovely evening, apart from a few raised eyebrows.' };
    if (total >= 450) return { id: 'bumpy', title: 'Bumpy but Survivable', stars: 3, blurb: 'Everyone made it to dessert. Mostly.' };
    if (total >= 250) return { id: 'awkward', title: 'Awkward Dinner', stars: 2, blurb: 'Lots of silences. A few glares. One very pointed cough.' };
    return { id: 'disaster', title: 'Total Disaster', stars: 1, blurb: 'Nobody will forget this dinner. Nobody will forgive it either.' };
}

// Share of each part of the score, for the breakdown bars. Always between 0 and 1.
export const fraction = (value: number, max: number): number => (max <= 0 ? 0 : Math.min(1, Math.max(0, value / max)));

import type { GuestSimState } from './simulation/types';
import type { EventType } from './simulation/types';

// Layers, lowest to highest. A higher layer always wins, so a guest has one animation at a time
// and goes back to idle when nothing is playing.
export type AnimLayer = 'idle' | 'movement' | 'reaction' | 'event' | 'climax';

export const LAYER_PRIORITY: Record<AnimLayer, number> = {
    idle: 0,
    movement: 1,
    reaction: 2,
    event: 3,
    climax: 4,
};

export type Anim = { key: string; layer: AnimLayer; priority: number; durationMs: number };

const anim = (key: string, layer: AnimLayer, durationMs: number): Anim => ({
    key,
    layer,
    priority: LAYER_PRIORITY[layer],
    durationMs,
});

export const IDLE_ANIM: Anim = anim('idle', 'idle', 0);
export const MOVE_ANIM: Anim = anim('move', 'movement', 300);

// Reaction library: one animation for every face a guest can pull.
export const REACTION_ANIMS: Record<GuestSimState, Anim> = {
    idle: IDLE_ANIM,
    speaking: anim('talk', 'event', 900),
    happy: anim('laugh', 'reaction', 700),
    angry: anim('rage', 'reaction', 600),
    confused: anim('puzzled', 'reaction', 800),
    surprised: anim('gasp', 'reaction', 500),
    embarrassed: anim('blush', 'reaction', 900),
};

// Each guest has a signature move for big moments, so the same event looks different on different people.
export const SPECIAL_ANIMS: Record<string, Anim> = {
    marigold: anim('swoon', 'event', 1100),   // dramatic aunt faints
    victor: anim('smirk', 'event', 900),      // smug lean-back
    pip: anim('tremble', 'event', 900),       // nervous shaking
    unit7: anim('glitch', 'event', 800),      // robot stutter
    benny: anim('chomp', 'event', 800),       // chewing bob
    roxie: anim('whisper', 'event', 900),     // leans in to gossip
};

const CLIMAX_ANIM = anim('uproar', 'climax', 1200);

export type AnimInput = {
    state: GuestSimState;     // face and pose from the playback
    moving?: boolean;         // being dragged or seated
    inEvent?: boolean;        // part of the event playing right now
    severity?: number;        // severity of that event, 1-5
    climax?: boolean;         // the climax window
    guestId?: string;
};

// The highest layer wins. Ties go to the later candidate, so the newest thing shows.
export function pickAnim(candidates: readonly Anim[]): Anim {
    return candidates.reduce<Anim>((best, c) => (c.priority >= best.priority ? c : best), IDLE_ANIM);
}

export function animFor(i: AnimInput): Anim {
    const list: Anim[] = [IDLE_ANIM];
    if (i.moving) list.push(MOVE_ANIM);
    if (i.state !== 'idle') list.push(REACTION_ANIMS[i.state]);
    if (i.inEvent) {
        const special = i.guestId ? SPECIAL_ANIMS[i.guestId] : undefined;
        if (special && (i.severity ?? 0) >= 3) list.push(special);
        if (i.climax) list.push(CLIMAX_ANIM);
    }
    return pickAnim(list);
}

// Table-level effect for the kind of moment happening: laughter, food, conflict, a chain going off.
export function momentFor(type: EventType | null, chainStep: number, climax: boolean): string | null {
    if (climax) return 'climax';
    if (chainStep >= 3) return 'chain';
    switch (type) {
        case 'positive':
            return 'laugh';
        case 'food':
            return 'food';
        case 'conflict':
            return 'conflict';
        default:
            return null;
    }
}

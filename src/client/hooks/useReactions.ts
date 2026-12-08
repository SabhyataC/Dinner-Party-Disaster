import { useCallback, useEffect, useRef, useState } from 'react';
import type { Seating } from '../../shared/placement';
import { reactionsFor, strongestReactions, type Reaction } from '../../shared/reactions';
import type { Guest } from '../../shared/types';
import { play } from '../audio';
import { cueForReaction } from '../../shared/sound';

const SHOW_MS = 2200;     // how long a bubble stays up
const COOLDOWN_MS = 2500; // same guest + same rule + same outcome is muted for this long

export function useReactions(guests: readonly Guest[]) {
    const [active, setActive] = useState<Record<string, Reaction>>({});
    const timers = useRef(new Map<string, number>());
    const lastShown = useRef(new Map<string, number>());

    const react = useCallback((prev: Seating, next: Seating) => {
        const now = Date.now();
        for (const r of strongestReactions(reactionsFor(prev, next, guests))) {
            const key = `${r.guestId}:${r.ruleId}:${r.outcome}`;
            const last = lastShown.current.get(key);
            if (last !== undefined && now - last < COOLDOWN_MS) continue;
            lastShown.current.set(key, now);
            const cue = cueForReaction(r.expression);
            if (cue) play(cue);

            setActive((a) => ({ ...a, [r.guestId]: r }));
            window.clearTimeout(timers.current.get(r.guestId));
            timers.current.set(
                r.guestId,
                window.setTimeout(() => {
                    setActive((a) => {
                        const rest = { ...a };
                        delete rest[r.guestId];
                        return rest;
                    });
                }, SHOW_MS),
            );
        }
    }, [guests]);

    const clear = useCallback(() => {
        timers.current.forEach((t) => window.clearTimeout(t));
        timers.current.clear();
        lastShown.current.clear();
        setActive({});
    }, []);

    useEffect(() => {
        const t = timers.current;
        return () => t.forEach((id) => window.clearTimeout(id));
    }, []);

    return { active, react, clear };
}
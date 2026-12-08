import { useEffect, useState } from 'react';

const reducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Counts from 0 up to `target`. People who prefer less motion see the final number at once.
export function useCountUp(target: number, ms = 1100): number {
    const [shown, setShown] = useState(() => (reducedMotion() ? target : 0));
    useEffect(() => {
        if (reducedMotion()) return;
        let frame = 0;
        const start = performance.now();
        const tick = (now: number) => {
            const p = Math.min(1, (now - start) / ms);
            setShown(Math.round(target * (1 - Math.pow(1 - p, 3))));
            if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [target, ms]);
    return reducedMotion() ? target : shown;
}

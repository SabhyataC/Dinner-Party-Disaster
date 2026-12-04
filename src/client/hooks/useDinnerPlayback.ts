import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { frameAt, makePlayback } from '../../shared/simulation/playback';
import { DINNER_MS } from '../../shared/simulation/timeline';
import type { SimState } from '../../shared/simulation/types';

export function useDinnerPlayback(state: SimState | null, onFinish?: () => void) {
  const pb = useMemo(() => (state ? makePlayback(state) : null), [state]);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const tRef = useRef(0);
  const done = useRef(false);
  const onFinishRef = useRef(onFinish);
  const rate = useRef(1);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const finish = useCallback(() => {
    tRef.current = DINNER_MS;
    setT(DINNER_MS);
    setPlaying(false);
    if (!done.current) {
      done.current = true;
      onFinishRef.current?.();
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let id = 0;
    const tick = (now: number) => {
      tRef.current = Math.min(tRef.current + (now - last) * rate.current, DINNER_MS);
      last = now;
      if (tRef.current >= DINNER_MS) {
        finish();
        return;
      }
      setT(tRef.current);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, finish]);

  const play = useCallback((speed = 1) => {
    rate.current = speed;
    done.current = false;
    tRef.current = 0;
    setT(0);
    setPlaying(true);
  }, []);

  const skip = useCallback(() => {
    if (playing) finish();
  }, [playing, finish]);

  const frame = useMemo(() => (pb ? frameAt(pb, t) : null), [pb, t]);
  return { frame, playing, play, skip };
}
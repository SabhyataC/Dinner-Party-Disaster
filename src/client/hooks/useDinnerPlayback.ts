import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { frameAt, makePlayback } from '../../shared/simulation/playback';
import { frameAtFeatured, makeFeaturedPlayback, type PlaybackMode } from '../../shared/replay';
import type { SimState } from '../../shared/simulation/types';

// Plays a finished dinner on the screen: the whole dinner, or only the featured disaster.
// Supports slow motion, pause, restart and exit.
export function useDinnerPlayback(state: SimState | null, onFinish?: () => void) {
  const [mode, setMode] = useState<PlaybackMode>('dinner');
  const pb = useMemo(
    () => (state ? (mode === 'featured' ? makeFeaturedPlayback(state) : makePlayback(state)) : null),
    [state, mode],
  );
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const tRef = useRef(0);
  const done = useRef(false);
  const rate = useRef(1);
  const onFinishRef = useRef(onFinish);
  const durationRef = useRef(0);

  // Kept in refs so the animation loop always sees the latest values (declared before the loop effect)
  useEffect(() => {
    durationRef.current = pb?.durationMs ?? 0;
  }, [pb]);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const finish = useCallback(() => {
    tRef.current = durationRef.current;
    setT(durationRef.current);
    setPlaying(false);
    setPaused(false);
    if (!done.current) {
      done.current = true;
      onFinishRef.current?.();
    }
  }, []);

  useEffect(() => {
    if (!playing || paused) return;
    let last = performance.now();
    let id = 0;
    const tick = (now: number) => {
      tRef.current = Math.min(tRef.current + (now - last) * rate.current, durationRef.current);
      last = now;
      if (tRef.current >= durationRef.current) {
        finish();
        return;
      }
      setT(tRef.current);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing, paused, finish]);

  const play = useCallback((speed = 1, as: PlaybackMode = 'dinner') => {
    rate.current = speed;
    done.current = false;
    tRef.current = 0;
    setMode(as);
    setT(0);
    setPaused(false);
    setPlaying(true);
  }, []);

  const restart = useCallback(() => {
    done.current = false;
    tRef.current = 0;
    setT(0);
    setPaused(false);
    setPlaying(true);
  }, []);

  const skip = useCallback(() => {
    if (playing) finish();
  }, [playing, finish]);

  const togglePause = useCallback(() => setPaused((p) => !p), []);

  const frame = useMemo(() => {
    if (!pb) return null;
    return mode === 'featured' ? frameAtFeatured(pb, t) : frameAt(pb, t);
  }, [pb, mode, t]);

  return { frame, playing, paused, mode, play, restart, skip, togglePause };
}

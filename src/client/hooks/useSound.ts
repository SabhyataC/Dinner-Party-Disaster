import { useEffect, useState } from 'react';
import { getPrefs, play, setMusic, setSfx, unlock } from '../audio';
import type { SoundPrefs } from '../../shared/sound';

// Sound settings for the screen. The first tap anywhere unlocks audio (browsers need a tap first).
export function useSound() {
    const [prefs, setPrefs] = useState<SoundPrefs>(getPrefs);

    useEffect(() => {
        const on = (e: Event) => {
            unlock();
            if (e.target instanceof Element && e.target.closest('.dpd-btn')) play('button');
        };
        window.addEventListener('pointerdown', on);
        window.addEventListener('keydown', on);
        return () => {
            window.removeEventListener('pointerdown', on);
            window.removeEventListener('keydown', on);
        };
    }, []);

    return {
        prefs,
        toggleSfx: () => {
            setSfx(!prefs.sfx);
            setPrefs(getPrefs());
        },
        toggleMusic: () => {
            setMusic(!prefs.music);
            setPrefs(getPrefs());
        },
    };
}

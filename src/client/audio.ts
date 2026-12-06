import {
    CUES, DEFAULT_PREFS, MUSIC_BARS, MUSIC_BEAT, createGate, parsePrefs,
    type CueId, type Note, type SoundPrefs,
} from '../shared/sound';

// The sound engine: one small audio graph shared by the whole game.
// Browsers only allow sound after a tap, so nothing starts until unlock() runs on the first tap.
// Storage and audio can both be blocked inside a post, so every call is guarded and the game works silently.
const KEY = 'dpd-sound';
const SFX_VOLUME = 0.5;
const MUSIC_VOLUME = 0.12;
const AMBIENCE_VOLUME = 0.05;

let prefs: SoundPrefs = load();
let ctx: AudioContext | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let ambienceBus: GainNode | null = null;
let ambienceSource: AudioBufferSourceNode | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let musicNextAt = 0;
let musicBar = 0;
let ambienceWanted = false;
const gate = createGate();

function load(): SoundPrefs {
    try {
        return parsePrefs(localStorage.getItem(KEY));
    } catch {
        return DEFAULT_PREFS;
    }
}

function save(): void {
    try {
        localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
        // not saved: the choice only lasts until the post is closed
    }
}

export const getPrefs = (): SoundPrefs => prefs;

function build(): boolean {
    if (ctx) return true;
    try {
        const c = new AudioContext();
        sfxBus = c.createGain();
        sfxBus.gain.value = prefs.sfx ? SFX_VOLUME : 0;
        sfxBus.connect(c.destination);
        musicBus = c.createGain();
        musicBus.gain.value = prefs.music ? MUSIC_VOLUME : 0;
        musicBus.connect(c.destination);
        ambienceBus = c.createGain();
        ambienceBus.gain.value = 0;
        ambienceBus.connect(c.destination);
        ctx = c;
        return true;
    } catch {
        return false;
    }
}

function tone(c: AudioContext, bus: GainNode, note: Note, start: number, scale = 1): void {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = note.wave;
    osc.frequency.setValueAtTime(note.freq, start);
    if (note.to !== undefined) osc.frequency.exponentialRampToValueAtTime(note.to, start + note.dur);
    const peak = note.gain * scale;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), start + Math.min(0.015, note.dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, start + note.dur);
    osc.connect(g).connect(bus);
    osc.start(start);
    osc.stop(start + note.dur + 0.02);
}

function noiseBuffer(c: AudioContext, seconds: number): AudioBuffer {
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
}

export function play(id: CueId): void {
    if (!prefs.sfx || !ctx || !sfxBus || ctx.state !== 'running') return;
    if (!gate.allow(id, performance.now())) return;
    const cue = CUES[id];
    const t0 = ctx.currentTime + 0.01;
    for (const note of cue.notes) tone(ctx, sfxBus, note, t0 + note.at);
    for (const burst of cue.bursts) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, burst.dur);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = Math.sqrt(burst.lo * burst.hi);
        filter.Q.value = 0.6;
        const g = ctx.createGain();
        g.gain.setValueAtTime(burst.gain, t0 + burst.at);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + burst.at + burst.dur);
        src.connect(filter).connect(g).connect(sfxBus);
        src.start(t0 + burst.at);
    }
}

function scheduleBar(c: AudioContext, bus: GainNode, index: number, at: number): void {
    const bar = MUSIC_BARS[index % MUSIC_BARS.length];
    if (!bar) return;
    for (const f of bar.chord) tone(c, bus, { at: 0, dur: MUSIC_BEAT * 4, freq: f, wave: 'sine', gain: 0.5 }, at);
    bar.melody.forEach((f, i) => tone(c, bus, { at: 0, dur: MUSIC_BEAT * 0.9, freq: f, wave: 'triangle', gain: 0.35 }, at + i * MUSIC_BEAT));
}

function musicTick(): void {
    if (!ctx || !musicBus || ctx.state !== 'running') return;
    if (musicNextAt < ctx.currentTime) musicNextAt = ctx.currentTime + 0.05;
    while (musicNextAt < ctx.currentTime + 2.5) {
        scheduleBar(ctx, musicBus, musicBar, musicNextAt);
        musicBar += 1;
        musicNextAt += MUSIC_BEAT * 4;
    }
}

function startMusic(): void {
    if (!ctx || !musicBus || musicTimer) return;
    musicBus.gain.setTargetAtTime(MUSIC_VOLUME, ctx.currentTime, 0.3);
    musicNextAt = 0;
    musicTick();
    musicTimer = setInterval(musicTick, 800);
}

function stopMusic(): void {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    if (ctx && musicBus) musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
}

function applyAmbience(): void {
    if (!ctx || !ambienceBus) return;
    const on = ambienceWanted && prefs.sfx;
    if (on && !ambienceSource) {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer(ctx, 3);
        src.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 600;
        filter.Q.value = 0.8;
        src.connect(filter).connect(ambienceBus);
        src.start();
        ambienceSource = src;
    }
    ambienceBus.gain.setTargetAtTime(on ? AMBIENCE_VOLUME : 0, ctx.currentTime, 0.4);
    if (!on && ambienceSource) {
        const old = ambienceSource;
        ambienceSource = null;
        setTimeout(() => old.stop(), 1500);
    }
}

// Call from a tap. Starts the audio graph the first time and the music if it is switched on.
export function unlock(): void {
    if (!build() || !ctx) return;
    if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
    if (prefs.music) startMusic();
    applyAmbience();
}

// The room murmur that plays under the dinner.
export function setAmbience(on: boolean): void {
    ambienceWanted = on;
    applyAmbience();
}

export function setSfx(on: boolean): void {
    prefs = { ...prefs, sfx: on };
    save();
    if (ctx && sfxBus) sfxBus.gain.setTargetAtTime(on ? SFX_VOLUME : 0, ctx.currentTime, 0.05);
    applyAmbience();
}

export function setMusic(on: boolean): void {
    prefs = { ...prefs, music: on };
    save();
    if (on) startMusic();
    else stopMusic();
}

// Silence when the post is not on screen
if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
        if (!ctx) return;
        if (document.hidden) void ctx.suspend().catch(() => undefined);
        else void ctx.resume().catch(() => undefined);
    });
}

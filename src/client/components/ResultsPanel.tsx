import { useState } from 'react';
import { GUESTS } from '../../shared/data/guests';
import { SCORE_MAX } from '../../shared/scoring';
import { shareInfo, shareText, type DinnerResults, type ServingRecord } from '../../shared/results';
import type { Seating } from '../../shared/placement';
import type { Guest } from '../../shared/types';
import { ShareCard } from './ShareCard';
import { shareOnServer } from '../hooks/useGameServer';

type Props = {
    results: DinnerResults;
    history: ServingRecord[];
    challengeId: string;
    onReplay: () => void;
    onSlowReplay: () => void;
    onFeatured: () => void;
    onRetry: () => void;
    revealed: string[];
    seating: Seating;           // the table that was served
    guests: readonly Guest[];
    puzzleTitle: string;
    canPost: boolean;           // logged in, on Reddit
    alreadyShared: boolean;
    onShared: () => void;
};

const Row = ({ label, value }: { label: string; value: string }) => (
    <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-bold">{value}</span>
    </div>
);

export function ResultsPanel({ results: r, history, challengeId, onReplay, onSlowReplay, onFeatured, onRetry, revealed, seating, guests, puzzleTitle, canPost, alreadyShared, onShared }: Props) {
    const [copied, setCopied] = useState<'yes' | 'no' | null>(null);
    const [post, setPost] = useState<'idle' | 'posting' | 'posted' | 'failed'>(alreadyShared ? 'posted' : 'idle');
    const [postError, setPostError] = useState('');
    const text = shareText(shareInfo(r), puzzleTitle, challengeId);
    const s = r.score;
    const prior = history.filter((h) => h.serving !== s.serving);

    async function postToComments() {
        if (post === 'posting' || post === 'posted') return;
        setPost('posting');
        const out = await shareOnServer(s.serving);
        if (out.kind === 'failed') {
            setPostError(out.reason);
            setPost('failed');
            return;
        }
        setPost('posted');
        onShared();
    }

    async function copy() {
        try {
            await navigator.clipboard.writeText(text);
            setCopied('yes');
        } catch {
            setCopied('no'); // clipboard can be blocked; the text below can be selected by hand
        }
    }

    return (
        <section className="dpd-card w-full max-w-[360px] flex flex-col gap-3" style={{ color: 'var(--ink)' }} aria-label="Dinner results">
            <header className="text-center">
                <div className="text-xs">Serving {s.serving} of 3{r.perfect ? ' · Perfect table ✨' : ''}</div>
                <div className="text-4xl font-bold" style={{ color: 'var(--burgundy)' }}>{s.total}<span className="text-base"> / {SCORE_MAX}</span></div>
            </header>

            <p className="text-sm italic text-center">“{r.caption}”</p>
            <p className="text-xs text-center">Funniest moment: {r.funniest}.</p>

            <div className="flex flex-col gap-1">
                <Row label={`Rules kept (${s.hardMet}/${s.hardTotal} hard)`} value={`${s.hard} / 600`} />
                <Row label={`Guest happiness (avg ${s.avgMood})`} value={`${s.happiness} / 200`} />
                <Row label={`Harmony (${s.softMet}/${s.softTotal} soft)`} value={`${s.harmony} / 100`} />
                <Row label="Perfect table bonus" value={`${s.perfect} / 100`} />
                {s.multiplier < 1 && <Row label={`Serving ×${s.multiplier}`} value={`${s.base} → ${s.total}`} />}
            </div>

            <div className="text-xs">
                {r.rules.map((x) => (
                    <div key={x.id}>{x.satisfied ? '✓' : '✗'} {x.description}</div>
                ))}
            </div>

            <div className="text-xs">
                <b>Moods:</b> {r.guestMoods.map((g) => `${g.name} ${g.mood}`).join(' · ')}
            </div>

            <div className="text-xs">
                <b>Secrets revealed:</b>
                {revealed.length === 0 && <div>None this time. Someone is keeping quiet.</div>}
                {revealed.map((id) => {
                    const g = GUESTS.find((x) => x.id === id);
                    return g ? <div key={id}>{g.name}: {g.secret}</div> : null;
                })}
            </div>

            {prior.length > 0 && (
                <div className="text-xs">
                    <b>Earlier servings:</b> {prior.map((h) => `#${h.serving} ${h.total}`).join(' · ')}
                </div>
            )}

            <div className="flex gap-2 flex-wrap justify-center">
                <button className="dpd-btn" onClick={onReplay}>Replay</button>
                <button className="dpd-btn" onClick={onSlowReplay}>Slow-mo</button>
                <button className="dpd-btn" onClick={onFeatured} disabled={r.chainLength === 0}>Featured disaster</button>
                <button className="dpd-btn" disabled={r.servingsLeft === 0} onClick={onRetry}>
                    {r.servingsLeft === 0 ? 'No servings left' : `Reseat (${r.servingsLeft} left)`}
                </button>
            </div>

            <ShareCard
                card={{
                    puzzleTitle,
                    challengeId,
                    score: s.total,
                    max: SCORE_MAX,
                    serving: s.serving,
                    perfect: r.perfect,
                    caption: r.caption,
                    chainLength: r.chainLength,
                    seats: seating.map((id) => {
                        const g = guests.find((x) => x.id === id);
                        const m = r.guestMoods.find((x) => x.id === id);
                        return g && m ? { name: g.name, skin: g.skin, mood: m.mood } : null;
                    }),
                }}
            />

            <textarea readOnly className="text-xs w-full" rows={4} value={text} onFocus={(e) => e.currentTarget.select()} />
            {canPost && (
                <button className="dpd-btn" disabled={post === 'posting' || post === 'posted'} onClick={() => void postToComments()}>
                    {post === 'posting' ? 'Posting…' : post === 'posted' ? 'Shared in comments ✓' : 'Post to comments'}
                </button>
            )}
            {post === 'posted' && <div role="status" className="text-xs text-center">Your result is in the comments. Check the thread.</div>}
            {post === 'failed' && (
                <div role="alert" className="text-xs text-center">
                    Could not post the comment ({postError}). You can copy the text below and paste it yourself.
                </div>
            )}
            <button className="dpd-btn" onClick={() => void copy()}>Copy result</button>
            {copied === 'yes' && <div className="text-xs text-center">Copied.</div>}
            {copied === 'no' && <div className="text-xs text-center">Copy is blocked here. Select the text above and copy it yourself.</div>}
        </section>
    );
}

import { useEffect, useRef, useState } from 'react';
import { GUESTS } from '../../shared/data/guests';
import { SCORE_MAX } from '../../shared/scoring';
import { shareInfo, shareText, type DinnerResults, type ServingRecord } from '../../shared/results';
import type { Seating } from '../../shared/placement';
import type { Guest } from '../../shared/types';
import { ShareCard } from './ShareCard';
import { shareOnServer } from '../hooks/useGameServer';
import { useCountUp } from '../hooks/useCountUp';
import { fraction, gradeFor } from '../../shared/grade';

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
    onClose: () => void;
};

const Bar = ({ label, detail, value, max, delay }: { label: string; detail: string; value: number; max: number; delay: number }) => (
    <div className="flex flex-col gap-1">
        <div className="flex justify-between text-sm">
            <span>{label} <span className="text-xs">({detail})</span></span>
            <span className="font-bold">{value}/{max}</span>
        </div>
        <div className="res-bar" role="img" aria-label={`${label}: ${value} of ${max}`}>
            <div className="res-bar-fill" style={{ ['--w' as string]: `${Math.round(fraction(value, max) * 100)}%`, animationDelay: `${delay}ms` }} />
        </div>
    </div>
);

const CONFETTI = ['🎉', '✨', '🥂', '🎊', '⭐', '🍾', '✨', '🎉', '🥂', '⭐', '🎊', '✨'];

// The end-of-dinner screen: the score is the first thing you see, and the detail is one tap away.
export function ResultsPanel({ results: r, history, challengeId, onReplay, onSlowReplay, onFeatured, onRetry, revealed, seating, guests, puzzleTitle, canPost, alreadyShared, onShared, onClose }: Props) {
    const [copied, setCopied] = useState<'yes' | 'no' | null>(null);
    const [post, setPost] = useState<'idle' | 'posting' | 'posted' | 'failed'>(alreadyShared ? 'posted' : 'idle');
    const [postError, setPostError] = useState('');
    const titleRef = useRef<HTMLHeadingElement>(null);
    const text = shareText(shareInfo(r), puzzleTitle, challengeId);
    const s = r.score;
    const grade = gradeFor(s.total, r.perfect);
    const shownScore = useCountUp(s.total);
    const prior = history.filter((h) => h.serving !== s.serving);
    const celebrate = grade.stars >= 4;

    useEffect(() => {
        titleRef.current?.focus();
    }, []);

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

    const sharePrimary = canPost && post !== 'posted';
    const noRetry = r.servingsLeft === 0;

    return (
        <div className="results-backdrop" onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
            <section
                className={`results-sheet dpd-card grade-${grade.id}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="results-title"
                style={{ color: 'var(--ink)' }}
            >
                {celebrate && (
                    <div className="confetti" aria-hidden="true">
                        {CONFETTI.map((c, i) => (
                            <span key={i} style={{ left: `${(i * 8.3 + 4) % 100}%`, animationDelay: `${(i % 6) * 160}ms` }}>{c}</span>
                        ))}
                    </div>
                )}
                <button className="results-close" onClick={onClose} aria-label="Close results and look at the table">✕</button>

                <header className="text-center flex flex-col items-center gap-1" style={{ paddingInline: 28 }}>
                    <div className="text-xs tracking-widest uppercase">Serving {s.serving} of 3 · {puzzleTitle}</div>
                    <div className="stars" aria-label={`${grade.stars} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                            <span key={n} className={n <= grade.stars ? 'star on' : 'star'} style={{ animationDelay: `${300 + n * 130}ms` }} aria-hidden="true">★</span>
                        ))}
                    </div>
                    <h2 id="results-title" ref={titleRef} tabIndex={-1} className="results-title">{grade.title}</h2>
                    <div className="results-score" aria-label={`Score ${s.total} out of ${SCORE_MAX}`}>
                        <span aria-hidden="true">{shownScore}</span><span className="results-max" aria-hidden="true"> / {SCORE_MAX}</span>
                    </div>
                    <p className="text-xs">{grade.blurb}</p>
                </header>

                <blockquote className="results-quote">“{r.caption}”</blockquote>
                <p className="text-xs text-center">😂 Funniest moment: {r.funniest}.</p>

                <div className="flex flex-col gap-2">
                    <Bar label="Rules kept" detail={`${s.hardMet}/${s.hardTotal} must-haves`} value={s.hard} max={600} delay={200} />
                    <Bar label="Guest happiness" detail={`avg mood ${s.avgMood}`} value={s.happiness} max={200} delay={350} />
                    <Bar label="Harmony" detail={`${s.softMet}/${s.softTotal} wishes`} value={s.harmony} max={100} delay={500} />
                    <Bar label="Perfect table" detail={r.perfect ? 'every rule kept' : 'not this time'} value={s.perfect} max={100} delay={650} />
                    {s.multiplier < 1 && (
                        <div className="text-xs text-center">Serving {s.serving} counts ×{s.multiplier}: {s.base} → {s.total}</div>
                    )}
                </div>

                <div className="results-actions">
                    {sharePrimary ? (
                        <button className="dpd-btn results-primary" disabled={post === 'posting'} onClick={() => void postToComments()}>
                            {post === 'posting' ? 'Posting…' : 'Post to comments'}
                        </button>
                    ) : (
                        <button className="dpd-btn results-primary" onClick={() => void copy()}>
                            {post === 'posted' ? 'Shared ✓ Copy text' : 'Copy result'}
                        </button>
                    )}
                    <button className="dpd-btn results-primary" disabled={noRetry} onClick={onRetry}>
                        {noRetry ? 'No servings left' : `Reseat (${r.servingsLeft} left)`}
                    </button>
                </div>
                {post === 'posted' && <div role="status" className="text-xs text-center">Your result is in the comments. Check the thread.</div>}
                {post === 'failed' && (
                    <div role="alert" className="text-xs text-center">
                        Could not post the comment ({postError}). Open “Share card and text” below and copy it yourself.
                    </div>
                )}
                {copied === 'yes' && <div role="status" className="text-xs text-center">Copied.</div>}
                {copied === 'no' && <div role="status" className="text-xs text-center">Copy is blocked here. Open “Share card and text” below and select the text.</div>}

                <div className="results-replays" role="group" aria-label="Watch again">
                    <button className="results-ghost" onClick={onReplay}>▶ Replay</button>
                    <button className="results-ghost" onClick={onSlowReplay}>🐢 Slow-mo</button>
                    <button className="results-ghost" onClick={onFeatured} disabled={r.chainLength === 0}>💥 Featured disaster</button>
                </div>

                <details className="results-more">
                    <summary>Rules, moods and secrets</summary>
                    <ul className="text-xs flex flex-col gap-1 mt-2">
                        {r.rules.map((x) => (
                            <li key={x.id}><span aria-label={x.satisfied ? 'kept' : 'broken'}>{x.satisfied ? '✅' : '❌'}</span> {x.description}</li>
                        ))}
                    </ul>
                    <div className="text-xs mt-2"><b>Moods:</b> {r.guestMoods.map((g) => `${g.name} ${g.mood}`).join(' · ')}</div>
                    <div className="text-xs mt-2">
                        <b>Secrets revealed:</b>
                        {revealed.length === 0 && <div>None this time. Someone is keeping quiet.</div>}
                        {revealed.map((id) => {
                            const g = GUESTS.find((x) => x.id === id);
                            return g ? <div key={id}>🤫 {g.name}: {g.secret}</div> : null;
                        })}
                    </div>
                    {prior.length > 0 && (
                        <div className="text-xs mt-2"><b>Earlier servings:</b> {prior.map((h) => `#${h.serving} ${h.total}`).join(' · ')}</div>
                    )}
                </details>

                <details className="results-more">
                    <summary>Share card and text</summary>
                    <div className="flex flex-col gap-2 items-center mt-2">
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
                        <textarea readOnly className="text-xs w-full" rows={4} value={text} onFocus={(e) => e.currentTarget.select()} aria-label="Result text to copy" />
                        <button className="dpd-btn" onClick={() => void copy()}>Copy result</button>
                    </div>
                </details>
            </section>
        </div>
    );
}

import type { Guest } from '../../shared/types';
import { Portrait } from './Portrait';
import { moodColor } from '../moodColor';
import { GUESTS } from '../../shared/data/guests';
import { REL_STYLE, visibleRelationships } from '../../shared/relationships';
import { moodBand, moodExpression } from '../../shared/mood';

const REL_COLOR: Record<string, string> = {
    good: 'var(--happy)',
    bad: 'var(--unhappy)',
    muted: 'var(--ink)',
};
const REL_LABEL = { friend: 'friends', hostile: 'hostile', neutral: 'neutral', unknown: '?' };

export function GuestPanel({
    guest,
    guests = GUESTS,
    mood,
    discovered = [],
    reaction,
    secretRevealed = false,
    onClose
}: {
    guest: Guest | null;
    guests?: readonly Guest[];
    mood?: number | undefined;
    discovered?: string[]; // rule ids the player has found out
    reaction?: string | undefined; // latest reaction line (filled in 3.5)
    secretRevealed?: boolean;
    onClose?: () => void;

}) {
    const m = guest ? (mood ?? guest.startMood) : 0;
    const rels = guest
        ? visibleRelationships(new Set(discovered), guests).filter(
            (r) => r.a === guest.id || r.b === guest.id,
        )
        : [];
    return (
        <div
            className="dpd-card panel-enter w-full max-w-[360px] flex items-start gap-3"
            style={{ minHeight: 96, color: 'var(--ink)' }}
        >
            {guest ? (
                <>
                    {onClose && (
                        <button className="panel-close" onClick={onClose} aria-label="Close details">
                            ×
                        </button>
                    )}
                    <Portrait guestId={guest.id} expression={moodExpression(m, guest.defaultExpression)} skin={guest.skin} size={64} />
                    <div className="flex-1">
                        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                            {guest.name}
                        </div>
                        <div className="text-xs italic">{guest.archetype}</div>
                        <div className="text-sm mt-1">{guest.bio}</div>
                        {reaction && <div className="panel-reaction">&ldquo;{reaction}&rdquo;</div>}
                        <div className="flex flex-wrap gap-1 mt-1">
                            {guest.traits.map((t) => (
                                <span key={t} className="trait-chip">
                                    {t}
                                </span>
                            ))}
                        </div>
                        <div className="mood-label">
                            {moodBand(m).label} · {m}
                        </div>
                        <span className={`mood-bar band-${moodBand(m).id}`} style={{ width: '100%' }}>
                            <span
                                className="mood-fill"
                                style={{ width: `${m}%`, background: moodColor(m) }}
                            />
                        </span>
                        <ul className="rule-list">
                            {guest.rules.map((r) => (
                                <li
                                    key={r.id}
                                    className={discovered.includes(r.id) ? 'rule-known' : 'rule-unknown'}
                                >
                                    {discovered.includes(r.id) ? r.description : '❔ Unknown rule'}
                                </li>
                            ))}
                        </ul>
                        <div className="rel-list">
                            {rels.map((r) => {
                                const otherId = r.a === guest.id ? r.b : r.a;
                                const other = GUESTS.find((g) => g.id === otherId);
                                const st = REL_STYLE[r.type];
                                return (
                                    <span
                                        key={otherId}
                                        className="rel-chip"
                                        style={{
                                            borderColor: REL_COLOR[st.token],
                                            borderStyle: st.dashed ? 'dashed' : 'solid',
                                        }}
                                    >
                                        {other?.name} · {REL_LABEL[r.type]}
                                    </span>
                                );
                            })}
                        </div>
                        <div className={secretRevealed ? 'secret-known' : 'secret-locked'}>
                            {secretRevealed ? `🤫 ${guest.secret}` : '🔒 Secret not yet revealed'}
                        </div>
                    </div>
                </>
            ) : (
                <div className="text-sm">Tap a guest to see their details.</div>
            )}
        </div>
    );
}
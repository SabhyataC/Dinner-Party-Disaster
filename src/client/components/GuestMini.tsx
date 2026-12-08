import type { Guest } from '../../shared/types';
import { Portrait } from './Portrait';
import { moodColor } from '../moodColor';
import { moodBand, moodExpression } from '../../shared/mood';

// A short card for the selected guest. The full profile (rules, links, secret) opens in a sheet.
export function GuestMini({ guest, mood, reaction, onMore, onClose }: { guest: Guest; mood: number | undefined; reaction?: string | undefined; onMore: () => void; onClose: () => void }) {
    const m = mood ?? guest.startMood;
    return (
        <section className="dpd-card guest-mini" style={{ color: 'var(--ink)' }} aria-label={`${guest.name}, ${guest.archetype}`}>
            <Portrait guestId={guest.id} expression={moodExpression(m, guest.defaultExpression)} skin={guest.skin} size={46} />
            <div className="guest-mini-body">
                <div className="flex justify-between items-start gap-2">
                    <div>
                        <b style={{ fontFamily: 'var(--font-display)' }}>{guest.name}</b> <i className="text-xs">· {guest.archetype}</i>
                    </div>
                    <button className="underline text-xs cursor-pointer" onClick={onClose} aria-label="Close details">Close</button>
                </div>
                <div className="text-xs guest-mini-bio">{reaction ? `“${reaction}”` : guest.bio}</div>
                <div className="flex items-center gap-2">
                    <span className="mood-bar" style={{ width: 70, margin: 0 }} aria-label={`${moodBand(m).label}, ${m}`}>
                        <span className="mood-fill" style={{ width: `${m}%`, background: moodColor(m) }} />
                    </span>
                    {guest.traits.map((t) => <span key={t} className="trait-chip">{t}</span>)}
                    <button className="underline text-xs cursor-pointer ml-auto" onClick={onMore}>Full profile</button>
                </div>
            </div>
        </section>
    );
}

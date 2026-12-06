import type { Guest } from '../../shared/types';

// Shown before the first serving of the day: who is coming and what the job is.
export function Intro({ title, challengeId, guests, onStart }: { title: string; challengeId: string; guests: readonly Guest[]; onStart: () => void }) {
    return (
        <div className="min-h-screen p-4 flex flex-col items-center gap-3 intro-enter" style={{ background: 'var(--bg)', color: 'var(--ink)' }}>
            <div className="text-xs tracking-widest uppercase" style={{ color: 'var(--burgundy)' }}>{challengeId}</div>
            <h1 className="text-3xl font-bold text-center" style={{ fontFamily: 'var(--font-display)', color: 'var(--burgundy)' }}>{title}</h1>
            <p className="text-sm text-center max-w-[340px]">
                Six guests are arriving. Everyone has opinions about who they sit next to. Work out the table before the soup gets cold.
            </p>
            <ul className="flex flex-col gap-2 w-full max-w-[360px]" aria-label="Tonight's guests">
                {guests.map((g) => (
                    <li key={g.id} className="dpd-card flex gap-3 items-start">
                        <span
                            className="flex items-center justify-center w-10 h-10 rounded-full font-bold shrink-0"
                            style={{ background: g.skin, border: 'var(--border)', fontFamily: 'var(--font-display)' }}
                            aria-hidden="true"
                        >
                            {g.name.charAt(0)}
                        </span>
                        <span className="text-sm">
                            <b>{g.name}</b> · <i>{g.archetype}</i>
                            <span className="block text-xs">{g.bio}</span>
                        </span>
                    </li>
                ))}
            </ul>
            <button className="dpd-btn text-lg" onClick={onStart} autoFocus>Start seating</button>
        </div>
    );
}

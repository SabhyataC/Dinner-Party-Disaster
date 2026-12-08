import { useEffect, useRef, type ReactNode } from 'react';

// Hints, streak, leaderboard and community numbers live here, one tap away, so the table stays on screen.
export function InfoSheet({ onClose, title = 'Hints and stats', children }: { onClose: () => void; title?: string; children: ReactNode }) {
    const ref = useRef<HTMLHeadingElement>(null);
    useEffect(() => {
        ref.current?.focus();
    }, []);
    return (
        <div className="results-backdrop" onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
            <section className="results-sheet dpd-card" role="dialog" aria-modal="true" aria-labelledby="info-title" style={{ color: 'var(--ink)' }}>
                <button className="results-close" onClick={onClose} aria-label="Close">✕</button>
                <h2 id="info-title" ref={ref} tabIndex={-1} className="results-title" style={{ textAlign: 'center', fontSize: 22 }}>{title}</h2>
                {children}
            </section>
        </div>
    );
}

import type { Guest } from '../../shared/types';
import { Face } from './Face';

export function GuestPanel({ guest }: { guest: Guest | null }) {
    return (
        <div
            className="dpd-card w-full max-w-[360px] flex items-center gap-3"
            style={{ minHeight: 96, color: 'var(--ink)' }}
        >
            {guest ? (
                <>
                    <Face expression="neutral" skin={guest.skin} size={64} />
                    <div>
                        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>
                            {guest.name}
                        </div>
                        <div className="text-sm">{guest.bio}</div>
                        <div className="flex gap-1 mt-1">
                            {guest.traits.map((t) => (
                                <span key={t} className="trait-chip">
                                    {t}
                                </span>
                            ))}
                        </div>
                    </div>
                </>
            ) : (
                <div className="text-sm">Tap a guest to see their details.</div>
            )}
        </div>
    );
}
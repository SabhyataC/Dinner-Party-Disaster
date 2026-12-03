import type { SeatingStatus } from '../../shared/status';

export function ActionPanel({
    status,
    onServe,
    onReset,
    onHint,
    hintsLeft,
    canHint,
    attemptsLeft = 3,
}: {
    status: SeatingStatus;
    onServe: () => void;
    onReset: () => void;
    onHint: () => void;
    hintsLeft: number;
    canHint: boolean;
    attemptsLeft?: number;
}) {
    return (
        <div
            className="w-full max-w-[360px] flex flex-col items-center gap-3"
            style={{ color: 'var(--ink)' }}
        >
            <div className="flex gap-3">
                <button className="dpd-btn" onClick={onReset}>
                    Reset
                </button>
                <button className="dpd-btn" disabled={!canHint} onClick={onHint}>
                    Hint ({hintsLeft})
                </button>
                <button
                    className={`dpd-btn${status.canServe && attemptsLeft > 0 ? ' serve-ready' : ''}`}
                    disabled={!status.canServe || attemptsLeft === 0}
                    onClick={onServe}
                >
                    Serve
                </button>
            </div>

            <div className={`status-msg status-${attemptsLeft === 0 ? 'invalid' : status.state}`} role="status" aria-live="polite">
                {attemptsLeft === 0 ? 'No attempts left.' : status.message}
            </div>

            <div className="text-xs">
                Attempts left: {'●'.repeat(attemptsLeft)}
                {'○'.repeat(3 - attemptsLeft)}
            </div>
        </div>
    );
}
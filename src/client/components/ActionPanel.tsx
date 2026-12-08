import type { SeatingStatus } from '../../shared/status';

// The bar at the bottom of the screen. During a replay it shows the replay controls instead.
export function ActionPanel({
    status,
    onServe,
    onReset,
    onHint,
    hintsLeft,
    canHint,
    attemptsLeft = 3,
    replay,
    results,
}: {
    status: SeatingStatus;
    onServe: () => void;
    onReset: () => void;
    onHint: () => void;
    hintsLeft: number;
    canHint: boolean;
    attemptsLeft?: number;
    replay?: { paused: boolean; onPause: () => void; onRestart: () => void; onExit: () => void } | undefined;
    results?: { score: number; onOpen: () => void } | undefined;
}) {
    if (replay) {
        return (
            <div className="dock" role="group" aria-label="Replay controls" style={{ color: 'var(--ink)' }}>
                <div className="dock-row">
                    <button className="dpd-btn" onClick={replay.onPause}>{replay.paused ? 'Resume' : 'Pause'}</button>
                    <button className="dpd-btn" onClick={replay.onRestart}>Restart</button>
                    <button className="dpd-btn" onClick={replay.onExit}>Exit replay</button>
                </div>
            </div>
        );
    }
    return (
        <div className="dock" style={{ color: 'var(--ink)' }}>
            <div className={`status-msg status-${attemptsLeft === 0 ? 'invalid' : status.state}`} role="status" aria-live="polite">
                {attemptsLeft === 0 ? 'No servings left today.' : status.message}
                {results && (
                    <button className="dock-link" onClick={results.onOpen}> · 📋 View results ({results.score})</button>
                )}
            </div>
            <div className="dock-row">
                <button className="dpd-btn" onClick={onReset}>Reset</button>
                <button className="dpd-btn" disabled={!canHint} onClick={onHint}>Hint ({hintsLeft})</button>
                <button
                    className={`dpd-btn${status.canServe && attemptsLeft > 0 ? ' serve-ready' : ''}`}
                    disabled={!status.canServe || attemptsLeft === 0}
                    onClick={onServe}
                >
                    Serve
                </button>
            </div>
            <div className="text-xs text-center" aria-label={`${attemptsLeft} of 3 servings left`}>
                Servings left: {'●'.repeat(attemptsLeft)}{'○'.repeat(3 - attemptsLeft)}
            </div>
        </div>
    );
}

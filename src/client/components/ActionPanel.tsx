function LegendItem({ cls, label }: { cls: string; label: string }) {
    return (
        <span className="flex items-center gap-1">
            <svg width="28" height="8">
                <line x1="2" y1="4" x2="26" y2="4" className={`rel-line ${cls}`} />
            </svg>
            {label}
        </span>
    );
}

export function ActionPanel({
    canServe,
    onReset,
    onHint,
    hintsLeft,
    canHint,
    attemptsLeft = 3,
}: {
    canServe: boolean;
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
                <button className="dpd-btn" disabled={!canServe}>
                    Serve
                </button>
            </div>

            <div className="flex gap-3 text-xs">
                <LegendItem cls="rel-like" label="Likes" />
                <LegendItem cls="rel-dislike" label="Dislikes" />
                <LegendItem cls="rel-secret" label="Secret" />
            </div>

            <div className="text-xs">
                Attempts left: {'●'.repeat(attemptsLeft)}
                {'○'.repeat(3 - attemptsLeft)}
            </div>
        </div>
    );
}
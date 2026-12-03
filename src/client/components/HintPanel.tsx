export function HintPanel({
    hints,
    known,
    total,
}: {
    hints: string[];
    known: number;
    total: number;
}) {
    return (
        <div className="dpd-card w-full max-w-[360px]" style={{ color: 'var(--ink)' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>Hints</div>
            <div className="text-xs">
                Rules known: {known} / {total} · Unknown: {total - known}
            </div>
            {hints.length === 0 ? (
                <div className="text-sm mt-1 italic">Press Hint to learn a rule.</div>
            ) : (
                <ul className="rule-list">
                    {hints.map((h) => (
                        <li key={h} className="rule-known">
                            {h}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
type Kind = 'loading' | 'empty' | 'error';

const ICONS: Record<Kind, string> = {
    loading: '🍷',
    empty: '🍽️',
    error: '💥',
};

export function StateScreen({
    kind,
    title,
    message,
    onRetry,
}: {
    kind: Kind;
    title: string;
    message?: string;
    onRetry?: () => void;
}) {
    return (
        <div className={`state-screen ${kind}`}>
            <div className="state-icon">{ICONS[kind]}</div>
            <h2 className="state-title">{title}</h2>
            {message && <p>{message}</p>}
            {onRetry && (
                <button className="dpd-btn" onClick={onRetry}>
                    Try again
                </button>
            )}
        </div>
    );
}
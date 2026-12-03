export function FeedbackLine({ text }: { text: string | null }) {
    return (
        <div
            className="text-sm text-center italic"
            style={{ minHeight: 20, color: 'var(--ink)' }}
            role="status"
            aria-live="polite"
        >
            {text ?? ''}
        </div>
    );
}
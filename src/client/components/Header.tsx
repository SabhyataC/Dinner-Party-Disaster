export function Header({
    title = 'The Wedding From Hell',
    theme = 'Daily dinner',
    challengeId = '',
    onHelp,
    onInfo,
    sfxOn = true,
    musicOn = true,
    onToggleSfx,
    onToggleMusic,
}: {
    title?: string;
    theme?: string;
    challengeId?: string;
    onHelp?: () => void;
    onInfo?: () => void;
    sfxOn?: boolean;
    musicOn?: boolean;
    onToggleSfx?: () => void;
    onToggleMusic?: () => void;
}) {
    return (
        <div className="game-header">
            <h1
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                className="text-xl font-bold text-center leading-tight"
            >
                {title}
            </h1>
            <div
                className="w-full flex items-center justify-between text-xs"
                style={{ color: 'var(--ink)' }}
            >
                <span>
                    {theme} · {challengeId}
                </span>
                <span className="flex gap-2">
                    <button aria-label="Hints and stats" className="cursor-pointer" onClick={onInfo}>
                        📊
                    </button>
                    <button aria-label="Help" className="cursor-pointer" onClick={onHelp}>
                        ❓
                    </button>
                    <button
                        aria-label={sfxOn ? 'Turn sound effects off' : 'Turn sound effects on'}
                        aria-pressed={sfxOn}
                        className="cursor-pointer"
                        onClick={onToggleSfx}
                    >
                        {sfxOn ? '🔊' : '🔇'}
                    </button>
                    <button
                        aria-label={musicOn ? 'Turn music off' : 'Turn music on'}
                        aria-pressed={musicOn}
                        className="cursor-pointer"
                        style={{ opacity: musicOn ? 1 : 0.45 }}
                        onClick={onToggleMusic}
                    >
                        🎵
                    </button>
                </span>
            </div>
        </div>
    );
}
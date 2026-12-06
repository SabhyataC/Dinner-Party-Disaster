export function Header({
    title = 'The Wedding From Hell',
    theme = 'Wedding',
    challengeId = '',
    servingsLeft = 3,
    onHelp,
    sfxOn = true,
    musicOn = true,
    onToggleSfx,
    onToggleMusic,
}: {
    title?: string;
    theme?: string;
    challengeId?: string;
    servingsLeft?: number;
    onHelp?: () => void;
    sfxOn?: boolean;
    musicOn?: boolean;
    onToggleSfx?: () => void;
    onToggleMusic?: () => void;
}) {
    return (
        <div className="w-full max-w-[360px] flex flex-col items-center gap-1">
            <h1
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                className="text-2xl font-bold text-center"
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
                <span>Servings: {servingsLeft}/3</span>
                <span className="flex gap-2">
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
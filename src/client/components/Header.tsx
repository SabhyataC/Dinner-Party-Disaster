import { useState } from 'react';

export function Header({
    title = 'The Wedding From Hell',
    theme = 'Wedding',
    challengeId = '',
    servingsLeft = 3,
    onHelp,
}: {
    title?: string;
    theme?: string;
    challengeId?: string;
    servingsLeft?: number;
    onHelp?: () => void;
}) {
    const [soundOn, setSoundOn] = useState(true);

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
                        aria-label="Toggle sound"
                        className="cursor-pointer"
                        onClick={() => setSoundOn(!soundOn)}
                    >
                        {soundOn ? '🔊' : '🔇'}
                    </button>
                </span>
            </div>
        </div>
    );
}
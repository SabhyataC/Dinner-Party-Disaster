import { SEAT_COUNT } from '../../shared/table';

// The dining table seen from above: wood rim, tablecloth with a runner, a place setting for each seat
// and a centrepiece with candles. Everything is drawn in a 100 x 100 box, table centre at (50, 50).
function PlaceSetting() {
    // Drawn for the seat at the top, then rotated around the centre for the others.
    return (
        <g>
            <ellipse cx="50" cy="20.6" rx="9.6" ry="9.2" fill="rgba(60,35,20,0.18)" />
            <circle cx="50" cy="19.5" r="9" fill="#fffdf7" stroke="#8a6a4a" strokeWidth="0.9" />
            <circle cx="50" cy="19.5" r="5.6" fill="none" stroke="#e1d3b6" strokeWidth="0.8" />
            {/* fork */}
            <g stroke="#9aa3ab" strokeWidth="0.9" strokeLinecap="round">
                <path d="M36.5 12 L36.5 27 M34.9 12 L34.9 17 M38.1 12 L38.1 17" />
            </g>
            {/* knife */}
            <path d="M63.5 12 Q65.6 18 63.5 27 L63.5 12 Z" fill="#c4ccd2" stroke="#8d969d" strokeWidth="0.7" />
            {/* glass */}
            <circle cx="62" cy="9" r="3" fill="rgba(180,215,235,0.55)" stroke="#7aa0b8" strokeWidth="0.7" />
            <circle cx="62" cy="9" r="1.5" fill="rgba(158,47,63,0.55)" />
            {/* napkin */}
            <path d="M43 7 L50 3.6 L57 7 L50 9 Z" fill="#b5483a" stroke="#6e1f2e" strokeWidth="0.6" />
        </g>
    );
}

export function TableArt() {
    return (
        <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" className="table-art">
            <defs>
                <radialGradient id="wood-rim" cx="50%" cy="40%" r="65%">
                    <stop offset="0%" stopColor="#7a5338" />
                    <stop offset="100%" stopColor="#3a2519" />
                </radialGradient>
                <radialGradient id="cloth" cx="45%" cy="38%" r="70%">
                    <stop offset="0%" stopColor="#fffaf0" />
                    <stop offset="100%" stopColor="#eadfc6" />
                </radialGradient>
            </defs>
            <circle cx="50" cy="52.5" r="49" fill="rgba(30,15,8,0.28)" />
            <circle cx="50" cy="50" r="49" fill="url(#wood-rim)" stroke="#2b1d16" strokeWidth="1.4" />
            <circle cx="50" cy="50" r="45" fill="url(#cloth)" stroke="#c9b48e" strokeWidth="0.8" />
            <circle cx="50" cy="50" r="42.5" fill="none" stroke="#c9a24e" strokeWidth="0.5" strokeDasharray="1.6 1.2" />
            <circle cx="50" cy="50" r="13" fill="none" stroke="#8f2f42" strokeWidth="3.2" opacity="0.85" />
            {Array.from({ length: SEAT_COUNT }, (_, i) => (
                <g key={i} transform={`rotate(${(360 / SEAT_COUNT) * i} 50 50)`}>
                    <PlaceSetting />
                </g>
            ))}
            {/* centrepiece */}
            <circle cx="50" cy="50" r="9" fill="#f3e7c9" stroke="#8a6a4a" strokeWidth="0.9" />
            {[[44.5, 53, '#e07a8f'], [55.5, 53.5, '#f2c14e'], [50, 56, '#e07a8f'], [46, 46, '#8fc3a0'], [54.5, 46.5, '#8fc3a0']].map(([x, y, c]) => (
                <circle key={`${x}-${y}`} cx={x as number} cy={y as number} r="2.4" fill={c as string} stroke="#6e1f2e" strokeWidth="0.35" />
            ))}
            {[[47, 49], [53, 49], [50, 45.5]].map(([x, y]) => (
                <g key={`${x}-${y}`}>
                    <rect x={(x as number) - 0.9} y={y as number} width="1.8" height="5.5" rx="0.5" fill="#fff4d6" stroke="#8a6a4a" strokeWidth="0.4" />
                    <ellipse className="flame" cx={x as number} cy={(y as number) - 1.6} rx="1" ry="1.8" fill="#ffb347" />
                </g>
            ))}
        </svg>
    );
}

import type { Expression } from '../../shared/types';

const INK = '#2b1d16';
const line = { stroke: INK, strokeWidth: 3, strokeLinecap: 'round', fill: 'none' } as const;

function Eyes({ e }: { e: Expression }) {
    if (e === 'happy')
        return (
            <>
                <path d="M30 46 Q35 38 40 46" {...line} />
                <path d="M60 46 Q65 38 70 46" {...line} />
            </>
        );
    const r = e === 'surprised' ? 6 : e === 'embarrassed' ? 3 : 4;
    const dx = e === 'embarrassed' ? -2 : 0;
    return (
        <>
            <circle cx={35 + dx} cy={46} r={r} fill={INK} />
            <circle cx={65 + dx} cy={46} r={e === 'confused' ? 6 : r} fill={INK} />
        </>
    );
}

function Brows({ e }: { e: Expression }) {
    switch (e) {
        case 'angry':
            return (
                <>
                    <path d="M28 34 L42 40" {...line} />
                    <path d="M72 34 L58 40" {...line} />
                </>
            );
        case 'confused':
            return (
                <>
                    <path d="M28 36 L42 36" {...line} />
                    <path d="M58 32 Q66 26 72 34" {...line} />
                </>
            );
        case 'surprised':
            return (
                <>
                    <path d="M28 32 Q35 24 42 32" {...line} />
                    <path d="M58 32 Q65 24 72 32" {...line} />
                </>
            );
        case 'embarrassed':
            return (
                <>
                    <path d="M28 38 L42 33" {...line} />
                    <path d="M72 38 L58 33" {...line} />
                </>
            );
        case 'happy':
            return (
                <>
                    <path d="M28 34 Q35 30 42 34" {...line} />
                    <path d="M58 34 Q65 30 72 34" {...line} />
                </>
            );
        default:
            return (
                <>
                    <path d="M28 35 L42 35" {...line} />
                    <path d="M58 35 L72 35" {...line} />
                </>
            );
    }
}

function Mouth({ e }: { e: Expression }) {
    switch (e) {
        case 'happy':
            return <path d="M36 66 Q50 80 64 66" {...line} />;
        case 'angry':
            return <path d="M38 72 Q50 62 62 72" {...line} />;
        case 'confused':
            return <path d="M38 70 Q44 64 50 70 T62 70" {...line} />;
        case 'surprised':
            return <ellipse cx={50} cy={70} rx={6} ry={8} fill={INK} />;
        case 'embarrassed':
            return <path d="M42 70 Q46 66 50 70 Q54 74 58 70" {...line} />;
        default:
            return <path d="M40 70 L60 70" {...line} />;
    }
}

export function Face({
    expression,
    skin = '#f1c9a5',
    size = 120,
}: {
    expression: Expression;
    skin?: string;
    size?: number;
}) {
    return (
        <svg viewBox="0 0 100 100" width={size} height={size}>
            <circle cx={50} cy={50} r={44} fill={skin} stroke={INK} strokeWidth={3} />
            {expression === 'embarrassed' && (
                <>
                    <circle cx={28} cy={58} r={6} fill="#e58a8a" opacity={0.6} />
                    <circle cx={72} cy={58} r={6} fill="#e58a8a" opacity={0.6} />
                </>
            )}
            <Brows e={expression} />
            <Eyes e={expression} />
            <Mouth e={expression} />
        </svg>
    );
}
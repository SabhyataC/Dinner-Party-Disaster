import { useId } from 'react';
import { lookFor, shade, type Look } from '../../shared/looks';
import type { Expression } from '../../shared/types';

const INK = '#2b1d16';
const stroke = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const thin = { stroke: INK, strokeWidth: 2.2, strokeLinecap: 'round', fill: 'none' } as const;

function Torso({ look, skin }: { look: Look; skin: string }) {
    const { outfit, outfit2, top } = look;
    return (
        <g>
            <path d="M4 112 C4 94 18 86 36 83 L64 83 C82 86 96 94 96 112 Z" fill={outfit} {...stroke} />
            {top === 'suit' && (
                <>
                    <path d="M40 83 L60 83 L50 106 Z" fill={outfit2} {...stroke} />
                    <path d="M40 83 L30 100 L46 92 Z" fill={shade(outfit, -0.2)} {...stroke} />
                    <path d="M60 83 L70 100 L54 92 Z" fill={shade(outfit, -0.2)} {...stroke} />
                </>
            )}
            {top === 'vest' && (
                <>
                    <path d="M38 83 L62 83 L50 112 Z" fill={outfit2} {...stroke} />
                    <circle cx="50" cy="98" r="1.6" fill={INK} />
                    <circle cx="50" cy="106" r="1.6" fill={INK} />
                </>
            )}
            {top === 'dress' && (
                <>
                    <path d="M34 83 Q50 100 66 83" fill={skin} {...stroke} />
                    <path d="M30 86 Q50 106 70 86" fill="none" stroke={outfit2} strokeWidth="3" strokeLinecap="round" />
                </>
            )}
            {top === 'tee' && <path d="M38 83 Q50 96 62 83" fill={skin} {...stroke} />}
            {top === 'jacket' && (
                <>
                    <path d="M40 83 L50 112 L30 112 L26 92 Z" fill={shade(outfit, 0.12)} {...stroke} />
                    <path d="M60 83 L50 112 L70 112 L74 92 Z" fill={shade(outfit, 0.12)} {...stroke} />
                    <path d="M40 83 Q50 92 60 83" fill={skin} {...stroke} />
                </>
            )}
            {top === 'robot' && (
                <>
                    <rect x="34" y="94" width="32" height="15" rx="3" fill={outfit2} {...stroke} />
                    <circle cx="42" cy="101" r="2.4" fill="#e0524b" />
                    <circle cx="50" cy="101" r="2.4" fill="#f2c14e" />
                    <circle cx="58" cy="101" r="2.4" fill="#5fae6a" />
                </>
            )}
        </g>
    );
}

function Hair({ look, back }: { look: Look; back: boolean }) {
    const c = look.hair;
    const hi = shade(c, 0.25);
    switch (look.hairStyle) {
        case 'bun':
            return back ? (
                <circle cx="50" cy="9" r="10" fill={c} {...stroke} />
            ) : (
                <>
                    <path d="M20 46 C16 20 34 12 50 12 C66 12 84 20 80 46 C76 32 64 25 50 25 C36 25 24 32 20 46 Z" fill={c} {...stroke} />
                    <path d="M34 20 Q50 14 66 20" fill="none" stroke={hi} strokeWidth="2.4" strokeLinecap="round" />
                </>
            );
        case 'slick':
            return back ? null : (
                <>
                    <path d="M20 44 C18 18 36 11 52 11 C68 11 82 20 80 44 C74 30 62 25 46 27 C34 28 26 34 20 44 Z" fill={c} {...stroke} />
                    <path d="M36 19 Q54 13 70 20" fill="none" stroke={hi} strokeWidth="2.4" strokeLinecap="round" />
                </>
            );
        case 'bowl':
            return back ? null : (
                <>
                    <path d="M19 52 C13 16 36 8 50 8 C64 8 87 16 81 52 L73 46 C72 33 64 30 50 30 C36 30 28 33 27 46 Z" fill={c} {...stroke} />
                    <path d="M32 16 Q50 9 68 16" fill="none" stroke={hi} strokeWidth="2.4" strokeLinecap="round" />
                </>
            );
        case 'messy':
            return back ? null : (
                <>
                    <path d="M20 44 C16 22 30 12 42 11 L40 3 L48 9 L52 1 L58 9 L66 4 L66 12 C78 16 84 28 80 44 C74 32 64 26 50 26 C36 26 26 32 20 44 Z" fill={c} {...stroke} />
                    <path d="M34 19 Q50 13 66 19" fill="none" stroke={hi} strokeWidth="2.4" strokeLinecap="round" />
                </>
            );
        case 'curly':
            return back ? null : (
                <>
                    {[26, 36, 46, 56, 66, 76].map((x, i) => (
                        <circle key={x} cx={x} cy={i === 0 || i === 5 ? 24 : 15} r={i === 0 || i === 5 ? 8 : 9} fill={c} {...stroke} />
                    ))}
                    <path d="M21 46 C18 28 30 24 50 24 C70 24 82 28 79 46 C74 34 64 30 50 30 C36 30 26 34 21 46 Z" fill={c} {...stroke} />
                </>
            );
        default:
            return null;
    }
}

function Eyes({ e }: { e: Expression }) {
    if (e === 'happy') {
        return (
            <>
                <path d="M31 47 Q38 38 45 47" {...thin} strokeWidth={2.8} />
                <path d="M55 47 Q62 38 69 47" {...thin} strokeWidth={2.8} />
            </>
        );
    }
    const ry = e === 'surprised' ? 8.5 : e === 'angry' ? 5 : e === 'embarrassed' ? 5.5 : 7;
    const pr = e === 'surprised' ? 2.2 : 3.1;
    const dx = e === 'embarrassed' ? -2.4 : e === 'confused' ? 1.8 : 0;
    const dyR = e === 'confused' ? -1.5 : 0;
    return (
        <>
            <ellipse cx="38" cy="47" rx="6.8" ry={ry} fill="#fffdf7" stroke={INK} strokeWidth="2" />
            <ellipse cx="62" cy="47" rx="6.8" ry={e === 'confused' ? 8.6 : ry} fill="#fffdf7" stroke={INK} strokeWidth="2" />
            <circle cx={38 + dx} cy="48" r={pr} fill={INK} />
            <circle cx={62 + dx} cy={48 + dyR} r={pr} fill={INK} />
            <circle cx={37 + dx} cy="46.5" r="1" fill="#fff" />
            <circle cx={61 + dx} cy={46.5 + dyR} r="1" fill="#fff" />
        </>
    );
}

function Brows({ e }: { e: Expression }) {
    const p = { ...thin, strokeWidth: 3 };
    switch (e) {
        case 'angry':
            return (<><path d="M28 33 L46 40" {...p} /><path d="M72 33 L54 40" {...p} /></>);
        case 'confused':
            return (<><path d="M30 38 L46 38" {...p} /><path d="M54 33 Q63 27 71 35" {...p} /></>);
        case 'surprised':
            return (<><path d="M30 31 Q38 24 46 31" {...p} /><path d="M54 31 Q62 24 70 31" {...p} /></>);
        case 'embarrassed':
            return (<><path d="M30 38 L46 33" {...p} /><path d="M70 38 L54 33" {...p} /></>);
        case 'happy':
            return (<><path d="M30 35 Q38 30 46 35" {...p} /><path d="M54 35 Q62 30 70 35" {...p} /></>);
        default:
            return (<><path d="M30 36 Q38 33 46 36" {...p} /><path d="M54 36 Q62 33 70 36" {...p} /></>);
    }
}

function Mouth({ e, y = 69 }: { e: Expression; y?: number }) {
    switch (e) {
        case 'happy':
            return (<><path d={`M37 ${y - 1} Q50 ${y + 14} 63 ${y - 1} Z`} fill="#fffdf7" {...stroke} strokeWidth={2.2} /><path d={`M42 ${y + 5} Q50 ${y + 9} 58 ${y + 5}`} {...thin} stroke="#c0505a" strokeWidth={2} /></>);
        case 'angry':
            return <path d={`M38 ${y + 5} Q50 ${y - 5} 62 ${y + 5}`} {...thin} strokeWidth={2.8} />;
        case 'confused':
            return <path d={`M38 ${y + 2} Q44 ${y - 3} 50 ${y + 2} T62 ${y + 2}`} {...thin} strokeWidth={2.8} />;
        case 'surprised':
            return <ellipse cx="50" cy={y + 3} rx="5.5" ry="7.5" fill="#5a1f2a" {...stroke} strokeWidth={2.2} />;
        case 'embarrassed':
            return <path d={`M41 ${y + 2} Q45.5 ${y - 2} 50 ${y + 2} Q54.5 ${y + 6} 59 ${y + 2}`} {...thin} strokeWidth={2.6} />;
        default:
            return <path d={`M41 ${y + 1} Q50 ${y + 5} 59 ${y + 1}`} {...thin} strokeWidth={2.6} />;
    }
}

function Extras({ look, skin }: { look: Look; skin: string }) {
    const has = (a: Look['accessories'][number]) => look.accessories.includes(a);
    return (
        <>
            {has('earrings') && (
                <>
                    <circle cx="21" cy="58" r="2.6" fill="#e9c46a" {...stroke} strokeWidth={1.6} />
                    <circle cx="79" cy="58" r="2.6" fill="#e9c46a" {...stroke} strokeWidth={1.6} />
                </>
            )}
            {has('pearls') &&
                [0, 1, 2, 3, 4, 5, 6].map((i) => {
                    const a = Math.PI * (0.12 + (i / 6) * 0.76);
                    return <circle key={i} cx={50 - Math.cos(a) * 17} cy={80 + Math.sin(a) * 13} r="2.7" fill="#fbf6ea" stroke={INK} strokeWidth="1.2" />;
                })}
            {has('napkin') && <path d="M34 83 L66 83 L50 106 Z" fill="#fffdf7" {...stroke} strokeWidth={2} />}
            {has('bowtie') && (
                <g>
                    <path d="M50 87 L36 80 L36 94 Z M50 87 L64 80 L64 94 Z" fill="#b5483a" {...stroke} strokeWidth={2} />
                    <circle cx="50" cy="87" r="3" fill="#8f2f42" {...stroke} strokeWidth={1.6} />
                </g>
            )}
            {has('camera') && (
                <g>
                    <path d="M34 84 L42 106 M66 84 L58 106" stroke="#444" strokeWidth="2.4" />
                    <rect x="36" y="98" width="28" height="14" rx="3" fill="#3a3a42" {...stroke} strokeWidth={2} />
                    <circle cx="50" cy="105" r="5" fill="#9fb4c8" {...stroke} strokeWidth={2} />
                    <circle cx="50" cy="105" r="2" fill="#2b2b3a" />
                </g>
            )}
            {has('antenna') && (
                <g>
                    <path d="M50 14 L50 3" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
                    <circle cx="50" cy="3.5" r="3.4" fill="#e0524b" {...stroke} strokeWidth={1.8} />
                    <circle cx="20" cy="48" r="3.6" fill="#8d9eae" {...stroke} strokeWidth={1.8} />
                    <circle cx="80" cy="48" r="3.6" fill="#8d9eae" {...stroke} strokeWidth={1.8} />
                </g>
            )}
            {has('stubble') &&
                [[38, 70], [43, 73], [50, 74], [57, 73], [62, 70], [34, 66], [66, 66]].map(([x, y]) => (
                    <circle key={`${x}${y}`} cx={x} cy={y} r="0.9" fill={shade(skin, -0.5)} />
                ))}
        </>
    );
}

function FaceFront({ look }: { look: Look }) {
    const has = (a: Look['accessories'][number]) => look.accessories.includes(a);
    return (
        <>
            {has('mustache') && (
                <path d="M37 62 Q43 56 50 61 Q57 56 63 62 Q57 66 50 63 Q43 66 37 62 Z" fill={look.hair} {...stroke} strokeWidth={1.8} />
            )}
            {has('glasses') && (
                <g fill="rgba(255,255,255,0.18)" stroke={INK} strokeWidth="2.2">
                    <circle cx="38" cy="47" r="10" />
                    <circle cx="62" cy="47" r="10" />
                    <path d="M48 47 L52 47" fill="none" />
                </g>
            )}
            {has('monocle') && (
                <g>
                    <circle cx="62" cy="47" r="10" fill="rgba(255,255,255,0.2)" stroke="#c9a24e" strokeWidth="2.6" />
                    <path d="M69 55 Q76 68 70 84" fill="none" stroke="#c9a24e" strokeWidth="1.4" />
                </g>
            )}
        </>
    );
}

// A guest seen from the chest up: clothes, hair, accessories and an expression.
export function Portrait({
    guestId,
    expression,
    skin,
    size = 80,
}: {
    guestId: string;
    expression: Expression;
    skin: string;
    size?: number;
}) {
    const uid = useId();
    const look = lookFor(guestId);
    const gradId = `skin-${uid.replace(/[^a-zA-Z0-9_-]/g, '')}`; // ids with colons break url(#...)
    const robot = look.top === 'robot';
    return (
        <svg viewBox="0 0 100 112" width={size} height={Math.round(size * 1.12)} aria-hidden="true">
            <defs>
                <radialGradient id={gradId} cx="38%" cy="32%" r="85%">
                    <stop offset="0%" stopColor={shade(skin, 0.28)} />
                    <stop offset="55%" stopColor={skin} />
                    <stop offset="100%" stopColor={shade(skin, -0.14)} />
                </radialGradient>
            </defs>
            <Hair look={look} back />
            <Torso look={look} skin={skin} />
            <path d="M42 72 L42 86 Q50 92 58 86 L58 72 Z" fill={shade(skin, -0.1)} {...stroke} />
            <ellipse cx="21" cy="50" rx="4.6" ry="6.6" fill={skin} {...stroke} />
            <ellipse cx="79" cy="50" rx="4.6" ry="6.6" fill={skin} {...stroke} />
            {robot ? (
                <rect x="21" y="16" width="58" height="62" rx="22" fill={`url(#${gradId})`} {...stroke} />
            ) : (
                <ellipse cx="50" cy="47" rx="29.5" ry="32" fill={`url(#${gradId})`} {...stroke} />
            )}
            <Hair look={look} back={false} />
            {(expression === 'embarrassed' || expression === 'happy') && (
                <>
                    <ellipse cx="29" cy="59" rx="6" ry="3.6" fill="#e58a8a" opacity="0.55" />
                    <ellipse cx="71" cy="59" rx="6" ry="3.6" fill="#e58a8a" opacity="0.55" />
                </>
            )}
            <Brows e={expression} />
            <Eyes e={expression} />
            <path d="M50 51 Q46 58 51 59" {...thin} strokeWidth={1.8} opacity="0.7" />
            <Mouth e={expression} />
            <FaceFront look={look} />
            <Extras look={look} skin={skin} />
        </svg>
    );
}

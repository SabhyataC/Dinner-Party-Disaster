import type { Guest } from '../../shared/types';
import { REL_STYLE, relKey, type Relationship } from '../../shared/relationships';
import { seatPosition } from '../../shared/table';

const RADIUS = 36; // same % Table.tsx uses to place seats
const TRIM = 12;   // gap kept around each portrait

const COLOR: Record<string, string> = {
    good: 'var(--happy)',
    bad: 'var(--unhappy)',
    muted: 'var(--wood-light)',
};

export function RelationshipWeb({
    seats,
    relationships,
    activeKey,
    flashKeys,
    onHover,
    onSelect,
}: {
    seats: (Guest | null)[];
    relationships: Relationship[];
    activeKey?: string | null | undefined;
    flashKeys?: string[] | undefined;
    onHover?: ((key: string | null) => void) | undefined;
    onSelect?: ((key: string) => void) | undefined;
}) {
    const seatOf = (id: string) => seats.findIndex((g) => g?.id === id);

    return (
        <svg className="rel-web" viewBox="0 0 100 100" aria-hidden="true">
            {relationships.map((r) => {
                const ia = seatOf(r.a);
                const ib = seatOf(r.b);
                if (ia < 0 || ib < 0) return null;

                const pa = seatPosition(ia);
                const pb = seatPosition(ib);
                const ax = 50 + pa.x * RADIUS;
                const ay = 50 + pa.y * RADIUS;
                const bx = 50 + pb.x * RADIUS;
                const by = 50 + pb.y * RADIUS;
                const len = Math.hypot(bx - ax, by - ay);
                const ux = (bx - ax) / len;
                const uy = (by - ay) / len;
                const x1 = ax + ux * TRIM;
                const y1 = ay + uy * TRIM;
                const x2 = bx - ux * TRIM;
                const y2 = by - uy * TRIM;
                const style = REL_STYLE[r.type];
                const k = relKey(r);
                const active = activeKey === k;
                const flash = flashKeys?.includes(k) ?? false;

                return (
                    <g key={`${k}-${ia}-${ib}-${r.type}`} className={flash ? 'rel-flash' : undefined}>
                        <line
                            className={`rel-line rel-${r.type}${active ? ' rel-active' : ''}`}
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={COLOR[style.token]}
                            style={{
                                strokeWidth: (style.dashed ? 1.5 : 2 + r.strength * 2) + (active ? 2 : 0),
                                strokeDasharray: style.dashed ? '4 5' : undefined,
                                strokeLinecap: style.dashed ? 'butt' : 'round',
                                vectorEffect: 'non-scaling-stroke',
                            }}
                        />
                        <line
                            className="rel-hit"
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            onPointerEnter={(e) => e.pointerType === 'mouse' && onHover?.(k)}
                            onPointerLeave={(e) => e.pointerType === 'mouse' && onHover?.(null)}
                            onClick={() => onSelect?.(k)}
                        />
                    </g>
                );
            })}
        </svg>
    );
}
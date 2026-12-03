import { REL_STYLE, type RelType } from '../../shared/relationships';

const COLOR: Record<string, string> = {
    good: 'var(--happy)',
    bad: 'var(--unhappy)',
    muted: 'var(--wood-light)',
};

const ITEMS: { type: RelType; label: string }[] = [
    { type: 'friend', label: 'Friends' },
    { type: 'hostile', label: 'Hostile' },
    { type: 'neutral', label: 'Neutral' },
    { type: 'unknown', label: 'Unknown' },
];

export function RelationshipLegend() {
    return (
        <ul className="rel-legend" aria-label="Relationship legend">
            {ITEMS.map(({ type, label }) => {
                const s = REL_STYLE[type];
                return (
                    <li key={type}>
                        <svg width="24" height="8" aria-hidden="true">
                            <line
                                x1="1"
                                y1="4"
                                x2="23"
                                y2="4"
                                stroke={COLOR[s.token]}
                                strokeWidth={type === 'unknown' ? 1.5 : 3}
                                strokeDasharray={s.dashed ? '4 4' : undefined}
                                strokeLinecap={s.dashed ? 'butt' : 'round'}
                            />
                        </svg>
                        {label}
                    </li>
                );
            })}
        </ul>
    );
}
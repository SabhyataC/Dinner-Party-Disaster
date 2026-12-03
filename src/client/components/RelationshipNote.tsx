import { GUESTS } from '../../shared/data/guests';
import type { Relationship } from '../../shared/relationships';

export function RelationshipNote({ rel }: { rel: Relationship | null }) {
    if (!rel) {
        return <p className="rel-note">Tap a line to see what connects two guests.</p>;
    }
    const nameOf = (id: string) => GUESTS.find((g) => g.id === id)?.name ?? id;
    const rule = GUESTS.flatMap((g) => g.rules).find((r) => r.id === rel.ruleId);
    const text =
        rel.type === 'unknown' || !rule
            ? 'Nothing is known about this pair yet.'
            : rule.description;
    return (
        <p className="rel-note">
            <strong>
                {nameOf(rel.a)} &amp; {nameOf(rel.b)}:
            </strong>{' '}
            {text}
        </p>
    );
}
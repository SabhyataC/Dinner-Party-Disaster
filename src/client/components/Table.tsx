import type { Guest } from '../../shared/types';
import { SEAT_COUNT, seatPosition } from '../../shared/table';
import { Face } from './Face';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { RelationshipWeb } from './RelationshipWeb';
import type { Relationship } from '../../shared/relationships';
import type { Reaction } from '../../shared/reactions';
import { moodColor } from '../moodColor';
import { moodBand, moodExpression } from '../../shared/mood';

function Seat({
    index,
    guest,
    mood,
    selected,
    reaction,
    onClick,

}: {
    index: number;
    guest: Guest | null;
    mood: number;
    selected: boolean;
    reaction: Reaction | undefined;
    onClick: () => void;
}) {
    const { setNodeRef: dropRef, isOver } = useDroppable({ id: `seat-${index}` });
    const { attributes, listeners, setNodeRef: dragRef, transform, isDragging } = useDraggable({
        id: guest?.id ?? `empty-${index}`,
        disabled: !guest,
    });
    const { x, y } = seatPosition(index);
    const cls = `seat ${guest ? 'occupied' : 'empty'}${selected ? ' selected' : ''}${isDragging ? ' dragging' : ''}`;

    return (
        <div
            ref={dropRef}
            className={`seat-slot${isOver ? ' over' : ''}${isDragging ? ' dragging' : ''}${reaction ? ' speaking' : ''}`}
            style={{ left: `${50 + x * 36}%`, top: `${50 + y * 36}%` }}
        >
            <button
                ref={dragRef}
                {...listeners}
                {...attributes}
                className={cls}
                style={{
                    transform: transform
                        ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
                        : undefined,
                }}
                onClick={onClick}
                aria-pressed={selected}
                aria-label={guest ? `Seat ${index + 1}: ${guest.name}` : `Seat ${index + 1}, empty`}
            >
                {guest ? (
                    <>
                        <span key={guest.id} className="seat-face">
                            <span className={`seat-react${reaction ? ` react-${reaction.expression}` : ''}`}>
                                <Face
                                    expression={reaction?.expression ?? moodExpression(mood, guest.defaultExpression)}
                                    skin={guest.skin}
                                    size={64}
                                />
                            </span>
                        </span>
                        <span className="seat-name">{guest.name}</span>
                        <span className={`mood-bar band-${moodBand(mood).id}`}>
                            <span
                                className="mood-fill"
                                style={{ width: `${mood}%`, background: moodColor(mood) }}
                            />
                        </span>
                    </>
                ) : (
                    <span>{index + 1}</span>
                )}
            </button>
            {reaction && (
                <div className="seat-bubble-pos" aria-live="polite">
                    <div className="bubble">{reaction.line}</div>
                </div>
            )}
        </div>
    );
}

export function Table({
    seats,
    selected,
    moods,
    relationships,
    reactions,
    flashKeys,
    activeRel,
    onRelHover,
    onRelSelect,
    onSeatClick,
}: {
    seats: (Guest | null)[];
    selected?: number | null;
    moods?: Record<string, number>; // guestId -> 0-100, falls back to startMood
    relationships?: Relationship[];
    reactions?: Record<string, Reaction> | undefined;
    flashKeys?: string[] | undefined;
    activeRel?: string | null | undefined;
    onRelHover?: ((key: string | null) => void) | undefined;
    onRelSelect?: ((key: string) => void) | undefined;
    onSeatClick?: (i: number) => void;
}) {
    return (
        <div className="table-wrap">
            <div className="table-top">
                <span className="table-center">🕯️</span>
            </div>
            {relationships && (
                <RelationshipWeb
                    seats={seats}
                    relationships={relationships}
                    activeKey={activeRel}
                    onHover={onRelHover}
                    onSelect={onRelSelect}
                    flashKeys={flashKeys}
                />
            )}
            {Array.from({ length: SEAT_COUNT }, (_, i) => {
                const guest = seats[i] ?? null;
                const mood = guest ? (moods?.[guest.id] ?? guest.startMood) : 0;
                return (
                    <Seat
                        key={i}
                        index={i}
                        guest={guest}
                        mood={mood}
                        selected={selected === i}
                        reaction={guest ? reactions?.[guest.id] : undefined}
                        onClick={() => onSeatClick?.(i)}
                    />
                );
            })}
        </div>
    );
}
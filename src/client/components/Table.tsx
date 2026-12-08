import type { Guest } from '../../shared/types';
import { SEAT_COUNT, seatPosition } from '../../shared/table';
import { Portrait } from './Portrait';
import { TableArt } from './TableArt';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { RelationshipWeb } from './RelationshipWeb';
import type { Relationship } from '../../shared/relationships';
import type { Reaction } from '../../shared/reactions';
import { moodColor } from '../moodColor';
import { moodBand, moodExpression } from '../../shared/mood';
import type { Expression } from '../../shared/types';
import { TableProp } from './TableProps';
import type { PropKind } from '../../shared/props';
import { CAMERA_IDENTITY, cameraTransform, type CameraView } from '../../shared/camera';

// A speech bubble on a seat. Sim bubbles carry a stage (in, hold, out) and can be loud.
export type BubbleView = { text: string; stage?: 'in' | 'hold' | 'out'; loud?: boolean };

function Seat({
    index,
    guest,
    mood,
    selected,
    reaction,
    simFace,
    lit,
    bubble,
    anim,
    onClick,

}: {
    index: number;
    guest: Guest | null;
    mood: number;
    selected: boolean;
    reaction: Reaction | undefined;
    simFace: Expression | null | undefined;
    lit: boolean;
    bubble: BubbleView | null | undefined;
    anim: string | undefined;
    onClick: () => void;
}) {
    const { setNodeRef: dropRef, isOver } = useDroppable({ id: `seat-${index}` });
    const { attributes, listeners, setNodeRef: dragRef, transform, isDragging } = useDraggable({
        id: guest?.id ?? `empty-${index}`,
        disabled: !guest,
    });
    const { x, y } = seatPosition(index);
    const side = x > 0.5 ? ' pos-right' : x < -0.5 ? ' pos-left' : '';
    const cls = `seat ${guest ? 'occupied' : 'empty'}${selected ? ' selected' : ''}${isDragging ? ' dragging' : ''}`;

    return (
        <div
            ref={dropRef}
            className={`seat-slot${isOver ? ' over' : ''}${isDragging ? ' dragging' : ''}${reaction || bubble ? ' speaking' : ''}`}
            style={{ left: `${50 + x * 40}%`, top: `${50 + y * 40}%` }}
        >
            <span className="chair" aria-hidden="true" />
            <button
                ref={dragRef}
                {...listeners}
                {...attributes}
                className={cls}
                style={{
                    transform: transform
                        ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
                        : undefined,
                    boxShadow: lit ? '0 0 0 4px #e7b86b, 0 0 18px #e7b86b' : undefined,
                    borderRadius: '16px',
                    transition: 'box-shadow .2s',
                }}
                onClick={onClick}
                aria-pressed={selected}
                // An empty seat can be tapped to place the selected guest, so it is not "disabled" or "draggable"
                aria-disabled={guest ? attributes['aria-disabled'] : false}
                aria-roledescription={guest ? attributes['aria-roledescription'] : 'seat'}
                aria-label={guest ? `Seat ${index + 1}: ${guest.name}` : `Seat ${index + 1}, empty`}
            >
                {guest ? (
                    <>
                        <span key={guest.id} className="seat-face">
                            <span className={`seat-react${reaction ? ` react-${reaction.expression}` : ''}${anim && anim !== 'idle' ? ` anim-${anim}` : ''}`}>
                                <Portrait
                                    guestId={guest.id}
                                    expression={simFace ?? reaction?.expression ?? moodExpression(mood, guest.defaultExpression)}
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
            {(bubble || reaction) && (
                <div className={`seat-bubble-pos${side}`} aria-live="polite">
                    <div className={`bubble${bubble?.stage ? ` bubble-${bubble.stage}` : ''}${bubble?.loud ? ' bubble-loud' : ''}`}>
                        {bubble?.text ?? reaction?.line}
                    </div>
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
    simFaces,
    lit,
    bubbles,
    anims,
    camera = CAMERA_IDENTITY,
    moment,
    flashKeys,
    props,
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
    simFaces?: Record<string, Expression | null> | undefined;
    lit?: string[] | undefined;
    bubbles?: Record<string, BubbleView> | undefined;
    anims?: Record<string, string> | undefined;
    camera?: CameraView | undefined;
    moment?: string | null | undefined;
    flashKeys?: string[] | undefined;
    props?: { plates: number[]; event: { seat: number; kind: PropKind } | null } | undefined;
    activeRel?: string | null | undefined;
    onRelHover?: ((key: string | null) => void) | undefined;
    onRelSelect?: ((key: string) => void) | undefined;
    onSeatClick?: (i: number) => void;
}) {
    return (
        <div
            className={`table-wrap${moment ? ` moment-${moment}` : ''}`}
            style={{ transform: cameraTransform(camera) }}
        >
            <div className="table-top">
                <TableArt />
            </div>
            {props?.event && <TableProp key={`event-${props.event.seat}-${props.event.kind}`} seat={props.event.seat} kind={props.event.kind} big />}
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
                        simFace={guest ? simFaces?.[guest.id] : undefined}
                        lit={!!guest && !!lit?.includes(guest.id)}
                        bubble={guest ? bubbles?.[guest.id] : undefined}
                        anim={guest ? anims?.[guest.id] : undefined}
                        onClick={() => onSeatClick?.(i)}
                    />
                );
            })}
        </div>
    );
}
import { useDraggable } from '@dnd-kit/core';
import type { Guest } from '../../shared/types';
import { Face } from './Face';

export function DraggableGuest({
    guest,
    selected,
    onClick,
}: {
    guest: Guest;
    selected: boolean;
    onClick: () => void;
}) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: guest.id,
    });
    return (
        <button
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            onClick={onClick}
            className={`guest-chip${selected ? ' selected' : ''}${isDragging ? ' dragging' : ''}`}
            style={{
                transform: transform
                    ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
                    : undefined,
            }}
        >
            <Face expression={guest.defaultExpression} skin={guest.skin} size={56} />
            {guest.name}
        </button>
    );
}
import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';

export function Tray({ children, empty }: { children: ReactNode; empty?: boolean }) {
    const { setNodeRef, isOver } = useDroppable({ id: 'tray' });
    return (
        <div
            ref={setNodeRef}
            className={`tray${isOver ? ' over' : ''}`}
        >
            {empty ? <span className="tray-empty">Everyone is seated. Drag a guest here to unseat them.</span> : children}
        </div>
    );
}
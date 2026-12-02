import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';

export function Tray({ children }: { children: ReactNode }) {
    const { setNodeRef, isOver } = useDroppable({ id: 'tray' });
    return (
        <div
            ref={setNodeRef}
            className={`tray flex flex-wrap justify-center gap-2 min-h-[100px]${isOver ? ' over' : ''}`}
        >
            {children}
        </div>
    );
}
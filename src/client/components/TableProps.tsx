import { seatPosition } from '../../shared/table';
import type { ReactElement } from 'react';
import type { PropKind } from '../../shared/props';

const Plate = () => (
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
        <circle cx="20" cy="20" r="17" fill="#fbf6ea" stroke="#8a6a4a" strokeWidth="2" />
        <circle cx="20" cy="20" r="10" fill="none" stroke="#d9c7a6" strokeWidth="1.5" />
    </svg>
);

const Soup = () => (
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
        <ellipse cx="20" cy="32" rx="16" ry="3.5" fill="#8a6a4a" opacity="0.35" />
        <path d="M5 18 H35 C35 28 28 33 20 33 C12 33 5 28 5 18 Z" fill="#fbf6ea" stroke="#8a6a4a" strokeWidth="2" />
        <ellipse cx="20" cy="18" rx="15" ry="4" fill="#d9822b" stroke="#8a6a4a" strokeWidth="1.5" />
        <path d="M14 11 q-2 -3 0 -6 M21 12 q-2 -3 0 -7 M28 11 q-2 -3 0 -6" stroke="#8a6a4a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
);

const Bread = () => (
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
        <ellipse cx="20" cy="22" rx="16" ry="11" fill="#d9a05b" stroke="#8a5a2b" strokeWidth="2" />
        <path d="M11 17 q3 -3 5 1 M18 15 q3 -3 5 1 M25 17 q3 -3 5 1" stroke="#8a5a2b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
);

const Glass = () => (
    <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
        <path d="M10 6 H30 L27 22 C26 26 14 26 13 22 Z" fill="#e8f1f5" fillOpacity="0.8" stroke="#6b8794" strokeWidth="2" />
        <path d="M12 12 H28 L26.5 21 C25.5 24 14.5 24 13.5 21 Z" fill="#9c2f3f" opacity="0.85" />
        <path d="M20 25 V34 M13 34 H27" stroke="#6b8794" strokeWidth="2" strokeLinecap="round" />
    </svg>
);

const ART: Record<PropKind, () => ReactElement> = { plate: Plate, soup: Soup, bread: Bread, glass: Glass };

// Sits between a seat and the table centre. `big` is the prop for the current event.
export function TableProp({ seat, kind, big }: { seat: number; kind: PropKind; big?: boolean }) {
    const { x, y } = seatPosition(seat);
    const Art = ART[kind];
    return (
        <div
            className={`table-prop${big ? ' table-prop-big' : ''}`}
            style={{ left: `${50 + x * 16}%`, top: `${50 + y * 16}%` }}
            aria-hidden="true"
        >
            <Art />
        </div>
    );
}

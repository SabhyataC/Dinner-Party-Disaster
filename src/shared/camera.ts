import { seatPosition } from './table';

// The camera is a zoom and a small pan on the table. It never moves far, so the whole
// table stays readable. x and y are percentages of the table's own size.
export type CameraView = { x: number; y: number; scale: number };

export const CAMERA_IDENTITY: CameraView = { x: 0, y: 0, scale: 1 };
export const MAX_ZOOM = 1.3;
export const MAX_SHIFT = 12;       // percent
const SEAT_RADIUS = 36;            // seats sit at 36% of the table size from the centre (see Table)
const FOLLOW = 0.45;               // how much of the way the camera pans toward the action

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

// Frames the guests involved. Two guests across the table cancel out and the camera just zooms.
export function cameraView(seats: readonly number[], zoom: number): CameraView {
    const s = clamp(Number.isFinite(zoom) ? zoom : 1, 1, MAX_ZOOM);
    if (seats.length === 0 || s === 1) return CAMERA_IDENTITY;
    const pts = seats.map(seatPosition);
    const cx = (pts.reduce((n, p) => n + p.x, 0) / pts.length) * SEAT_RADIUS;
    const cy = (pts.reduce((n, p) => n + p.y, 0) / pts.length) * SEAT_RADIUS;
    return {
        x: round(clamp(-cx * s * FOLLOW, -MAX_SHIFT, MAX_SHIFT)),
        y: round(clamp(-cy * s * FOLLOW, -MAX_SHIFT, MAX_SHIFT)),
        scale: round(s),
    };
}

const round = (n: number) => Math.round(n * 100) / 100 + 0; // + 0 turns -0 into 0

export const cameraTransform = (v: CameraView): string =>
    `translate(${v.x}%, ${v.y}%) scale(${v.scale})`;

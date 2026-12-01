import type { Guest } from '../../shared/types';
import { SEAT_COUNT, seatPosition } from '../../shared/table';
import { Face } from './Face';

export function Table({
    seats,
    selected,
    onSeatClick,
}: {
    seats: (Guest | null)[];
    selected?: number | null;
    onSeatClick?: (i: number) => void;
}) {
    return (
        <div className="table-wrap">
            <div className="table-top" />
            {Array.from({ length: SEAT_COUNT }, (_, i) => {
                const { x, y } = seatPosition(i);
                const guest = seats[i] ?? null;
                const cls = `seat${guest ? '' : ' empty'}${selected === i ? ' selected' : ''}`;
                return (
                    <button
                        key={i}
                        className={cls}
                        style={{ left: `${50 + x * 36}%`, top: `${50 + y * 36}%` }}
                        onClick={() => onSeatClick?.(i)}
                    >
                        {guest ? (
                            <>
                                <Face expression="neutral" skin={guest.skin} size={64} />
                                <span>{guest.name}</span>
                            </>
                        ) : (
                            <span>{i + 1}</span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
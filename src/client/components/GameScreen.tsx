import { useState } from 'react';
import { GUESTS } from '../../shared/data/guests';
import { emptySeating, isComplete, placeGuest } from '../../shared/placement';
import { Table } from './Table';
import { Face } from './Face';

export function GameScreen() {
    const [seating, setSeating] = useState(emptySeating());
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [selectedSeat, setSelectedSeat] = useState<number | null>(null);

    const seats = seating.map((id) => GUESTS.find((g) => g.id === id) ?? null);
    const unseated = GUESTS.filter((g) => !seating.includes(g.id));

    function clearSelection() {
        setSelectedId(null);
        setSelectedSeat(null);
    }

    function onSeatClick(i: number) {
        if (selectedId) {
            setSeating(placeGuest(seating, selectedId, i));
            clearSelection();
        } else {
            setSelectedSeat(i);
            setSelectedId(seating[i] ?? null);
        }
    }

    function onGuestClick(id: string) {
        if (selectedSeat !== null && seating[selectedSeat] === null) {
            setSeating(placeGuest(seating, id, selectedSeat));
            clearSelection();
        } else {
            setSelectedId(id);
            setSelectedSeat(null);
        }
    }

    function reset() {
        setSeating(emptySeating());
        clearSelection();
    }

    return (
        <div
            style={{ background: 'var(--bg)' }}
            className="min-h-screen p-3 flex flex-col items-center gap-3"
        >
            <h1
                style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}
                className="text-2xl font-bold"
            >
                Dinner Party Disaster
            </h1>

            <Table seats={seats} selected={selectedSeat} onSeatClick={onSeatClick} />

            <div className="flex flex-wrap justify-center gap-2 min-h-[100px]">
                {unseated.map((g) => (
                    <button
                        key={g.id}
                        onClick={() => onGuestClick(g.id)}
                        style={{
                            border:
                                selectedId === g.id
                                    ? '3px solid var(--gold)'
                                    : '3px solid transparent',
                            borderRadius: 'var(--radius)',
                            color: 'var(--ink)',
                            fontSize: '0.7rem',
                        }}
                        className="flex flex-col items-center cursor-pointer"
                    >
                        <Face expression="neutral" skin={g.skin} size={56} />
                        {g.name}
                    </button>
                ))}
            </div>

            <div className="flex gap-3">
                <button className="dpd-btn" onClick={reset}>
                    Reset
                </button>
                <button className="dpd-btn" disabled={!isComplete(seating)}>
                    Serve
                </button>
            </div>
        </div>
    );
}
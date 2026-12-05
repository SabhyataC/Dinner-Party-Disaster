import { GUESTS } from '../../shared/data/guests';
import { Table } from './Table';
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { DraggableGuest } from './DraggableGuest';
import { GuestPanel } from './GuestPanel';
import { Header } from './Header';
import { ActionPanel } from './ActionPanel';
import { Tray } from './Tray';
import { RelationshipLegend } from './RelationshipLegend';
import { RelationshipNote } from './RelationshipNote';
import { emptySeating, placeGuest, unseatGuest, type Seating } from '../../shared/placement';
import { computeMoods } from '../../shared/mood';
import { useReactions } from '../hooks/useReactions';
import { visibleRelationships, relKey } from '../../shared/relationships';
import { HintPanel } from './HintPanel';
import { nextHint, MAX_HINTS } from '../../shared/hints';
import { seatingStatus } from '../../shared/status';
import { FeedbackLine } from './FeedbackLine';
import { useMemo, useRef, useState } from 'react';
import { dailyId } from '../../shared/daily';
import { ResultsPanel } from './ResultsPanel';
import { buildResults, canServeAgain, type DinnerResults, type ServingRecord } from '../../shared/results';
import { runDinner } from '../../shared/simulation/simulate';
import { buildDialogue } from '../../shared/simulation/dialogue';
import { snapshotRules } from '../../shared/simulation/snapshot';
import { seedFor } from '../../shared/simulation/rng';
import type { SimState } from '../../shared/simulation/types';
import { useDinnerPlayback } from '../hooks/useDinnerPlayback';
import type { Expression } from '../../shared/types';

export function GameScreen() {
    const challengeId = dailyId();
    const [seating, setSeating] = useState(emptySeating());
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
    const [discovered, setDiscovered] = useState<string[]>([]);
    const [hintsUsed, setHintsUsed] = useState(0);
    const [hintLog, setHintLog] = useState<string[]>([]);
    const [attemptsUsed, setAttemptsUsed] = useState(0);
    const [revealed, setRevealed] = useState<string[]>([]);
    const [results, setResults] = useState<DinnerResults | null>(null);
    const [history, setHistory] = useState<ServingRecord[]>([]);
    const fresh = useRef(false); // true only for a real serving, not a replay
    const seatingAtServe = useRef<Seating>(emptySeating());
    const { active, react, clear: clearReactions } = useReactions();
    const [sim, setSim] = useState<SimState | null>(null);
    const { frame, playing, play } = useDinnerPlayback(sim, finishDinner);
    const lines = useMemo(() => (sim ? buildDialogue(sim, GUESTS) : {}), [sim]);
    const moods = computeMoods(seating);
    const status = seatingStatus(seating);
    const reactions = Object.values(active);
    const latest = reactions[reactions.length - 1];
    const latestHint = hintLog[hintLog.length - 1];
    const baseFeedback = latest
        ? `${GUESTS.find((g) => g.id === latest.guestId)?.name}: “${latest.line}”` +
        (latest.moodDelta !== 0 ? ` (mood ${latest.moodDelta > 0 ? '+' : ''}${latest.moodDelta})` : '')
        : latestHint
            ? `Discovered: ${latestHint}`
            : null;

    const speaker = frame?.bubble
        ? GUESTS.find((g) => g.id === frame.bubble!.guestId)?.name
        : null;
    const line = frame?.activeEventId ? lines[frame.activeEventId] : null;
    const dinnerText =
        playing && frame
            ? `${frame.windowLabel}${line ? ` — ${speaker}: “${line}”` : ''}`
            : null;

    const simFaces: Record<string, Expression | null> | undefined =
        playing && frame
            ? Object.fromEntries(
                Object.entries(frame.guests).map(([id, st]) => [
                    id,
                    st === 'idle' || st === 'speaking' ? null : st,
                ]),
            )
            : undefined;
    const lit = playing && frame ? frame.highlight : undefined;

    const bubbles: Record<string, string> | undefined =
        playing && frame?.bubble && line ? { [frame.bubble.guestId]: line } : undefined;

    const feedback = dinnerText ?? baseFeedback;
    const [selectedRel, setSelectedRel] = useState<string | null>(null);
    const [hoverRel, setHoverRel] = useState<string | null>(null);

    const seats = seating.map((id) => GUESTS.find((g) => g.id === id) ?? null);
    const unseated = GUESTS.filter((g) => !seating.includes(g.id));
    const selectedGuest = GUESTS.find((g) => g.id === selectedId) ?? null;
    // Test values for now; 3.5 reactions and 3.7 hints will fill these in.


    const rels = visibleRelationships(new Set(discovered));
    const activeKey = hoverRel ?? selectedRel;
    const activeRelObj =
        rels.find((r) => relKey(r) === activeKey && seating.includes(r.a) && seating.includes(r.b)) ?? null;
    const flashKeys = Object.values(active).map((r) => [r.guestId, r.other].sort().join('|'));


    function applySeating(next: Seating) {
        react(seating, next);
        setSeating(next);
    }

    function clearSelection() {
        setSelectedId(null);
        setSelectedSeat(null);
    }

    function onSeatClick(i: number) {
        if (selectedId) {
            applySeating(placeGuest(seating, selectedId, i));
            clearSelection();
        } else {
            setSelectedSeat(i);
            setSelectedId(seating[i] ?? null);
        }
    }

    function onGuestClick(id: string) {
        if (selectedSeat !== null && seating[selectedSeat] === null) {
            applySeating(placeGuest(seating, id, selectedSeat));
            clearSelection();
        } else {
            setSelectedId(id);
            setSelectedSeat(null);
        }
    }

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
    );

    function onDragEnd(e: DragEndEvent) {
        if (!e.over) return;
        const id = String(e.active.id);
        if (e.over.id === 'tray') {
            applySeating(unseatGuest(seating, id));
        } else {
            const seat = Number(String(e.over.id).replace('seat-', ''));
            applySeating(placeGuest(seating, id, seat));
        }
        clearSelection();
    }

    function giveHint() {
        const rule = nextHint(discovered, hintsUsed);
        if (!rule) return;
        setDiscovered((d) => [...d, rule.id]);
        setHintsUsed((n) => n + 1);
        setHintLog((l) => [...l, rule.hint]);
    }

    function finishDinner() {
        if (!sim) return;
        const r = buildResults(seatingAtServe.current, sim, attemptsUsed);
        setResults(r);
        if (!fresh.current) return;
        fresh.current = false;
        setRevealed((cur) => [...new Set([...cur, ...r.secrets])]);
        setHistory((h) => [...h, { serving: r.score.serving, total: r.score.total, caption: r.caption }]);
    }

    function serve() {
        if (!status.canServe || !canServeAgain(attemptsUsed) || playing) return;
        fresh.current = true;
        seatingAtServe.current = seating;
        setResults(null);
        setAttemptsUsed((n) => n + 1);
        setSim(runDinner(GUESTS, seating, snapshotRules(seating), seedFor(challengeId)));
        play();
    }

    function replay(speed: number) {
        if (playing || !sim) return;
        play(speed);
    }

    function reset() {
        if (playing) return;
        setSeating(emptySeating());
        clearReactions();
        clearSelection();
        setSelectedRel(null);
    }

    return (
        <div
            style={{ background: 'var(--bg)' }}
            className="min-h-screen p-3 flex flex-col items-center gap-3"
        >
            <DndContext sensors={sensors} onDragEnd={onDragEnd}>
                <Header />

                <Table
                    seats={seats}
                    selected={selectedSeat}
                    relationships={rels}
                    activeRel={activeRelObj ? activeKey : null}
                    onRelHover={setHoverRel}
                    onRelSelect={(k) => setSelectedRel((p) => (p === k ? null : k))}
                    onSeatClick={onSeatClick}
                    moods={moods}
                    reactions={active}
                    simFaces={simFaces}
                    lit={lit}
                    bubbles={bubbles}
                    flashKeys={flashKeys}
                />
                <RelationshipLegend />
                <RelationshipNote rel={activeRelObj} />
                <FeedbackLine text={feedback} />

                <Tray>
                    {unseated.map((g) => (
                        <DraggableGuest
                            key={g.id}
                            guest={g}
                            selected={selectedId === g.id}
                            onClick={() => onGuestClick(g.id)}
                        />
                    ))}
                </Tray>
                <GuestPanel
                    key={selectedGuest?.id ?? 'none'}
                    guest={selectedGuest}
                    discovered={discovered}
                    secretRevealed={selectedGuest ? revealed.includes(selectedGuest.id) : false}
                    onClose={clearSelection}
                    mood={selectedGuest ? moods[selectedGuest.id] : undefined}
                    reaction={selectedGuest ? active[selectedGuest.id]?.line : undefined}
                />

                <HintPanel
                    hints={hintLog}
                    known={discovered.length}
                    total={GUESTS.reduce((n, g) => n + g.rules.length, 0)}
                />
                {results && !playing && (
                    <ResultsPanel
                        results={results}
                        history={history}
                        challengeId={challengeId}
                        revealed={revealed}
                        onReplay={() => replay(1)}
                        onSlowReplay={() => replay(0.4)}
                        onRetry={() => setResults(null)}
                    />
                )}
                <ActionPanel
                    status={status}
                    onReset={reset}
                    onHint={giveHint}
                    hintsLeft={MAX_HINTS - hintsUsed}
                    canHint={nextHint(discovered, hintsUsed) !== null}
                    onServe={serve}
                    attemptsLeft={3 - attemptsUsed}
                />
            </DndContext>
        </div>
    );
}
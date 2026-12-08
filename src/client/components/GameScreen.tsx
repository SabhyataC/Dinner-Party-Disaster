import { puzzleFor } from '../../shared/puzzles';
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
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSound } from '../hooks/useSound';
import { play as playCue, setAmbience } from '../audio';
import { cueForEvent } from '../../shared/sound';
import type { BubbleView } from './Table';
import { animFor, momentFor } from '../../shared/animation';
import { CAMERA_IDENTITY, cameraView } from '../../shared/camera';
import { EVENT_TEMPLATES } from '../../shared/simulation/templates';
import type { PlaybackMode } from '../../shared/replay';
import type { InitResponse } from '../../shared/api';
import { StatsPanel } from './StatsPanel';
import { TutorialCard } from './TutorialCard';
import { FIRST_STEP, tutorialReduce, type TutorialEvent, type TutorialStep } from '../../shared/tutorial';
import { markTutorialSeen, tutorialSeen } from '../tutorialStorage';
import { saveHintsOnServer, serveOnServer, useGameServer } from '../hooks/useGameServer';
import { EMPTY_COMMUNITY, EMPTY_PROGRESS, EMPTY_STATS, parseSeating, type Board, type CommunityStats, type PlayerStats } from '../../shared/progress';
import { dailyId } from '../../shared/daily';
import { ResultsPanel } from './ResultsPanel';
import { InfoSheet } from './InfoSheet';
import { GuestMini } from './GuestMini';
import { Intro } from './Intro';
import { DailyComplete } from './DailyComplete';
import { dayStatus } from '../../shared/entry';
import { restoreServing } from '../../shared/restore';
import { propFor } from '../../shared/props';
import { MAX_SERVINGS } from '../../shared/scoring';
import { buildResults, canServeAgain, type DinnerResults, type ServingRecord } from '../../shared/results';
import { runDinner } from '../../shared/simulation/simulate';
import { buildDialogue } from '../../shared/simulation/dialogue';
import { snapshotRules } from '../../shared/simulation/snapshot';
import { seedFor } from '../../shared/simulation/rng';
import type { SimState } from '../../shared/simulation/types';
import { useDinnerPlayback } from '../hooks/useDinnerPlayback';
import type { Expression } from '../../shared/types';

// Waits for the saved state so the board can start from it. If the server is not there
// (outside Reddit, or a failed request) the game still plays, just without saving.
export function GameScreen() {
    const server = useGameServer();
    if (server.status === 'loading') {
        return <div className="min-h-screen flex items-center justify-center" style={{ color: 'var(--ink)' }}>Setting the table…</div>;
    }
    return <GameBoard init={server.status === 'ready' ? server.init : null} />;
}

function GameBoard({ init }: { init: InitResponse | null }) {
    const challengeId = init?.challengeId ?? dailyId();
    const username = init?.username ?? null;
    const { guests: GUESTS, title } = useMemo(() => puzzleFor(challengeId), [challengeId]);
    const [stats, setStats] = useState<PlayerStats>(init?.stats ?? EMPTY_STATS);
    const [board, setBoard] = useState<Board>(init?.board ?? { top: [], me: null });
    const [busy, setBusy] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [community, setCommunity] = useState<CommunityStats>(init?.community ?? EMPTY_COMMUNITY);
    const pending = useRef<{ results: DinnerResults; stats: PlayerStats; board: Board; community: CommunityStats } | null>(null);
    const saved = init?.progress ?? EMPTY_PROGRESS;
    const lastServing = saved.servings[saved.servings.length - 1];
    const [seating, setSeating] = useState<Seating>(() => (lastServing ? parseSeating(lastServing.seating) : null) ?? emptySeating());
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
    const [discovered, setDiscovered] = useState<string[]>(saved.discovered);
    const [hintsUsed, setHintsUsed] = useState(saved.hintsUsed);
    const [hintLog, setHintLog] = useState<string[]>(() => {
        const rules = GUESTS.flatMap((g) => g.rules);
        return saved.discovered.flatMap((id) => rules.find((r) => r.id === id)?.hint ?? []);
    });
    const [attemptsUsed, setAttemptsUsed] = useState(saved.servings.length);
    const [revealed, setRevealed] = useState<string[]>(() => [...new Set(saved.servings.flatMap((x) => x.secrets))]);
    // A player who comes back after finishing a serving sees that result again, and can replay or share it.
    const [restored] = useState(() => (lastServing ? restoreServing(challengeId, lastServing) : null));
    const [results, setResults] = useState<DinnerResults | null>(restored?.results ?? null);
    const [intro, setIntro] = useState(saved.servings.length === 0);
    const [resultsOpen, setResultsOpen] = useState(true);
    const [infoOpen, setInfoOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [shared, setShared] = useState(init?.shared ?? false);
    const sound = useSound();
    const [history, setHistory] = useState<ServingRecord[]>(() =>
        saved.servings.map((x) => ({ serving: x.serving, total: x.total, caption: x.caption })));
    const fresh = useRef(false); // true only for a real serving, not a replay
    const seatingAtServe = useRef<Seating>(restored?.seating ?? emptySeating());
    const topRef = useRef<HTMLDivElement>(null);
    const [tut, setTut] = useState<TutorialStep | null>(() => (tutorialSeen() ? null : FIRST_STEP));

    // Events are applied one after another, so several can happen in one tap (seat, then full table)
    function tutorial(...events: TutorialEvent[]) {
        const next = events.reduce<TutorialStep | null>(tutorialReduce, tut);
        if (next === tut) return;
        setTut(next);
        if (next === null) markTutorialSeen();
    }

    function restartTutorial() {
        const seated = seating.filter((id) => id !== null).length;
        const catchUp: TutorialEvent[] = [];
        if (seated > 0) catchUp.push('select', 'seat');
        if (seated === 6) catchUp.push('full');
        setTut(catchUp.reduce<TutorialStep | null>(tutorialReduce, FIRST_STEP));
    }
    const [served, setServed] = useState<Seating>(restored?.seating ?? emptySeating());
    const { active, react, clear: clearReactions } = useReactions(GUESTS);
    const [sim, setSim] = useState<SimState | null>(restored?.sim ?? null);
    const { frame, playing, paused, play, restart, skip, togglePause } = useDinnerPlayback(sim, finishDinner);
    const [replaying, setReplaying] = useState(false);
    const lines = useMemo(() => (sim ? buildDialogue(sim, GUESTS) : {}), [sim, GUESTS]);
    const moods = computeMoods(seating, GUESTS);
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

    const activeEvent = playing && frame?.activeEventId && sim ? sim.events[frame.activeEventId] : undefined;
    const severity = activeEvent?.severity ?? 0;
    const climax = playing && frame?.windowKey === 'climax';

    const bubbles: Record<string, BubbleView> | undefined =
        playing && frame?.bubble && line
            ? { [frame.bubble.guestId]: { text: line, stage: frame.bubble.stage, loud: severity >= 4 } }
            : undefined;

    // One animation per guest, picked by layer so they never fight (see shared/animation.ts)
    const anims: Record<string, string> | undefined =
        playing && frame
            ? Object.fromEntries(
                GUESTS.map((g) => [
                    g.id,
                    animFor({
                        state: frame.guests[g.id] ?? 'idle',
                        inEvent: frame.highlight.includes(g.id),
                        severity,
                        climax,
                        guestId: g.id,
                    }).key,
                ]),
            )
            : undefined;

    const camera = playing && frame ? cameraView(frame.camera.seats, frame.camera.zoom) : CAMERA_IDENTITY;
    const moment =
        playing && frame && activeEvent
            ? momentFor(EVENT_TEMPLATES[activeEvent.templateId]?.type ?? null, frame.chain?.step ?? 0, climax)
            : null;

    const propsView =
        playing && frame
            ? {
                plates: [] as number[],
                event: (() => {
                    const kind = activeEvent ? propFor(activeEvent.templateId) : null;
                    const first = activeEvent?.guestIds[0];
                    const seat = first ? seating.indexOf(first) : -1;
                    return kind && seat >= 0 ? { seat, kind } : null;
                })(),
            }
            : undefined;

    // Sound follows the dinner: room murmur while it plays, and one cue as each event starts
    const eventCue = activeEvent
        ? cueForEvent(EVENT_TEMPLATES[activeEvent.templateId]?.type ?? null, frame?.chain?.step ?? 0, climax)
        : null;
    const activeEventId = activeEvent?.id ?? null;
    useEffect(() => {
        if (activeEventId && eventCue) playCue(eventCue);
    }, [activeEventId, eventCue]);
    useEffect(() => {
        setAmbience(playing);
        return () => setAmbience(false);
    }, [playing]);

    const feedback = dinnerText ?? baseFeedback;
    const [selectedRel, setSelectedRel] = useState<string | null>(null);
    const [hoverRel, setHoverRel] = useState<string | null>(null);

    const seats = seating.map((id) => GUESTS.find((g) => g.id === id) ?? null);
    const unseated = GUESTS.filter((g) => !seating.includes(g.id));
    const selectedGuest = GUESTS.find((g) => g.id === selectedId) ?? null;
    // Test values for now; 3.5 reactions and 3.7 hints will fill these in.


    const rels = visibleRelationships(new Set(discovered), GUESTS);
    const activeKey = hoverRel ?? selectedRel;
    const activeRelObj =
        rels.find((r) => relKey(r) === activeKey && seating.includes(r.a) && seating.includes(r.b)) ?? null;
    const flashKeys = Object.values(active).map((r) => [r.guestId, r.other].sort().join('|'));


    function applySeating(next: Seating) {
        react(seating, next);
        playCue(next.filter((id) => id !== null).length < seating.filter((id) => id !== null).length ? 'unseat' : 'seat');
        setSeating(next);
        const seated = next.filter((id) => id !== null).length;
        if (seated > 0) tutorial('seat', ...(seated === 6 ? (['full'] as const) : []));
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
            playCue('select');
            tutorial('select');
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
        const rule = nextHint(discovered, hintsUsed, GUESTS);
        if (!rule) return;
        setDiscovered((d) => [...d, rule.id]);
        setHintsUsed((n) => n + 1);
        setHintLog((l) => [...l, rule.hint]);
        playCue('hint');
        tutorial('hint');
        if (init) saveHintsOnServer([...discovered, rule.id], hintsUsed + 1);
    }

    function finishDinner() {
        if (!sim) return;
        const fromServer = pending.current;
        const r = fromServer?.results ?? buildResults(seatingAtServe.current, sim, attemptsUsed, GUESTS);
        if (fromServer) {
            setStats(fromServer.stats);
            setBoard(fromServer.board);
            setCommunity(fromServer.community);
            pending.current = null;
        }
        setResults(r);
        setResultsOpen(true);
        setReplaying(false);
        playCue(r.perfect ? 'perfect' : 'results');
        tutorial('finish');
        if (!fresh.current) return;
        fresh.current = false;
        setRevealed((cur) => [...new Set([...cur, ...r.secrets])]);
        setHistory((h) => [...h, { serving: r.score.serving, total: r.score.total, caption: r.caption }]);
    }

    async function serve() {
        if (!status.canServe || !canServeAgain(attemptsUsed) || playing || busy) return;
        setNotice(null);
        let seed = challengeId;
        pending.current = null;
        if (init && username) {
            setBusy(true);
            const out = await serveOnServer(seating);
            setBusy(false);
            if (out.kind === 'no_servings') {
                setAttemptsUsed(3);
                setNotice('No servings left today. Come back tomorrow for a new dinner.');
                return;
            }
            if (out.kind === 'ok') {
                pending.current = { results: out.data.results, stats: out.data.stats, board: out.data.board, community: out.data.community };
                seed = out.data.challengeId;
            } else {
                setNotice(`This dinner will not be saved (${out.reason}).`);
            }
        }
        fresh.current = true;
        playCue('serve');
        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        seatingAtServe.current = seating;
        setServed(seating);
        tutorial('serve');
        setResults(null);
        setAttemptsUsed((n) => n + 1);
        setSim(runDinner(GUESTS, seating, snapshotRules(seating, GUESTS), seedFor(seed)));
        play();
    }

    function replay(speed: number, mode: PlaybackMode = 'dinner') {
        if (playing || !sim) return;
        fresh.current = false;
        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setReplaying(true);
        play(speed, mode);
    }

    function reset() {
        if (playing) return;
        setSeating(emptySeating());
        clearReactions();
        clearSelection();
        setSelectedRel(null);
    }

    const day = dayStatus(history);
    if (intro) return <Intro title={title} challengeId={challengeId} guests={GUESTS} onStart={() => setIntro(false)} />;

    const slotGuest = !!selectedGuest;
    const exhausted = attemptsUsed >= MAX_SERVINGS && !playing;

    return (
        <div ref={topRef} className="shell">
            <DndContext sensors={sensors} onDragEnd={onDragEnd}>
                <Header onHelp={restartTutorial} onInfo={() => setInfoOpen(true)} sfxOn={sound.prefs.sfx} musicOn={sound.prefs.music} onToggleSfx={sound.toggleSfx} onToggleMusic={sound.toggleMusic} title={title} challengeId={challengeId} />

                <main className="stage">
                    <div className="table-area">
                    <Table
                        seats={seats}
                        selected={selectedSeat}
                        relationships={rels}
                        activeRel={activeRelObj ? activeKey : null}
                        onRelHover={setHoverRel}
                        onRelSelect={(k) => {
                            setSelectedRel((p) => (p === k ? null : k));
                            tutorial('web');
                        }}
                        onSeatClick={onSeatClick}
                        moods={moods}
                        reactions={active}
                        simFaces={simFaces}
                        lit={lit}
                        bubbles={bubbles}
                        anims={anims}
                        camera={camera}
                        moment={moment}
                        flashKeys={flashKeys}
                        props={propsView}
                    />
                    </div>

                    <div className="slot">
                        {tut ? (
                            <TutorialCard
                                step={tut}
                                onNext={() => tutorial('next')}
                                onDone={() => tutorial('done')}
                                onSkip={() => {
                                    setTut(null);
                                    markTutorialSeen();
                                }}
                            />
                        ) : slotGuest ? (
                            <GuestMini
                                key={selectedGuest.id}
                                guest={selectedGuest}
                                mood={moods[selectedGuest.id]}
                                reaction={active[selectedGuest.id]?.line}
                                onMore={() => setProfileOpen(true)}
                                onClose={clearSelection}
                            />
                        ) : activeRelObj ? (
                            <RelationshipNote rel={activeRelObj} guests={GUESTS} />
                        ) : exhausted ? (
                            <DailyComplete best={day.best} stats={stats} board={board} username={username} />
                        ) : (
                            <>
                                <FeedbackLine text={notice ?? feedback} />
                                <RelationshipLegend />
                            </>
                        )}
                    </div>

                    <Tray empty={unseated.length === 0}>
                        {unseated.map((g) => (
                            <DraggableGuest
                                key={g.id}
                                guest={g}
                                selected={selectedId === g.id}
                                onClick={() => onGuestClick(g.id)}
                            />
                        ))}
                    </Tray>
                </main>

                <ActionPanel
                    status={{ ...status, canServe: status.canServe && !busy }}
                    onReset={reset}
                    onHint={giveHint}
                    hintsLeft={MAX_HINTS - hintsUsed}
                    canHint={nextHint(discovered, hintsUsed, GUESTS) !== null}
                    onServe={() => void serve()}
                    attemptsLeft={3 - attemptsUsed}
                    replay={playing && replaying ? { paused, onPause: togglePause, onRestart: restart, onExit: skip } : undefined}
                    results={results && !playing && !resultsOpen ? { score: results.score.total, onOpen: () => setResultsOpen(true) } : undefined}
                />

                {results && !playing && resultsOpen && (
                    <ResultsPanel
                        onClose={() => setResultsOpen(false)}
                        results={results}
                        history={history}
                        challengeId={challengeId}
                        revealed={revealed}
                        seating={served}
                        guests={GUESTS}
                        puzzleTitle={title}
                        canPost={!!init && !!username}
                        alreadyShared={shared}
                        onShared={() => setShared(true)}
                        onReplay={() => replay(1)}
                        onSlowReplay={() => replay(0.4)}
                        onFeatured={() => replay(1, 'featured')}
                        onRetry={() => { setResults(null); setResultsOpen(true); }}
                    />
                )}

                {profileOpen && selectedGuest && (
                    <InfoSheet title={selectedGuest.name} onClose={() => setProfileOpen(false)}>
                        <GuestPanel
                            guest={selectedGuest}
                            guests={GUESTS}
                            discovered={discovered}
                            secretRevealed={revealed.includes(selectedGuest.id)}
                            mood={moods[selectedGuest.id]}
                            reaction={active[selectedGuest.id]?.line}
                        />
                    </InfoSheet>
                )}

                {infoOpen && (
                    <InfoSheet onClose={() => setInfoOpen(false)}>
                        <HintPanel
                            hints={hintLog}
                            known={discovered.length}
                            total={GUESTS.reduce((n, g) => n + g.rules.length, 0)}
                        />
                        {attemptsUsed >= MAX_SERVINGS && (
                            <DailyComplete best={day.best} stats={stats} board={board} username={username} />
                        )}
                        <StatsPanel stats={stats} community={community} board={board} username={username} />
                    </InfoSheet>
                )}
            </DndContext>
        </div>
    );
}

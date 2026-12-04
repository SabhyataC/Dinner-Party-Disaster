import type { Guest } from '../types';

export type GuestId = Guest['id'];

export type SimPhase =
  | 'IDLE' | 'STARTING' | 'OPENING' | 'INTERACTIONS'
  | 'ESCALATION' | 'CLIMAX' | 'FINISHED' | 'RESULTS';

export const PHASE_ORDER: readonly SimPhase[] = [
  'IDLE', 'STARTING', 'OPENING', 'INTERACTIONS',
  'ESCALATION', 'CLIMAX', 'FINISHED', 'RESULTS',
];

export type GuestSimState =
  | 'idle' | 'speaking' | 'happy' | 'angry'
  | 'confused' | 'surprised' | 'embarrassed';

export type EventStatus = 'queued' | 'active' | 'completed' | 'cancelled';

export type SimEvent = {
  id: string;                 // "e1", "e2"...
  seq: number;                // creation order = tie-breaker
  templateId: string;
  guestIds: GuestId[];
  severity: 1 | 2 | 3 | 4 | 5;
  status: EventStatus;
  startAt: number;            // ms on the dinner clock
  duration: number;           // ms
  causedBy: string | null;    // parent event id (chain link)
  reason?: TriggerKind | undefined;
};

export type RuleSnapshot = {
  guestId: GuestId;
  ruleId: string;
  satisfied: boolean;
};

export type ChainState = {
  eventIds: string[];
  depth: number;
  peakSeverity: number;
  active: boolean;
};

export type TimelineEntry = {
  eventId: string;
  at: number;
  phase: SimPhase;
  moods: Record<GuestId, number>;
};

export type SimState = {
  seed: number;
  phase: SimPhase;
  time: number;                                  // ms
  seating: readonly (GuestId | null)[];          // index = seat
  moods: Record<GuestId, number>;
  guestStates: Record<GuestId, GuestSimState>;
  rules: RuleSnapshot[];                         // frozen at Serve
  events: Record<string, SimEvent>;
  nextSeq: number;
  chain: ChainState;
  timeline: TimelineEntry[];
};

export type EventType =
  | 'conversation' | 'conflict' | 'positive'
  | 'food' | 'robot' | 'gossip' | 'climax';

// who can be involved: next to each other, across the table, anyone, or one guest
export type EventScope = 'neighbour' | 'opposite' | 'any' | 'solo';

// a = the guest who acts, b = the guest it happens to
export type EventEffect = { who: 'a' | 'b'; mood: number; state: GuestSimState };

export type EventTemplate = {
  id: string;
  type: EventType;
  scope: EventScope;
  severity: SimEvent['severity'];
  duration: number;          // ms
  animation: string;         // animation key (used in 4.9)
  dialogueKey: string;       // dialogue key (used in 4.10)
  effects: EventEffect[];    // mood and face changes
  followUps: string[];       // template ids this event can cause (chain links)
};

export type TriggerKind =
  | 'seating' | 'rule_broken' | 'rule_ok' | 'mood'
  | 'trait' | 'topic' | 'previous_event';

// All conditions are optional and combined with AND.
// "actor" = guest a, "target" = guest b.
export type EventTrigger = {
  id: string;
  templateId: string;
  kind: TriggerKind;        // label used for explanations (4.5)
  priority: number;         // higher goes first
  actorTrait?: string;
  targetTrait?: string;
  topic?: string;           // matches a trait of either guest
  moodBelow?: number;       // actor mood
  moodAbove?: number;
  actorRuleBroken?: boolean; // true: needs a broken rule, false: all rules OK
  afterTemplate?: string;   // fires only as a follow-up to this template
};

export type Candidate = {
  triggerId: string;
  templateId: string;
  guestIds: GuestId[];
  priority: number;
  reason: TriggerKind;
  startAt: number;
  causedBy: string | null;
};
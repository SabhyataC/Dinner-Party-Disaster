import type { Guest } from '../types';
import { EVENT_TEMPLATES } from './templates';
import { makeRng, pick, seedFor } from './rng';
import type { EventType, GuestId, SimState } from './types';

// {a} = speaker, {b} = the other guest. Family-friendly, 2 lines per event.
export const EVENT_LINES: Record<string, readonly string[]> = {
  interrupt_story: ["Sorry {b}, but that story needs a better ending!", "Wait, wait, {b}, let me tell it properly!"],
  soup_spills: ["Oh no, the soup! Everyone stay calm!", "Is that... is that my soup on the ceiling?"],
  compliment: ["{b}, that outfit is absolutely marvellous.", "I must say, {b}, you light up this table."],
  mention_ex: ["Funny, {b}, that reminds me of your ex...", "Did {b} ever tell you about the ex? No? Oh dear."],
  steal_bite: ["{b}, are you going to finish that? Great.", "One tiny bite, {b}. You'll never notice."],
  robot_sarcasm: ["'Oh, great job' means the job was great. Thank you, {b}!", "Sarcasm detected. Processing... I do not understand, {b}."],
  awkward_toast: ["Um, to... us? And also, um, soup?", "I'd like to say a few words. Okay, that was them."],
  knock_glass: ["Oops! My elbow had other plans.", "Nobody saw that glass. Nobody."],
  refuse_dessert: ["Sharing is caring, {b}, but this is MINE.", "Hands off, {b}. This cake and I are a team."],
  shared_hobby: ["Wait, {b}, you collect those too?!", "A fellow fan! {b}, we must talk after dinner."],
  loud_chewing: ["*CRUNCH CRUNCH* Mmm, sorry, {b}, so tasty!", "Mffm! Great bread, {b}! Mffm!"],
  gossip_secret: ["Psst, {b}, you didn't hear this from me...", "Between us, {b}, I know something juicy."],
  terrible_joke: ["Why did the chicken skip dessert? It was afraid of the cluck!", "Knock knock, {b}. ...Knock knock? Okay."],
  robot_debate: ["I propose a formal debate on the correct way to pass salt.", "Motion: the roll is a sandwich. Discuss, {b}."],
  awkward_question: ["So, {b}, how's the... everything?", "{b}, are you two actually still together?"],
  dramatic_sigh: ["*sigh* Nobody understands my suffering at this table.", "Oh, {b}, the drama of it all."],
  misread_compliment: ["Thank you, {b}. I am 'a real piece of work.' I will log that.", "You said I look sharp. I am not a knife, {b}."],
  praise_food: ["This soup is a hug in a bowl!", "Compliments to the chef. Seriously, wow."],
  challenge: ["Oh yeah, {b}? Say that again!", "I challenge you, {b}, to a dinner duel!"],
  terrible_pun: ["I'd tell a pasta joke, but it's too cheesy.", "Lettuce all agree this pun is the worst."],
  unexpected_politeness: ["After you, {b}. No, truly, I insist.", "Thank you kindly, {b}. Most gracious."],
  train_talk: ["The 7:42 to Brightwater is never late. NEVER, {b}.", "Did you know the Orient Express had 12 carriages?"],
  wedding_talk: ["At MY wedding, {b}, the cake had five tiers!", "Weddings, {b}! The flowers, the vows, the drama!"],
  ghost_gravy: ["Who put the gravy in my seat? Was that a ghost?", "Spooky. The gravy moved all by itself."],
  bread_roll_climax: ["THAT'S IT! TAKE THIS, {b}!", "Bread roll barrage! Everybody duck!"],
};

const FALLBACK = ['...'];

const fill = (line: string, a: string, b: string) =>
  line.replace(/\{a\}/g, a).replace(/\{b\}/g, b);

// One line per event, chosen once per dinner. Run in event order so it is reproducible.
// Uses its own seeded rng, so it can never change puzzle logic.
export function buildDialogue(
  s: SimState,
  guests: readonly Guest[],
  challengeId = 'default',
): Record<string, string> {
  const rng = makeRng(s.seed ^ seedFor(challengeId));
  const name = new Map(guests.map((g) => [g.id, g.name]));
  const used = new Set<string>();
  const out: Record<string, string> = {};

  const events = Object.values(s.events)
    .filter((e) => e.status === 'completed')
    .sort((x, y) => x.seq - y.seq);

  for (const ev of events) {
    const key = EVENT_TEMPLATES[ev.templateId]?.dialogueKey ?? ev.templateId;
    const type = EVENT_TEMPLATES[ev.templateId]?.type;
    const own = voiceOf(guests, ev.guestIds[0]);
    const flavour = own && type ? GUEST_LINES[own]?.[type] : undefined;
    const base = EVENT_LINES[key] ?? FALLBACK;
    const pool = flavour && rng() < 0.5 ? flavour : base;
    const fresh = pool.filter((l) => !used.has(l));
    const line = pick(rng, fresh.length ? fresh : pool);
    used.add(line);
    out[ev.id] = fill(
      line,
      String(name.get(ev.guestIds[0]!) ?? 'Guest'),
      String(name.get(ev.guestIds[1]!) ?? 'friend'),
    );
  }
  return out;
}

// ---- Guest voices (matched by name, so no guest ids needed) ----
const VOICES = ['marigold', 'victor', 'pip', 'unit', 'benny', 'roxie'] as const;

function voiceOf(guests: readonly Guest[], id?: GuestId) {
  const n = String(guests.find((g) => g.id === id)?.name ?? '').toLowerCase();
  return VOICES.find((v) => n.includes(v));
}

const GUEST_LINES: Record<string, Partial<Record<EventType, readonly string[]>>> = {
  marigold: {
    conflict: ['I have NEVER been so insulted at a dinner table!'],
    positive: ['Darling, you make my heart flutter like a handkerchief!'],
    food: ['My poor, poor soup. A tragedy in three courses.'],
  },
  victor: {
    conflict: ['Please. I could win this argument blindfolded.'],
    positive: ["Fine, {b}. You're almost as good as me."],
    food: ['I can eat faster than anyone here. Watch.'],
  },
  pip: {
    conflict: ['Um... can we maybe not? Please?'],
    positive: ["Oh! That's... really nice. Thanks."],
    food: ['Is it okay if I just... hold the bread?'],
  },
  unit: {
    conflict: ['Conflict detected. Initiating polite disagreement.'],
    positive: ['Friendship protocol: 100 percent.'],
    food: ['Analysing soup. It is 63 percent delicious.'],
  },
  benny: {
    conflict: ['Hey, hey, can we fight AFTER dessert?'],
    positive: ['Best dinner ever! Pass the potatoes!'],
    food: ['More bread! Who wants bread?! I want bread!'],
  },
  roxie: {
    conflict: ['Oh, this is getting good. Keep going!'],
    positive: ["Aww, I'll keep that one a secret. Maybe."],
    food: ['Did everyone see that? Because I did.'],
  },
};

// ---- Situation lines ----
export type SituationKind =
  | 'opening' | 'violation' | 'positive' | 'conflict' | 'chain' | 'climax';

export const SITUATION_LINES: Record<SituationKind, readonly string[]> = {
  opening: ['Lovely table!', 'Is everyone seated? Wonderful.', 'I hope the soup is warm.'],
  violation: ['Why am I sitting HERE?', 'I was promised a different seat.', 'This is going to be a long dinner...'],
  positive: ['Aww, how sweet!', 'Now THAT is what dinner should be.', 'Cheers to that!'],
  conflict: ['Uh-oh, here we go.', 'Someone pass the peace treaty.', 'Is it getting tense in here?'],
  chain: ["It's a domino effect!", 'Wait, did that just cause THAT?', 'Everything is falling apart!'],
  climax: ['NOBODY MOVE!', 'Well, that happened.', 'Dinner will never be the same.'],
};

// i = a number that changes per use (guest index, event index) so lines vary
export function situationLine(kind: SituationKind, seed: number, i = 0): string {
  return pick(makeRng((seed + i * 7919) >>> 0), SITUATION_LINES[kind]);
}

// A line for each guest who has a broken rule (shown during OPENING)
export function violationLines(s: SimState): Record<string, string> {
  const out: Record<string, string> = {};
  const bad = [...new Set(s.rules.filter((r) => !r.satisfied).map((r) => r.guestId))];
  bad.forEach((id, i) => {
    out[id] = situationLine('violation', s.seed, i);
  });
  return out;
}

// ---- Results ----
export type Tier = 'perfect' | 'good' | 'messy' | 'disaster';

// Thresholds are a first guess. Tune them with the scoring system in Day 5.
export const tierOf = (score: number): Tier =>
  score >= 900 ? 'perfect' : score >= 650 ? 'good' : score >= 350 ? 'messy' : 'disaster';

export const RESULT_LINES: Record<Tier, readonly string[]> = {
  perfect: ['A flawless dinner. Not a single crumb out of place!', 'The perfect party. Everyone is already booking the next one.'],
  good: ['A lovely evening, with only a few bumps along the way.', 'Mostly smooth, and the soup survived!'],
  messy: ['Well, nobody left hungry. Or calm.', 'A memorable dinner for all the wrong reasons.'],
  disaster: ['Nobody will ever forget this night. Nobody will ever discuss it.', 'The soup is on the ceiling and the guests are not speaking.'],
};

export const resultLine = (tier: Tier, seed: number): string =>
  pick(makeRng(seed >>> 0), RESULT_LINES[tier]);
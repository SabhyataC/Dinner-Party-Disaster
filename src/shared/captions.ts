import type { Chain } from './simulation/chain';
import type { SimEvent, SimState } from './simulation/types';

type Phrase = (a: string, b?: string) => string;

// What happened, written so it reads after "when ..." or after a name.
// Every authored event template needs an entry (a test checks this).
export const EVENT_PHRASES: Record<string, Phrase> = {
    interrupt_story: (a, b) => (b ? `${a} interrupted ${b}'s story` : `${a} interrupted a story`),
    soup_spills: (a) => `${a} spilled the soup`,
    compliment: (a, b) => (b ? `${a} complimented ${b}` : `${a} paid a compliment`),
    mention_ex: (a, b) => (b ? `${a} mentioned ${b}'s ex` : `${a} mentioned an ex`),
    steal_bite: (a, b) => (b ? `${a} stole a bite from ${b}` : `${a} stole a bite`),
    robot_sarcasm: (a, b) => (b ? `${a} misread ${b}'s sarcasm` : `${a} misread sarcasm`),
    awkward_toast: (a) => `${a} gave an awkward toast`,
    knock_glass: (a) => `${a} knocked over a glass`,
    refuse_dessert: (a, b) => (b ? `${a} refused to share dessert with ${b}` : `${a} refused to share dessert`),
    shared_hobby: (a, b) => (b ? `${a} and ${b} found a shared hobby` : `${a} found a shared hobby`),
    loud_chewing: (a, b) => (b ? `${a} chewed loudly next to ${b}` : `${a} chewed far too loudly`),
    gossip_secret: (a, b) => (b ? `${a} spilled a secret to ${b}` : `${a} spilled a secret`),
    terrible_joke: (a, b) => (b ? `${a} told ${b} a terrible joke` : `${a} told a terrible joke`),
    robot_debate: (a, b) => (b ? `${a} started a formal debate with ${b}` : `${a} started a formal debate`),
    awkward_question: (a, b) => (b ? `${a} asked ${b} an awkward question` : `${a} asked an awkward question`),
    dramatic_sigh: (a) => `${a} sighed dramatically`,
    misread_compliment: (a, b) => (b ? `${a} misread ${b}'s compliment` : `${a} misread a compliment`),
    praise_food: (a) => `${a} praised the food`,
    challenge: (a, b) => (b ? `${a} challenged ${b}` : `${a} issued a challenge`),
    terrible_pun: (a) => `${a} made a terrible pun`,
    unexpected_politeness: (a, b) => (b ? `${a} was unexpectedly polite to ${b}` : `${a} was unexpectedly polite`),
    train_talk: (a, b) => (b ? `${a} lectured ${b} about trains` : `${a} started talking trains`),
    wedding_talk: (a, b) => (b ? `${a} went on to ${b} about weddings` : `${a} started talking weddings`),
    ghost_gravy: (a) => `${a} blamed a ghost for the gravy`,
    bread_roll_climax: (a, b) => (b ? `${a} launched a bread roll at ${b}` : `${a} launched a bread roll`),
};

export type NameOf = (guestId: string) => string;

export function eventPhrase(ev: SimEvent, nameOf: NameOf): string {
    const [a, b] = ev.guestIds;
    const f = EVENT_PHRASES[ev.templateId];
    const an = a ? nameOf(a) : 'Someone';
    const bn = b ? nameOf(b) : undefined;
    return f ? f(an, bn) : `${an} caused a scene`;
}

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// The caption is built from the events that really happened in the featured chain.
export function captionFor(chain: Chain, sim: SimState, nameOf: NameOf): string {
    const evs = chain.eventIds.map((id) => sim.events[id]).filter((e): e is SimEvent => !!e);
    const first = evs[0];
    const last = evs[evs.length - 1];
    if (!first || !last) return 'A peaceful dinner. Nothing to report.';
    if (evs.length === 1) return `${sentence(eventPhrase(first, nameOf))}.`;
    return `It started when ${eventPhrase(first, nameOf)}, snowballed through ${evs.length} events, and ended when ${eventPhrase(last, nameOf)}.`;
}

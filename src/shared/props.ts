import type { EventType } from './simulation/types';

export type PropKind = 'soup' | 'bread' | 'glass' | 'plate';

// The table prop that pops up in front of the guest when an event happens.
export const EVENT_PROPS: Record<string, PropKind> = {
    soup_spills: 'soup',
    ghost_gravy: 'soup',
    bread_roll_climax: 'bread',
    knock_glass: 'glass',
    awkward_toast: 'glass',
    steal_bite: 'plate',
    loud_chewing: 'plate',
    refuse_dessert: 'plate',
    praise_food: 'plate',
};

export const propFor = (templateId: string): PropKind | null => EVENT_PROPS[templateId] ?? null;

// Food and climax events always show something on the table.
export const PROP_EVENT_TYPES: readonly EventType[] = ['food', 'climax'];

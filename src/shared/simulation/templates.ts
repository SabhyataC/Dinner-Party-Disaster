import type { EventTemplate } from './types';

// Two examples for now. The full 25 come in 4.6.
export const EVENT_TEMPLATES: Record<string, EventTemplate> = {
  interrupt_story: {
    id: 'interrupt_story',
    type: 'conflict',
    scope: 'neighbour',
    severity: 2,
    duration: 2500,
    animation: 'interrupt',
    dialogueKey: 'interrupt_story',
    effects: [
      { who: 'a', mood: 5, state: 'speaking' },
      { who: 'b', mood: -20, state: 'angry' },
    ],
    followUps: ['soup_spills'],
  },
  soup_spills: {
    id: 'soup_spills',
    type: 'food',
    scope: 'any',
    severity: 4,
    duration: 3000,
    animation: 'soup_spill',
    dialogueKey: 'soup_spills',
    effects: [
      { who: 'a', mood: -15, state: 'embarrassed' },
      { who: 'b', mood: -25, state: 'surprised' },
    ],
    followUps: [],
  },
    compliment: {
    id: 'compliment', type: 'positive', scope: 'neighbour', severity: 1,
    duration: 2200, animation: 'compliment', dialogueKey: 'compliment',
    effects: [
      { who: 'a', mood: 5, state: 'happy' },
      { who: 'b', mood: 15, state: 'happy' },
    ],
    followUps: ['shared_hobby'],
  },
  mention_ex: {
    id: 'mention_ex', type: 'conflict', scope: 'any', severity: 3,
    duration: 2600, animation: 'gasp', dialogueKey: 'mention_ex',
    effects: [
      { who: 'a', mood: -5, state: 'speaking' },
      { who: 'b', mood: -25, state: 'embarrassed' },
    ],
    followUps: ['dramatic_sigh'],
  },
  steal_bite: {
    id: 'steal_bite', type: 'food', scope: 'neighbour', severity: 2,
    duration: 2200, animation: 'steal_bite', dialogueKey: 'steal_bite',
    effects: [
      { who: 'a', mood: 10, state: 'happy' },
      { who: 'b', mood: -15, state: 'surprised' },
    ],
    followUps: ['challenge'],
  },
  robot_sarcasm: {
    id: 'robot_sarcasm', type: 'robot', scope: 'neighbour', severity: 2,
    duration: 2800, animation: 'robot_confused', dialogueKey: 'robot_sarcasm',
    effects: [
      { who: 'a', mood: 5, state: 'speaking' },
      { who: 'b', mood: -5, state: 'confused' },
    ],
    followUps: ['robot_debate'],
  },
  awkward_toast: {
    id: 'awkward_toast', type: 'conversation', scope: 'solo', severity: 2,
    duration: 3000, animation: 'toast', dialogueKey: 'awkward_toast',
    effects: [{ who: 'a', mood: -10, state: 'embarrassed' }],
    followUps: ['terrible_joke'],
  },
  knock_glass: {
    id: 'knock_glass', type: 'food', scope: 'solo', severity: 3,
    duration: 2400, animation: 'glass_spill', dialogueKey: 'knock_glass',
    effects: [{ who: 'a', mood: -20, state: 'embarrassed' }],
    followUps: ['soup_spills'],
  },
  refuse_dessert: {
    id: 'refuse_dessert', type: 'conflict', scope: 'neighbour', severity: 2,
    duration: 2400, animation: 'hug_plate', dialogueKey: 'refuse_dessert',
    effects: [
      { who: 'a', mood: 5, state: 'happy' },
      { who: 'b', mood: -15, state: 'angry' },
    ],
    followUps: ['challenge'],
  },
    shared_hobby: {
    id: 'shared_hobby', type: 'positive', scope: 'any', severity: 1,
    duration: 2600, animation: 'high_five', dialogueKey: 'shared_hobby',
    effects: [
      { who: 'a', mood: 15, state: 'happy' },
      { who: 'b', mood: 15, state: 'happy' },
    ],
    followUps: [],
  },
  loud_chewing: {
    id: 'loud_chewing', type: 'food', scope: 'neighbour', severity: 2,
    duration: 2400, animation: 'chew', dialogueKey: 'loud_chewing',
    effects: [
      { who: 'a', mood: 5, state: 'happy' },
      { who: 'b', mood: -15, state: 'angry' },
    ],
    followUps: ['dramatic_sigh'],
  },
  gossip_secret: {
    id: 'gossip_secret', type: 'gossip', scope: 'any', severity: 3,
    duration: 2800, animation: 'whisper', dialogueKey: 'gossip_secret',
    effects: [
      { who: 'a', mood: 10, state: 'speaking' },
      { who: 'b', mood: -20, state: 'surprised' },
    ],
    followUps: ['awkward_question'],
  },
  terrible_joke: {
    id: 'terrible_joke', type: 'conversation', scope: 'neighbour', severity: 1,
    duration: 2400, animation: 'rimshot', dialogueKey: 'terrible_joke',
    effects: [
      { who: 'a', mood: 5, state: 'happy' },
      { who: 'b', mood: -8, state: 'confused' },
    ],
    followUps: ['terrible_pun'],
  },
  robot_debate: {
    id: 'robot_debate', type: 'robot', scope: 'any', severity: 3,
    duration: 3000, animation: 'robot_debate', dialogueKey: 'robot_debate',
    effects: [
      { who: 'a', mood: 5, state: 'speaking' },
      { who: 'b', mood: -15, state: 'angry' },
    ],
    followUps: ['challenge'],
  },
  awkward_question: {
    id: 'awkward_question', type: 'conversation', scope: 'any', severity: 2,
    duration: 2600, animation: 'lean_in', dialogueKey: 'awkward_question',
    effects: [
      { who: 'a', mood: 0, state: 'speaking' },
      { who: 'b', mood: -15, state: 'embarrassed' },
    ],
    followUps: ['dramatic_sigh'],
  },
  dramatic_sigh: {
    id: 'dramatic_sigh', type: 'conversation', scope: 'neighbour', severity: 1,
    duration: 2000, animation: 'sigh', dialogueKey: 'dramatic_sigh',
    effects: [
      { who: 'a', mood: -5, state: 'embarrassed' },
      { who: 'b', mood: -5, state: 'confused' },
    ],
    followUps: [],
  },
  misread_compliment: {
    id: 'misread_compliment', type: 'robot', scope: 'neighbour', severity: 2,
    duration: 2600, animation: 'robot_confused', dialogueKey: 'misread_compliment',
    effects: [
      { who: 'a', mood: 5, state: 'happy' },
      { who: 'b', mood: -10, state: 'confused' },
    ],
    followUps: ['robot_debate'],
  },
    praise_food: {
    id: 'praise_food', type: 'positive', scope: 'solo', severity: 1,
    duration: 2000, animation: 'yum', dialogueKey: 'praise_food',
    effects: [{ who: 'a', mood: 10, state: 'happy' }],
    followUps: [],
  },
  challenge: {
    id: 'challenge', type: 'conflict', scope: 'any', severity: 3,
    duration: 2600, animation: 'point', dialogueKey: 'challenge',
    effects: [
      { who: 'a', mood: 5, state: 'angry' },
      { who: 'b', mood: -20, state: 'angry' },
    ],
    followUps: ['soup_spills'],
  },
  terrible_pun: {
    id: 'terrible_pun', type: 'conversation', scope: 'neighbour', severity: 1,
    duration: 2200, animation: 'rimshot', dialogueKey: 'terrible_pun',
    effects: [
      { who: 'a', mood: 5, state: 'happy' },
      { who: 'b', mood: -8, state: 'confused' },
    ],
    followUps: [],
  },
  unexpected_politeness: {
    id: 'unexpected_politeness', type: 'positive', scope: 'neighbour', severity: 1,
    duration: 2200, animation: 'bow', dialogueKey: 'unexpected_politeness',
    effects: [
      { who: 'a', mood: 5, state: 'happy' },
      { who: 'b', mood: 12, state: 'surprised' },
    ],
    followUps: [],
  },
  train_talk: {
    id: 'train_talk', type: 'conversation', scope: 'neighbour', severity: 2,
    duration: 2800, animation: 'lecture', dialogueKey: 'train_talk',
    effects: [
      { who: 'a', mood: 10, state: 'speaking' },
      { who: 'b', mood: -10, state: 'confused' },
    ],
    followUps: ['dramatic_sigh'],
  },
  wedding_talk: {
    id: 'wedding_talk', type: 'conversation', scope: 'any', severity: 2,
    duration: 2800, animation: 'swoon', dialogueKey: 'wedding_talk',
    effects: [
      { who: 'a', mood: 12, state: 'speaking' },
      { who: 'b', mood: -10, state: 'embarrassed' },
    ],
    followUps: ['mention_ex'],
  },
  ghost_gravy: {
    id: 'ghost_gravy', type: 'food', scope: 'solo', severity: 3,
    duration: 2600, animation: 'ghost_gravy', dialogueKey: 'ghost_gravy',
    effects: [{ who: 'a', mood: -15, state: 'surprised' }],
    followUps: ['soup_spills'],
  },
  bread_roll_climax: {
    id: 'bread_roll_climax', type: 'climax', scope: 'any', severity: 5,
    duration: 3500, animation: 'bread_roll', dialogueKey: 'bread_roll_climax',
    effects: [
      { who: 'a', mood: -10, state: 'angry' },
      { who: 'b', mood: -30, state: 'surprised' },
    ],
    followUps: [],
  },
};
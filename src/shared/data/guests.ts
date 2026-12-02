import type { Guest } from '../types';

export const GUESTS: Guest[] = [
  {
    id: 'marigold', name: 'Madame Marigold', archetype: 'Dramatic Aunt',
    bio: "The bride's grand aunt. Cries at every toast, including her own.",
    traits: ['dramatic', 'sentimental'], skin: '#f1c9a5', startMood: 50,
    secret: 'She was once engaged to the groom\'s grandfather.',
    rules: [
      { id: 'marigold-1', owner: 'marigold', type: 'mustNotNextTo', target: 'victor', hard: true, weight: 30,
        description: 'Cannot bear Victor beside her.', hint: 'Marigold wants Victor far from her elbow.' },
      { id: 'marigold-2', owner: 'marigold', type: 'prefersNextTo', target: 'pip', hard: false, weight: 10,
        description: 'Loves fussing over Pip.', hint: 'Marigold would adore Pip nearby.' },
    ],
    dialogue: { happy: ['Darling, perfect!'], angry: ['I am NOT sitting here!'], embarrassed: ['Oh, the shame!'] },
  },
  {
    id: 'victor', name: 'Victor Vane', archetype: 'Competitive Guest',
    bio: "A smug rival of the groom's family. Treats dinner as a contest.",
    traits: ['competitive', 'smug'], skin: '#d9d2e9', startMood: 50,
    secret: 'He is secretly broke and borrowed the suit.',
    rules: [
      { id: 'victor-1', owner: 'victor', type: 'mustOpposite', target: 'pip', hard: true, weight: 30,
        description: 'Must face Pip, the only one he cannot beat at trivia.', hint: 'Victor needs Pip across the table.' },
      { id: 'victor-2', owner: 'victor', type: 'prefersNextTo', target: 'unit7', hard: false, weight: 10,
        description: 'Enjoys a polite audience.', hint: 'Victor likes Unit-7 close by.' },
    ],
    dialogue: { happy: ['Naturally, I win.'], angry: ['Unacceptable.'], confused: ['Who seated me here?'] },
  },
  {
    id: 'pip', name: 'Pip', archetype: 'Awkward Genius',
    bio: 'The ring bearer, age uncertain. Speaks only in whispers and facts.',
    traits: ['quiet', 'nervous'], skin: '#f6d7a7', startMood: 50,
    secret: 'Pip wrote the groom\'s vows.',
    rules: [
      { id: 'pip-1', owner: 'pip', type: 'mustNotNextTo', target: 'benny', hard: true, weight: 30,
        description: 'Cannot handle Benny\'s loud chewing.', hint: 'Keep Pip away from Benny.' },
      { id: 'pip-2', owner: 'pip', type: 'prefersNextTo', target: 'roxie', hard: false, weight: 10,
        description: 'Feels safe beside Roxie.', hint: 'Pip relaxes next to Roxie.' },
    ],
    dialogue: { happy: ['Oh. Nice.'], angry: ['This is... statistically bad.'], embarrassed: ['I want to disappear.'] },
  },
  {
    id: 'unit7', name: 'Unit-7', archetype: 'Overly Polite Robot',
    bio: 'A catering robot that stayed for dinner. Takes everything literally.',
    traits: ['literal', 'curious'], skin: '#b8c7d6', startMood: 50,
    secret: 'It was never invited; it is still on shift.',
    rules: [
      { id: 'unit7-1', owner: 'unit7', type: 'mustOpposite', target: 'roxie', hard: true, weight: 30,
        description: 'Must keep Roxie in line of sight to log her gossip.', hint: 'Unit-7 needs Roxie across the table.' },
      { id: 'unit7-2', owner: 'unit7', type: 'prefersNextTo', target: 'marigold', hard: false, weight: 10,
        description: 'Fascinated by Marigold\'s emotions.', hint: 'Unit-7 is curious about Marigold.' },
    ],
    dialogue: { happy: ['Delightful. Logging.'], confused: ['Does not compute.'], surprised: ['Unexpected input.'] },
  },
  {
    id: 'benny', name: 'Benny', archetype: 'Food Enthusiast',
    bio: "The groom's best friend. Chews loudly and loves everyone.",
    traits: ['loud eater', 'friendly'], skin: '#c68e63', startMood: 50,
    secret: 'He already ate the wedding cake sample.',
    rules: [
      { id: 'benny-1', owner: 'benny', type: 'mustOpposite', target: 'marigold', hard: true, weight: 30,
        description: 'Needs a clear view of Marigold\'s dessert.', hint: 'Benny wants Marigold across from him.' },
      { id: 'benny-2', owner: 'benny', type: 'prefersNextTo', target: 'roxie', hard: false, weight: 10,
        description: 'Loves Roxie\'s stories.', hint: 'Benny enjoys sitting near Roxie.' },
    ],
    dialogue: { happy: ['Is that gravy?!'], angry: ['Who touched my plate?'], surprised: ['Seconds?!'] },
  },
  {
    id: 'roxie', name: 'Roxie', archetype: 'The Gossip',
    bio: 'The photographer. Notices everything and shares most of it.',
    traits: ['talkative', 'observant'], skin: '#a9d4a0', startMood: 50,
    secret: 'She sold the guest list to a magazine.',
    rules: [
      { id: 'roxie-1', owner: 'roxie', type: 'mustNotNextTo', target: 'marigold', hard: true, weight: 30,
        description: 'Marigold knows too much about her.', hint: 'Roxie avoids sitting beside Marigold.' },
      { id: 'roxie-2', owner: 'roxie', type: 'prefersNextTo', target: 'benny', hard: false, weight: 10,
        description: 'Benny is the perfect audience.', hint: 'Roxie loves Benny\'s company.' },
    ],
    dialogue: { happy: ['Oh, the stories!'], angry: ['Not here. Not her.'], surprised: ['Did you SEE that?'] },
  },
];
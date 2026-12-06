// The tutorial moves forward when the player does the thing it asks for, so it never blocks the table.
export type TutorialStep = 'meet' | 'seat' | 'reaction' | 'web' | 'hint' | 'table' | 'serve' | 'dinner' | 'results';

export type TutorialEvent =
    | 'select'   // tapped a guest
    | 'seat'     // seated a guest
    | 'next'     // pressed Next
    | 'web'      // tapped a relationship line
    | 'hint'     // used a hint
    | 'full'     // all six seated
    | 'serve'    // pressed Serve
    | 'finish'   // the dinner ended
    | 'done';    // pressed Done

export type StepInfo = { id: TutorialStep; title: string; text: string; manual: boolean };

// Order follows the checklist: meet guests, seat one, reaction, web, hint, table, serve, dinner, chain, results.
export const STEPS: readonly StepInfo[] = [
    { id: 'meet', title: 'Meet your guests', manual: false,
      text: 'Six guests are coming to dinner. Tap one in the tray to see who they are.' },
    { id: 'seat', title: 'Seat one', manual: false,
      text: 'Now tap an empty seat, or drag them there. Guests care about who sits next to them and across from them.' },
    { id: 'reaction', title: 'Watch the reaction', manual: true,
      text: 'See the face and the mood bar? Guests react as soon as you seat them. Green is happy, red is not.' },
    { id: 'web', title: 'Follow the lines', manual: true,
      text: 'Lines between guests show how they feel: green for friends, red for hostile, dashed for unknown. Tap a line to read it.' },
    { id: 'hint', title: 'Stuck? Ask for a hint', manual: true,
      text: 'Press Hint to learn one rule. You only get 3 hints, so use them well.' },
    { id: 'table', title: 'Fill the table', manual: false,
      text: 'Seat all six guests. Every guest has one rule you must keep and one wish that is nice to keep.' },
    { id: 'serve', title: 'Serve the dinner', manual: false,
      text: 'Press Serve. You get 3 servings each day, and every serving after the first costs a few points.' },
    { id: 'dinner', title: 'Watch the chain reaction', manual: false,
      text: 'Small things set off bigger things. One rude remark can snowball into a flying bread roll.' },
    { id: 'results', title: 'Your results', manual: true,
      text: 'You are scored out of 1,000. Replay the disaster, learn the secrets, reseat for a better score, or copy your card to share.' },
];

export const FIRST_STEP: TutorialStep = 'meet';

const order = STEPS.map((s) => s.id);
const at = (s: TutorialStep) => order.indexOf(s);

export const stepInfo = (s: TutorialStep): StepInfo => STEPS[at(s)]!;
export const stepNumber = (s: TutorialStep): number => at(s) + 1;

const before = (s: TutorialStep, limit: TutorialStep) => at(s) <= at(limit);

// null = the tutorial is over (finished or skipped). Events that do not match the current step do nothing.
export function tutorialReduce(step: TutorialStep | null, event: TutorialEvent): TutorialStep | null {
    if (step === null) return null;
    switch (event) {
        case 'select':
            return step === 'meet' ? 'seat' : step;
        case 'seat':
            return before(step, 'seat') ? 'reaction' : step;
        case 'next':
            return stepInfo(step).manual && step !== 'results' ? order[at(step) + 1]! : step;
        case 'web':
            return step === 'web' ? 'hint' : step;
        case 'hint':
            return step === 'hint' || step === 'web' ? 'table' : step;
        case 'full':
            return before(step, 'table') ? 'serve' : step;
        case 'serve':
            return before(step, 'serve') ? 'dinner' : step;
        case 'finish':
            return step === 'dinner' ? 'results' : step;
        case 'done':
            return step === 'results' ? null : step;
    }
}

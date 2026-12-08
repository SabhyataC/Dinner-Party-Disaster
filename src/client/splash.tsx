import './index.css';
import './theme.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useState, type MouseEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { dailyId } from '../shared/daily';
import { puzzleFor } from '../shared/puzzles';
import { dayStatus, playLabel, statusLine } from '../shared/entry';
import { useGameServer } from './hooks/useGameServer';
import { Portrait } from './components/Portrait';
import { InfoSheet } from './components/InfoSheet';

export const Splash = () => {
  const name = context.username;
  const server = useGameServer();
  const [howTo, setHowTo] = useState(false);
  const day = server.status === 'ready' ? server.init.challengeId : dailyId();
  const { title, guests } = puzzleFor(day);
  const status = dayStatus(server.status === 'ready' ? server.init.progress.servings : []);
  const streak = server.status === 'ready' ? server.init.stats.streak : 0;
  const play = (e: MouseEvent<HTMLButtonElement>) => requestExpandedMode(e.nativeEvent, 'game');
  return (
    <div
      className="flex flex-col items-center justify-center h-screen overflow-hidden gap-2 p-3 text-center"
      style={{ background: 'var(--bg)', color: 'var(--ink)' }}
    >
      <div className="text-xs tracking-widest uppercase" style={{ color: 'var(--burgundy)' }}>
        Today’s dinner · {day}
      </div>
      <h1 className="text-3xl font-bold leading-tight" style={{ fontFamily: 'var(--font-display)', color: 'var(--burgundy)' }}>
        Dinner Party Disaster
      </h1>
      <div className="dpd-card text-sm max-w-[320px] w-full" aria-label="Today's challenge">
        <div className="font-bold">{title}</div>
        <div className="text-xs" aria-live="polite">
          {server.status === 'loading' ? 'Checking your table…' : server.status === 'offline' ? 'Not played yet · 3 servings' : statusLine(status)}
          {streak > 0 && ` · 🔥 ${streak}-day streak`}
        </div>
      </div>
      <p className="text-sm max-w-[320px]">
        {name ? `${name}, six` : 'Six'} guests. One table. Seat them wrong and the dinner ends in a bread roll.
      </p>

      <ul className="flex gap-1 justify-center" aria-label="Tonight's guests">
        {guests.map((g) => (
          <li key={g.id} className="w-11" aria-label={g.name}>
            <Portrait guestId={g.id} expression="happy" skin={g.skin} size={44} />
          </li>
        ))}
      </ul>

      <div className="flex gap-2 flex-wrap justify-center">
        <button className="dpd-btn text-lg" onClick={play}>
          {playLabel(status.state)}
        </button>
        <button className="dpd-btn text-lg" aria-haspopup="dialog" onClick={() => setHowTo(true)}>How to play</button>
      </div>

      {howTo && (
        <InfoSheet title="How to play" onClose={() => setHowTo(false)}>
          <ol className="text-sm text-left list-decimal pl-6 flex flex-col gap-2 my-3">
            <li>Drag each guest to a seat, or tap a guest and then a seat.</li>
            <li>Watch the reactions. Tap Hint to learn who clashes with whom.</li>
            <li>Serve the dinner and watch what happens.</li>
            <li>You get three servings a day. Reseat to beat your score.</li>
          </ol>
          <p className="text-xs text-center mb-3">Follow the clues, reseat, and see who ruins the evening.</p>
          <div className="flex justify-center">
            <button className="dpd-btn text-lg" onClick={play}>{playLabel(status.state)}</button>
          </div>
        </InfoSheet>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);

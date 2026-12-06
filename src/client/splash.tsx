import './index.css';
import './theme.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { dailyId } from '../shared/daily';
import { puzzleFor } from '../shared/puzzles';
import { dayStatus, playLabel, statusLine } from '../shared/entry';
import { useGameServer } from './hooks/useGameServer';

export const Splash = () => {
  const name = context.username;
  const server = useGameServer();
  const [howTo, setHowTo] = useState(false);
  const day = server.status === 'ready' ? server.init.challengeId : dailyId();
  const { title, guests } = puzzleFor(day);
  const status = dayStatus(server.status === 'ready' ? server.init.progress.servings : []);
  const streak = server.status === 'ready' ? server.init.stats.streak : 0;
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen gap-4 p-4 text-center"
      style={{ background: 'var(--bg)', color: 'var(--ink)' }}
    >
      <div className="text-xs tracking-widest uppercase" style={{ color: 'var(--burgundy)' }}>
        Today’s dinner · {day}
      </div>
      <h1 className="text-4xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--burgundy)' }}>
        Dinner Party Disaster
      </h1>
      <div className="dpd-card text-sm max-w-[300px] w-full" aria-label="Today's challenge">
        <div className="font-bold">{title}</div>
        <div className="text-xs" aria-live="polite">
          {server.status === 'loading' ? 'Checking your table…' : server.status === 'offline' ? 'Not played yet · 3 servings' : statusLine(status)}
        </div>
        {streak > 0 && <div className="text-xs">🔥 {streak}-day streak</div>}
      </div>
      <p className="text-base max-w-[320px]">
        {name ? `${name}, six` : 'Six'} guests. One table. Seat them wrong and the dinner ends in a bread roll.
      </p>

      <ul className="flex gap-2 flex-wrap justify-center max-w-[240px]" aria-label="Tonight's guests">
        {guests.map((g) => (
          <li key={g.id} className="flex flex-col items-center gap-1 w-14">
            <span
              className="flex items-center justify-center w-12 h-12 rounded-full font-bold"
              style={{ background: g.skin, border: 'var(--border)', fontFamily: 'var(--font-display)' }}
              aria-hidden="true"
            >
              {g.name.charAt(0)}
            </span>
            <span className="text-[0.65rem] leading-tight">{g.name.split(' ').pop()}</span>
          </li>
        ))}
      </ul>

      <button className="dpd-btn text-lg" onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}>
        {playLabel(status.state)}
      </button>
      <button className="dpd-btn" aria-expanded={howTo} onClick={() => setHowTo((v) => !v)}>How to play</button>
      {howTo && (
        <ol className="text-xs max-w-[280px] text-left list-decimal pl-5 flex flex-col gap-1">
          <li>Drag each guest to a seat, or tap a guest and then a seat.</li>
          <li>Watch the reactions. Tap Hint to learn who clashes with whom.</li>
          <li>Serve the dinner and watch what happens.</li>
          <li>You get three servings a day. Reseat to beat your score.</li>
        </ol>
      )}
      <p className="text-xs max-w-[280px]">Three servings. Follow the clues, reseat, and see who ruins the evening.</p>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);

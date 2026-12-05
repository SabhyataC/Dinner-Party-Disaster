import './index.css';
import './theme.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GUESTS } from '../shared/data/guests';
import { dailyId } from '../shared/daily';

export const Splash = () => {
  const name = context.username;
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen gap-4 p-4 text-center"
      style={{ background: 'var(--bg)', color: 'var(--ink)' }}
    >
      <div className="text-xs tracking-widest uppercase" style={{ color: 'var(--burgundy)' }}>
        Today’s dinner · {dailyId()}
      </div>
      <h1 className="text-4xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--burgundy)' }}>
        Dinner Party Disaster
      </h1>
      <p className="text-base max-w-[320px]">
        {name ? `${name}, six` : 'Six'} guests. One table. Seat them wrong and the dinner ends in a bread roll.
      </p>

      <ul className="flex gap-2 flex-wrap justify-center max-w-[240px]" aria-label="Tonight's guests">
        {GUESTS.map((g) => (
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
        Take your seat
      </button>
      <p className="text-xs max-w-[280px]">Three servings. Follow the clues, reseat, and see who ruins the evening.</p>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);

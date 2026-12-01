import './index.css';
import './theme.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { GameScreen } from './components/GameScreen';
import { StateScreen } from './components/StateScreen';

type Screen = 'loading' | 'game';

export function App() {
  const [screen, setScreen] = useState<Screen>('loading');

  useEffect(() => {
    const t = setTimeout(() => setScreen('game'), 800);
    return () => clearTimeout(t);
  }, []);

  if (screen === 'loading') {
    return (
      <div style={{ background: 'var(--bg)' }} className="min-h-screen">
        <StateScreen
          kind="loading"
          title="Setting the table..."
          message="Guests are arriving"
        />
      </div>
    );
  }

  return <GameScreen />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
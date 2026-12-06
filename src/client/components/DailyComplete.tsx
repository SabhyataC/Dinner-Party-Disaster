import { useEffect, useState } from 'react';
import { formatCountdown, msUntilNextDay } from '../../shared/entry';
import type { Board, PlayerStats } from '../../shared/progress';

export function DailyComplete({ best, stats, board, username }: { best: number | null; stats: PlayerStats; board: Board; username: string | null }) {
    const [left, setLeft] = useState(() => msUntilNextDay());
    useEffect(() => {
        const t = setInterval(() => setLeft(msUntilNextDay()), 1000);
        return () => clearInterval(t);
    }, []);
    return (
        <section className="dpd-card w-full max-w-[360px] text-sm text-center flex flex-col gap-1" style={{ color: 'var(--ink)' }} aria-label="Daily challenge complete">
            <div className="text-lg font-bold" style={{ color: 'var(--burgundy)' }}>Daily challenge complete</div>
            <div>Today’s best: <b>{best ?? 0}</b>{board.me ? <> · Rank <b>#{board.me.rank}</b></> : null}</div>
            {username && <div>🔥 Streak: <b>{stats.streak}</b> {stats.streak === 1 ? 'day' : 'days'}</div>}
            <div className="text-xs">Next dinner in <b>{formatCountdown(left)}</b></div>
        </section>
    );
}

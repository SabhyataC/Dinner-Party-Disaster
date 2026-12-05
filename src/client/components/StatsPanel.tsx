import type { Board, PlayerStats } from '../../shared/progress';

export function StatsPanel({ stats, board, username }: { stats: PlayerStats; board: Board; username: string | null }) {
    const meOnTop = board.me ? board.top.some((e) => e.username === board.me?.username) : true;
    return (
        <section className="dpd-card w-full max-w-[360px] text-sm" style={{ color: 'var(--ink)' }} aria-label="Streak and leaderboard">
            <div className="flex justify-between">
                <span>🔥 Streak: <b>{stats.streak}</b> {stats.streak === 1 ? 'day' : 'days'}</span>
                <span>Best dinner: <b>{stats.best}</b></span>
            </div>
            <div className="mt-2 font-bold">Today’s table</div>
            {board.top.length === 0 && <div className="text-xs">No dinners served yet. Be the first.</div>}
            <ol className="text-xs">
                {board.top.slice(0, 5).map((e) => (
                    <li key={e.username} className="flex justify-between" style={e.username === username ? { fontWeight: 700 } : undefined}>
                        <span>{e.rank}. {e.username}</span>
                        <span>{e.score}</span>
                    </li>
                ))}
            </ol>
            {board.me && !meOnTop && <div className="text-xs mt-1">You: #{board.me.rank} · {board.me.score}</div>}
            {!username && <div className="text-xs mt-1">Log in to Reddit to save your dinners and join the board.</div>}
        </section>
    );
}

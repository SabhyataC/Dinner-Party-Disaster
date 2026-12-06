import type { Board, CommunityStats, PlayerStats } from '../../shared/progress';

export function StatsPanel({ stats, board, community, username }: { stats: PlayerStats; board: Board; community: CommunityStats; username: string | null }) {
    const meOnTop = board.me ? board.top.some((e) => e.username === board.me?.username) : true;
    return (
        <section className="dpd-card w-full max-w-[360px] text-sm" style={{ color: 'var(--ink)' }} aria-label="Streak and leaderboard">
            <div className="flex justify-between">
                <span>🔥 Streak: <b>{stats.streak}</b> {stats.streak === 1 ? 'day' : 'days'}</span>
                <span>Best dinner: <b>{stats.best}</b></span>
            </div>
            <div className="mt-2 font-bold">Today’s guests</div>
            {community.servings === 0 ? (
                <div className="text-xs">Nobody has served tonight’s dinner yet.</div>
            ) : (
                <div className="text-xs" aria-label="Community statistics">
                    {community.players} {community.players === 1 ? 'host' : 'hosts'} · {community.servings} {community.servings === 1 ? 'dinner' : 'dinners'} served ·
                    average score {community.averageScore} · {community.perfect} perfect {community.perfect === 1 ? 'table' : 'tables'}
                </div>
            )}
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

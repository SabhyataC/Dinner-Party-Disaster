import { Hono } from 'hono';
import { context, reddit, redis } from '@devvit/web/server';
import type { InitResponse, ServeResponse } from '../../shared/api';
import { dailyId } from '../../shared/daily';
import { EMPTY_PROGRESS, EMPTY_STATS } from '../../shared/progress';
import { loadBoard, loadDay, loadStats, saveHints, serveDinner } from '../core/game';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

// Anonymous (logged-out) viewers can still play, but nothing is saved for them.
const currentUser = async (): Promise<string | null> => (await reddit.getCurrentUsername()) ?? null;

const readJson = async (req: Request): Promise<unknown> => {
  try {
    return await req.json();
  } catch {
    return null;
  }
};

api.get('/init', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required but missing from context' }, 400);
  }

  try {
    const day = dailyId();
    const user = await currentUser();
    const [progress, stats, board] = user
      ? await Promise.all([loadDay(redis, day, user), loadStats(redis, user), loadBoard(redis, day, user)])
      : [EMPTY_PROGRESS, EMPTY_STATS, await loadBoard(redis, day, null)];
    return c.json<InitResponse>({ type: 'init', postId, username: user, challengeId: day, progress, stats, board });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    const message = error instanceof Error ? `Initialization failed: ${error.message}` : 'Unknown error during initialization';
    return c.json<ErrorResponse>({ status: 'error', message }, 400);
  }
});

api.post('/serve', async (c) => {
  try {
    const user = await currentUser();
    if (!user) return c.json<ErrorResponse>({ status: 'error', message: 'Log in to save your dinners' }, 401);
    const body = await readJson(c.req.raw);
    const seating = typeof body === 'object' && body !== null && 'seating' in body ? body.seating : null;
    const day = dailyId();
    const out = await serveDinner(redis, day, user, seating);
    if (!out.ok) {
      return c.json<ErrorResponse>(
        { status: 'error', message: out.reason === 'no_servings' ? 'No servings left today' : 'That table cannot be served' },
        out.reason === 'no_servings' ? 409 : 400,
      );
    }
    return c.json<ServeResponse>({ type: 'serve', challengeId: day, results: out.results, stats: out.stats, board: out.board });
  } catch (error) {
    console.error('API Serve Error:', error);
    const detail = error instanceof Error ? error.message : 'unknown error';
    return c.json<ErrorResponse>({ status: 'error', message: `Could not serve the dinner: ${detail}` }, 500);
  }
});

api.post('/hints', async (c) => {
  try {
    const user = await currentUser();
    if (!user) return c.json({ status: 'ok' });
    const saved = await saveHints(redis, dailyId(), user, await readJson(c.req.raw));
    return saved ? c.json({ status: 'ok' }) : c.json<ErrorResponse>({ status: 'error', message: 'Bad hint data' }, 400);
  } catch (error) {
    console.error('API Hints Error:', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Could not save hints' }, 500);
  }
});

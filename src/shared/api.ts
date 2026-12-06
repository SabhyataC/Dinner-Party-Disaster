import type { DinnerResults } from './results';
import type { Board, CommunityStats, DayProgress, PlayerStats } from './progress';

export type InitResponse = {
  type: 'init';
  postId: string;
  username: string | null;     // null when logged out: the game still works, nothing is saved
  challengeId: string;
  progress: DayProgress;
  stats: PlayerStats;
  board: Board;
  community: CommunityStats;
  shared: boolean;             // today's result was already posted as a comment
};

export type ServeResponse = {
  type: 'serve';
  challengeId: string;
  results: DinnerResults;
  stats: PlayerStats;
  board: Board;
  community: CommunityStats;
};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

// The client only trusts JSON that has the expected top-level shape.
export function isInitResponse(v: unknown): v is InitResponse {
  return (
    isObject(v) &&
    v.type === 'init' &&
    typeof v.challengeId === 'string' &&
    isObject(v.progress) &&
    isObject(v.stats) &&
    isObject(v.board)
  );
}

export function isServeResponse(v: unknown): v is ServeResponse {
  return (
    isObject(v) &&
    v.type === 'serve' &&
    typeof v.challengeId === 'string' &&
    isObject(v.results) &&
    isObject(v.stats) &&
    isObject(v.board)
  );
}

export type ShareResponse = { type: 'share'; text: string };

export function isShareResponse(v: unknown): v is ShareResponse {
  return isObject(v) && v.type === 'share' && typeof v.text === 'string';
}

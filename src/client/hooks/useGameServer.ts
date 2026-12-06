import { useEffect, useState } from 'react';
import { isInitResponse, isServeResponse, isShareResponse, type InitResponse, type ServeResponse } from '../../shared/api';

export type ServerState =
    | { status: 'loading' }
    | { status: 'offline' }             // not on Reddit or the request failed: the game still plays locally
    | { status: 'ready'; init: InitResponse };

export function useGameServer(): ServerState {
    const [state, setState] = useState<ServerState>({ status: 'loading' });

    useEffect(() => {
        let alive = true;
        fetch('/api/init')
            .then((res) => (res.ok ? res.json() : null))
            .then((data: unknown) => {
                if (!alive) return;
                setState(isInitResponse(data) ? { status: 'ready', init: data } : { status: 'offline' });
            })
            .catch(() => {
                if (alive) setState({ status: 'offline' });
            });
        return () => {
            alive = false;
        };
    }, []);

    return state;
}

export type ServeResult =
    | { kind: 'ok'; data: ServeResponse }
    | { kind: 'no_servings' }
    | { kind: 'failed'; reason: string };

export async function serveOnServer(seating: readonly (string | null)[]): Promise<ServeResult> {
    try {
        const res = await fetch('/api/serve', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ seating }),
        });
        if (res.status === 409) return { kind: 'no_servings' };
        const data: unknown = await res.json();
        if (res.ok && isServeResponse(data)) return { kind: 'ok', data };
        const message = typeof data === 'object' && data !== null && 'message' in data ? String(data.message) : `status ${res.status}`;
        return { kind: 'failed', reason: message };
    } catch {
        return { kind: 'failed', reason: 'no connection' };
    }
}

export function saveHintsOnServer(discovered: string[], hintsUsed: number): void {
    fetch('/api/hints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ discovered, hintsUsed }),
    }).catch(() => undefined); // hints are a convenience; a failed save is not shown to the player
}

export type ShareResult = { kind: 'posted' } | { kind: 'already' } | { kind: 'failed'; reason: string };

export async function shareOnServer(serving: number): Promise<ShareResult> {
    try {
        const res = await fetch('/api/share', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ serving }),
        });
        if (res.status === 409) return { kind: 'already' };
        const data: unknown = await res.json();
        if (res.ok && isShareResponse(data)) return { kind: 'posted' };
        const message = typeof data === 'object' && data !== null && 'message' in data ? String(data.message) : `status ${res.status}`;
        return { kind: 'failed', reason: message };
    } catch {
        return { kind: 'failed', reason: 'no connection' };
    }
}

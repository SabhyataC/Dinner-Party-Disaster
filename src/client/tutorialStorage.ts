// Remembers that this viewer finished or skipped the tutorial. Storage can be blocked, so every call is guarded.
const KEY = 'dpd-tutorial-done';

export function tutorialSeen(): boolean {
    try {
        return localStorage.getItem(KEY) === '1';
    } catch {
        return false;
    }
}

export function markTutorialSeen(): void {
    try {
        localStorage.setItem(KEY, '1');
    } catch {
        // not saved: the tutorial just shows again next time
    }
}

import { useMemo, useState } from 'react';
import { CARD_HEIGHT, CARD_WIDTH, cardSvg, svgDataUri, type CardInput } from '../../shared/shareCard';

// Turns the card into a PNG and puts it on the clipboard. Reddit may block either step,
// so the card is also shown as a picture the player can save, and the result text can be copied.
async function copyCardImage(svg: string): Promise<boolean> {
    try {
        const img = new Image();
        img.src = svgDataUri(svg);
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = CARD_WIDTH * 2;
        canvas.height = CARD_HEIGHT * 2;
        const ctx = canvas.getContext('2d');
        if (!ctx) return false;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
        if (!blob) return false;
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        return true;
    } catch {
        return false;
    }
}

export function ShareCard({ card }: { card: CardInput }) {
    const svg = useMemo(() => cardSvg(card), [card]);
    const [status, setStatus] = useState<'idle' | 'copied' | 'blocked'>('idle');

    return (
        <div className="flex flex-col items-center gap-2">
            <img
                src={svgDataUri(svg)}
                alt={`Dinner card: ${card.score} out of ${card.max}. ${card.caption}`}
                className="w-full max-w-[300px] rounded-lg"
                style={{ border: 'var(--border)' }}
            />
            <button
                className="dpd-btn"
                onClick={() => void copyCardImage(svg).then((ok) => setStatus(ok ? 'copied' : 'blocked'))}
            >
                Copy card image
            </button>
            {status === 'copied' && <div className="text-xs">Card copied. Paste it into a comment or post.</div>}
            {status === 'blocked' && (
                <div className="text-xs text-center">
                    Image copy is blocked here. Take a screenshot of the card, or copy the result text below.
                </div>
            )}
        </div>
    );
}

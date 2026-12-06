import { STEPS, stepInfo, stepNumber, type TutorialStep } from '../../shared/tutorial';

// A small card above the table. It never covers the board and can be skipped at any time.
export function TutorialCard({
    step,
    onNext,
    onDone,
    onSkip,
}: {
    step: TutorialStep;
    onNext: () => void;
    onDone: () => void;
    onSkip: () => void;
}) {
    const info = stepInfo(step);
    return (
        <section className="dpd-card w-full max-w-[360px] flex flex-col gap-1" style={{ color: 'var(--ink)' }} aria-label="Tutorial">
            <div className="flex justify-between items-center text-xs">
                <span>How to play · {stepNumber(step)} of {STEPS.length}</span>
                <button className="underline cursor-pointer" onClick={onSkip}>Skip tutorial</button>
            </div>
            <div className="font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--burgundy)' }}>{info.title}</div>
            <p className="text-sm" role="status">{info.text}</p>
            {info.manual && (
                <div className="flex justify-end">
                    <button className="dpd-btn text-sm" onClick={step === 'results' ? onDone : onNext}>
                        {step === 'results' ? 'Done' : 'Next'}
                    </button>
                </div>
            )}
        </section>
    );
}

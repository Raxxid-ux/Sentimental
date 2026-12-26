import React, { useState, useCallback } from 'react';
import { Lock } from 'lucide-react';
import { GiftPackage } from '../data/sentimentsData';
import { soundEngine } from '../utils/soundEngine';
import { verifySecret } from '../utils/storageAndLogs';
import { GiftBox3D } from './GiftBox3D';

interface Screen01GiftOpeningProps {
  gift: GiftPackage;
  onOpenGift: () => void;
  reducedMotion?: boolean;
  isCompactFrame?: boolean;
  requirePasscode?: boolean;
}

export const Screen01GiftOpening: React.FC<Screen01GiftOpeningProps> = ({
  gift,
  onOpenGift,
  reducedMotion = false,
  isCompactFrame = false,
  requirePasscode = false,
}) => {
  const [isOpening, setIsOpening] = useState(false);
  const [isExitingStage, setIsExitingStage] = useState(false);
  const [passcodeLocked, setPasscodeLocked] = useState(requirePasscode);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);

  const osReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const effectiveReducedMotion = reducedMotion || Boolean(osReducedMotion);

  const monogramInitial =
    (gift.sealInitial || gift.recipientName || 'L')
      .trim()
      .charAt(0)
      .toUpperCase() || 'L';

  const triggerGiftOpen = useCallback(() => {
    if (isOpening || passcodeLocked) return;
    soundEngine.playGiftOpen();
    setIsExitingStage(false);
    setIsOpening(true);
  }, [isOpening, passcodeLocked]);

  const handleExitStart = useCallback(() => {
    setIsExitingStage(true);
  }, []);

  const handleOpeningComplete = useCallback(() => {
    onOpenGift();
    setIsOpening(false);
    setIsExitingStage(false);
  }, [onOpenGift]);

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifySecret(passcodeInput.trim(), gift.passcodeHash, gift.passcode)) {
      setPasscodeLocked(false);
      setPasscodeError(false);
      soundEngine.playCardTurn('next');
    } else {
      setPasscodeError(true);
    }
  };

  return (
    <section
      aria-label="Gift Opening"
      className={`stage-exit-transition relative z-10 flex flex-col justify-between mx-auto w-full ${
        isCompactFrame
          ? 'h-full px-6 py-7'
          : 'min-h-[calc(100vh-4rem)] max-w-[420px] px-6 py-8 sm:py-10'
      }`}
      style={{
        opacity: isExitingStage ? 0 : 1,
        transform:
          !effectiveReducedMotion && isExitingStage
            ? 'translateY(10px)'
            : 'none',
        transition: effectiveReducedMotion
          ? 'opacity 250ms ease'
          : 'opacity 350ms cubic-bezier(0.4, 0, 0.2, 1), transform 350ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      {/* Top Keepsake Eyebrow and Personal Greeting */}
      <div className="flex flex-col items-center text-center">
        <div className="flex items-center gap-3">
          <span className="h-[1px] w-7 bg-[#C49A59]/45" aria-hidden="true" />
          <span className="font-sans text-[11px] font-medium tracking-[0.22em] uppercase text-[#DDA6AE]/85">
            A Personal Keepsake
          </span>
          <span className="h-[1px] w-7 bg-[#C49A59]/45" aria-hidden="true" />
        </div>

        {/* Personal Greeting: "For Lin" */}
        <h1
          className="mt-5 font-editorial font-semibold text-[#F6F0E8] tracking-tight"
          style={{
            fontSize: isCompactFrame ? '2.5rem' : 'clamp(2.5rem, 5vw, 3.1rem)',
            lineHeight: 1.1,
            textWrap: 'balance',
          }}
        >
          {gift.greetingTitle}
        </h1>

        {/* Short Introduction */}
        <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#EBCBC7]/90 max-w-[31ch] font-normal">
          {gift.introText}
        </p>
      </div>

      {/* Center Focal Anchor: 3D Velvet Keepsake Gift Box */}
      <div className="my-2 sm:my-4 flex flex-col items-center justify-center w-full">
        {passcodeLocked ? (
          <form
            onSubmit={handlePasscodeSubmit}
            className="w-full max-w-[320px] mx-auto paper-surface rounded-[4px] p-6 stationery-shadow border border-[#C49A59]/50 text-center"
          >
            <div className="mx-auto w-11 h-11 rounded-full bg-[#4A1728]/10 border border-[#C49A59]/50 flex items-center justify-center text-[#4A1728]">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="mt-3 font-editorial text-2xl font-semibold text-[#4A1728]">
              Private Gift
            </h2>
            <p className="mt-1.5 text-xs text-[#74666A] leading-relaxed">
              Enter your password to open this gift.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  setPasscodeError(false);
                }}
                placeholder="Password"
                aria-label="Password"
                className="w-32 min-h-[44px] h-11 text-center font-sans text-base tracking-[0.18em] rounded-[4px] bg-[#FAF5EE] border border-[#4A1728]/25 text-[#2B2022]"
              />
              <button
                type="submit"
                className="min-h-[44px] min-w-[44px] px-4 rounded-[4px] bg-[#4A1728] text-[#F6F0E8] text-xs font-medium hover:bg-[#38101E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Unlock
              </button>
            </div>
            {passcodeError && (
              <p className="mt-2 text-xs text-[#8E2A3E] font-medium">
                Incorrect password.
              </p>
            )}
          </form>
        ) : (
          <GiftBox3D
            isOpening={isOpening}
            monogramInitial={monogramInitial}
            recipientName={gift.recipientName}
            reducedMotion={reducedMotion}
            isCompactFrame={isCompactFrame}
            onBoxClick={triggerGiftOpen}
            onExitStart={handleExitStart}
            onOpeningComplete={handleOpeningComplete}
          />
        )}

        {/* Quiet subtitle below box (no sparkle icons) */}
        {!passcodeLocked && (
          <p className="mt-2 text-xs text-[#DDA6AE]/75 tracking-wide">
            {isOpening
              ? 'Opening your gift...'
              : `${gift.notes.length} notes and a personal letter inside`}
          </p>
        )}
      </div>

      {/* Bottom Primary Action */}
      <div className="w-full flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={triggerGiftOpen}
          disabled={isOpening || passcodeLocked}
          className="w-full max-w-[320px] min-h-[52px] py-3.5 px-6 rounded-[4px] paper-surface text-[#4A1728] font-sans font-semibold text-[15px] tracking-wide border border-[#C49A59]/50 shadow-lg hover:bg-[#FAF5EE] active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>{isOpening ? 'Opening Your Gift' : 'Open My Gift'}</span>
        </button>
      </div>
    </section>
  );
};

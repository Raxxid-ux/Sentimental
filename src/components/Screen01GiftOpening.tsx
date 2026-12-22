import React, { useState, useRef } from 'react';
import { Lock } from 'lucide-react';
import { GiftPackage } from '../data/sentimentsData';
import { soundEngine } from '../utils/soundEngine';
import { verifySecret } from '../utils/storageAndLogs';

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
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [passcodeLocked, setPasscodeLocked] = useState(requirePasscode);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !cardRef.current || isOpening) return;
    const rect = cardRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: -normY * 12,
      y: normX * 14,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const triggerGiftOpen = () => {
    if (isOpening) return;
    soundEngine.playGiftOpen();

    if (reducedMotion) {
      onOpenGift();
      return;
    }

    setIsOpening(true);
    setTilt({ x: 4, y: 0 });
    setTimeout(() => {
      onOpenGift();
      setIsOpening(false);
    }, 720);
  };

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
      className={`relative z-10 flex flex-col justify-between mx-auto w-full ${
        isCompactFrame
          ? 'h-full px-6 py-7'
          : 'min-h-[calc(100vh-4rem)] max-w-[420px] px-6 py-8 sm:py-10'
      }`}
    >
      {/* Top Sentiments Identity */}
      <div className="flex flex-col items-center text-center">
        <div className="flex items-center gap-3">
          <span className="h-[1px] w-7 bg-[#C49A59]/45" aria-hidden="true" />
          <span className="font-editorial text-sm tracking-[0.24em] uppercase text-[#DDA6AE]">
            Sentiments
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

      {/* Center Focal Anchor: 3D Tactile Keepsake Envelope */}
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="my-6 flex flex-col items-center justify-center perspective-stage"
      >
        {passcodeLocked ? (
          <form
            onSubmit={handlePasscodeSubmit}
            className="w-full paper-surface rounded-[20px] p-6 stationery-shadow border border-[#C49A59]/40 text-center"
          >
            <div className="mx-auto w-11 h-11 rounded-full bg-[#4A1728]/10 border border-[#C49A59]/50 flex items-center justify-center text-[#4A1728]">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="mt-3 font-editorial text-2xl font-semibold text-[#4A1728]">
              Private Gift
            </h2>
            <p className="mt-1.5 text-xs text-[#65565A] leading-relaxed">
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
                className="w-32 h-11 text-center font-mono text-base tracking-[0.2em] rounded-lg bg-[#FAF6F0] border border-[#4A1728]/25 text-[#2B2022]"
              />
              <button
                type="submit"
                className="min-h-[44px] px-4 rounded-lg bg-[#4A1728] text-[#F6F0E8] text-xs font-medium hover:bg-[#38101E] transition-colors whitespace-nowrap shrink-0"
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
          <div
            onClick={triggerGiftOpen}
            role="button"
            tabIndex={0}
            aria-label={`Keepsake envelope for ${gift.recipientName}. Activate to open your gift.`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerGiftOpen();
              }
            }}
            className="relative w-full max-w-[318px] aspect-[4/3.2] cursor-pointer select-none preserve-3d group"
            style={{
              transform: reducedMotion
                ? 'none'
                : `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${
                    isOpening ? 1.03 : 1
                  })`,
              transition: isOpening
                ? 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'transform 180ms ease-out',
            }}
          >
            {/* Soft warm ambient backglow behind envelope */}
            <div
              className="absolute -inset-3 rounded-[26px] opacity-65 group-hover:opacity-95 transition-opacity duration-500"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(196, 154, 89, 0.28), rgba(74, 23, 40, 0) 72%)',
                transform: 'translateZ(-18px)',
              }}
            />

            {/* Envelope Back Lining */}
            <div className="absolute inset-0 rounded-[18px] bg-gradient-to-b from-[#3B1220] to-[#260D16] border border-[#C49A59]/45 shadow-2xl overflow-hidden">
              <div
                className="absolute inset-2 rounded-[14px] border border-[#DDA6AE]/15"
                style={{
                  background:
                    'radial-gradient(circle at 50% 25%, rgba(235, 203, 199, 0.14), transparent 70%)',
                }}
              />
            </div>

            {/* Inner Warm Ivory Note Card Rising Upon Opening */}
            <div
              className="absolute inset-x-4 top-3 bottom-4 paper-surface rounded-[14px] p-4 border border-[#C49A59]/50 shadow-lg flex flex-col justify-between items-center text-center preserve-3d"
              style={{
                transform: isOpening
                  ? 'translate3d(0, -44px, 24px) scale(1.02)'
                  : 'translate3d(0, 4px, 8px)',
                transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <div className="w-full flex items-center justify-between text-[10px] tracking-[0.18em] uppercase text-[#65565A] border-b border-[#C49A59]/30 pb-2">
                <span>{gift.notes.length} Notes</span>
                <span>Personal Letter</span>
              </div>

              <div className="my-auto py-1">
                <p className="font-editorial italic text-xs text-[#65565A]">
                  Prepared for
                </p>
                <p className="font-editorial text-2xl font-semibold text-[#4A1728] mt-0.5">
                  {gift.recipientName}
                </p>
              </div>

              <div className="w-12 h-[1px] bg-[#C49A59]/45" />
            </div>

            {/* Envelope Front Pocket Flaps */}
            <div
              className="absolute inset-0 rounded-[18px] pointer-events-none overflow-hidden"
              style={{ transform: 'translateZ(16px)' }}
            >
              <svg
                viewBox="0 0 320 256"
                className="w-full h-full"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="envPocket" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4A1728" />
                    <stop offset="100%" stopColor="#2F101B" />
                  </linearGradient>
                  <linearGradient id="envSideLeft" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#561B2F" />
                    <stop offset="100%" stopColor="#3B1220" />
                  </linearGradient>
                  <linearGradient id="envSideRight" x1="1" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#52192C" />
                    <stop offset="100%" stopColor="#35101D" />
                  </linearGradient>
                </defs>
                <polygon
                  points="0,35 160,152 0,256"
                  fill="url(#envSideLeft)"
                  stroke="#C49A59"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
                <polygon
                  points="320,35 160,152 320,256"
                  fill="url(#envSideRight)"
                  stroke="#C49A59"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
                <polygon
                  points="0,256 160,132 320,256"
                  fill="url(#envPocket)"
                  stroke="#C49A59"
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                />
                <polyline
                  points="18,252 160,142 302,252"
                  fill="none"
                  stroke="#DDA6AE"
                  strokeOpacity="0.25"
                  strokeWidth="0.9"
                />
              </svg>
            </div>

            {/* Top Hinged Envelope Flap */}
            <div
              className="absolute inset-x-0 top-0 h-[58%] origin-top pointer-events-none"
              style={{
                transform: isOpening
                  ? 'translateZ(20px) rotateX(165deg)'
                  : 'translateZ(22px) rotateX(0deg)',
                transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <svg
                viewBox="0 0 320 148"
                className="w-full h-full drop-shadow-md"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="topFlapGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5E1E33" />
                    <stop offset="100%" stopColor="#421423" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,12 Q0,0 12,0 L308,0 Q320,0 320,12 L174,134 Q160,145 146,134 Z"
                  fill="url(#topFlapGrad)"
                  stroke="#C49A59"
                  strokeOpacity="0.6"
                  strokeWidth="1.2"
                />
                <path
                  d="M16,8 L160,126 L304,8"
                  fill="none"
                  stroke="#F6F0E8"
                  strokeOpacity="0.18"
                  strokeWidth="0.8"
                />
              </svg>
            </div>

            {/* 3D Embossed Muted Gold Wax Seal */}
            <div
              className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all duration-500 group-hover:scale-105"
              style={{
                transform: isOpening
                  ? 'translate3d(-50%, -50%, 34px) scale(0.75)'
                  : 'translate3d(-50%, -50%, 34px) scale(1)',
                opacity: isOpening ? 0 : 1,
                background:
                  'radial-gradient(circle at 35% 30%, #E5C185 0%, #C49A59 52%, #8C6630 100%)',
                boxShadow:
                  '0 10px 24px rgba(15, 5, 10, 0.65), inset 0 2px 3px rgba(255, 250, 240, 0.6), inset 0 -3px 6px rgba(74, 23, 40, 0.5)',
              }}
            >
              <div className="w-12 h-12 rounded-full border border-[#4A1728]/35 flex items-center justify-center">
                <span className="font-editorial font-bold text-xl text-[#3A1220] select-none">
                  {gift.sealInitial}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Quiet subtitle below envelope (no sparkle icons) */}
        {!passcodeLocked && (
          <p className="mt-4 text-xs text-[#DDA6AE]/75 tracking-wide">
            {isOpening
              ? 'Opening your gift...'
              : `${gift.notes.length} notes and a personal letter inside`}
          </p>
        )}
      </div>

      {/* Bottom Ergonomic Thumb-Zone Primary Action */}
      <div className="w-full flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={triggerGiftOpen}
          disabled={isOpening || passcodeLocked}
          className="w-full min-h-[52px] py-3.5 px-6 rounded-[14px] paper-surface text-[#4A1728] font-sans font-semibold text-[15px] tracking-wide border border-[#C49A59]/65 shadow-lg hover:bg-[#FAF6F0] active:scale-[0.98] transition-all duration-150 flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>{isOpening ? 'Opening Your Gift' : 'Open My Gift'}</span>
        </button>
      </div>
    </section>
  );
};

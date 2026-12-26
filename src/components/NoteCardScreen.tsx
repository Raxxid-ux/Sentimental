import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, BookOpen } from 'lucide-react';
import {
  GIFT_THEMES,
  GiftThemeId,
  SentimentNote,
} from '../data/sentimentsData';
import { EditorialArtPlate } from './EditorialArtPlate';
import { CardCornerRibbon } from './CardCornerRibbon';
import { addSnowSwipeImpulse } from './MidnightAtmosphere';
import { soundEngine } from '../utils/soundEngine';

interface NoteCardScreenProps {
  note: SentimentNote;
  upcomingNotes?: SentimentNote[];
  totalNotes: number;
  receiverQuotes?: string[];
  showBackgroundQuotes?: boolean;
  themeId?: GiftThemeId;
  onBackToOpening: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectNoteIndex?: (idx: number) => void;
  onWindGust?: (direction: 'left' | 'right', strength?: number) => void;
  reducedMotion?: boolean;
  isCompactFrame?: boolean;
  enteringFromGiftBox?: boolean;
  onBoxEntranceComplete?: () => void;
}

export const NoteCardScreen: React.FC<NoteCardScreenProps> = ({
  note,
  upcomingNotes = [],
  totalNotes,
  themeId = 'eve_midnight',
  onBackToOpening,
  onPrev,
  onNext,
  onSelectNoteIndex,
  onWindGust,
  reducedMotion = false,
  isCompactFrame = false,
  enteringFromGiftBox = false,
  onBoxEntranceComplete,
}) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [swipePhase, setSwipePhase] = useState<
    | 'idle'
    | 'exit-left'
    | 'exit-right'
    | 'enter-from-right'
    | 'enter-from-left'
    | 'nudge-left'
  >('idle');
  const [passingWindOpacity, setPassingWindOpacity] = useState<'left' | 'right' | null>(null);
  const [showIndexSheet, setShowIndexSheet] = useState(false);

  const osReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const effectiveReducedMotion = reducedMotion || Boolean(osReducedMotion);

  const [isEmergingFromBox, setIsEmergingFromBox] = useState(
    () => enteringFromGiftBox
  );

  // Next / Previous buttons ONLY appear after 8 seconds of inactivity
  const [showIdleNavButtons, setShowIdleNavButtons] = useState(false);
  const hasPlayedFirstNudge = useRef(false);
  const idleTimerRef = useRef<number | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const cardInnerRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number | null>(null);
  const lastDragPoint = useRef<{ x: number; y: number } | null>(null);
  const [deckHeight, setDeckHeight] = useState<number | null>(null);

  const theme = GIFT_THEMES[themeId] || GIFT_THEMES.eve_midnight;

  const measureDeckHeight = useCallback(() => {
    const innerEl = cardInnerRef.current;
    if (!innerEl) return;
    const isDesktop =
      typeof window !== 'undefined' && window.innerWidth >= 640;
    const baseline = isCompactFrame ? 410 : isDesktop ? 500 : 470;
    const verticalChrome =
      note.type === 'image'
        ? isDesktop
          ? 58
          : 54
        : isDesktop
        ? 78
        : 70;
    const naturalTotal = Math.ceil(innerEl.offsetHeight + verticalChrome);
    const nextHeight = Math.max(baseline, naturalTotal);
    setDeckHeight((prev) => (prev === nextHeight ? prev : nextHeight));
  }, [isCompactFrame, note.type]);

  useEffect(() => {
    measureDeckHeight();
    const innerEl = cardInnerRef.current;
    if (!innerEl) return;
    const ro = new ResizeObserver(() => measureDeckHeight());
    ro.observe(innerEl);
    window.addEventListener('resize', measureDeckHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureDeckHeight);
    };
  }, [note.id, note.message, note.heading, measureDeckHeight]);

  const resetIdleTimer = useCallback(() => {
    setShowIdleNavButtons(false);
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      setShowIdleNavButtons(true);
    }, 8000);
  }, []);

  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, [note.id, resetIdleTimer]);

  // Clear box emergence animation state once Card 1 settles so normal swiping stays snappy
  useEffect(() => {
    if (!isEmergingFromBox) return;
    const duration = effectiveReducedMotion ? 260 : 920;
    const timer = window.setTimeout(() => {
      setIsEmergingFromBox(false);
      onBoxEntranceComplete?.();
    }, duration);
    return () => window.clearTimeout(timer);
  }, [isEmergingFromBox, effectiveReducedMotion, onBoxEntranceComplete]);

  // First opening gentle leftward nudge on Card 1 (waits until after the 900ms rising entrance finishes)
  useEffect(() => {
    if (
      note.index === 1 &&
      !hasPlayedFirstNudge.current &&
      !effectiveReducedMotion
    ) {
      hasPlayedFirstNudge.current = true;
      const nudgeDelay = enteringFromGiftBox ? 1120 : 450;
      const t1 = window.setTimeout(() => {
        setSwipePhase('nudge-left');
        onWindGust?.('left', 0.9);
      }, nudgeDelay);
      const t2 = window.setTimeout(() => {
        setSwipePhase('idle');
      }, nudgeDelay + 700);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [note.index, effectiveReducedMotion, enteringFromGiftBox, onWindGust]);

  const triggerNavigate = useCallback(
    (dir: 'next' | 'prev') => {
      resetIdleTimer();
      soundEngine.playCardTurn(dir);

      const windDir = dir === 'next' ? 'left' : 'right';
      onWindGust?.(windDir, 1.9);
      setPassingWindOpacity(windDir);
      window.setTimeout(() => setPassingWindOpacity(null), 420);

      if (reducedMotion) {
        if (dir === 'next') onNext();
        else onPrev();
        return;
      }

      setSwipePhase(dir === 'next' ? 'exit-left' : 'exit-right');
      setTilt({ x: 0, y: 0 });
      setDragOffsetX(0);

      window.setTimeout(() => {
        if (dir === 'next') onNext();
        else onPrev();
        setSwipePhase(
          dir === 'next' ? 'enter-from-right' : 'enter-from-left'
        );
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            setSwipePhase('idle');
          });
        });
      }, 270);
    },
    [onNext, onPrev, onWindGust, reducedMotion, resetIdleTimer]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    resetIdleTimer();
    dragStartX.current = e.clientX;
    lastDragPoint.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    resetIdleTimer();
    if (dragStartX.current !== null && isDragging) {
      const delta = e.clientX - dragStartX.current;
      const damped = Math.max(-120, Math.min(120, delta * 0.72));
      setDragOffsetX(damped);

      if (lastDragPoint.current && !effectiveReducedMotion) {
        const stepX = e.clientX - lastDragPoint.current.x;
        const stepY = e.clientY - lastDragPoint.current.y;
        if (Math.abs(stepX) > 0.5 || Math.abs(stepY) > 0.5) {
          addSnowSwipeImpulse(stepX * 0.022, -stepY * 0.01);
        }
      }
      lastDragPoint.current = { x: e.clientX, y: e.clientY };
      return;
    }

    if (effectiveReducedMotion || isEmergingFromBox || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: -normY * 6.5,
      y: normX * 7.5,
    });
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const deltaX = e.clientX - dragStartX.current;
    dragStartX.current = null;
    lastDragPoint.current = null;
    setIsDragging(false);

    if (deltaX < -44) {
      triggerNavigate('next');
    } else if (deltaX > 44 && note.index > 1) {
      triggerNavigate('prev');
    } else {
      setDragOffsetX(0);
    }
  };

  const handlePointerLeave = () => {
    if (!isDragging) {
      setTilt({ x: 0, y: 0 });
    }
  };

  const progressPercentage = Math.round((note.index / totalNotes) * 100);
  const paragraphs = note.message.split('\n\n');

  const hasCornerRibbon = note.index === 1 || note.index === totalNotes;

  // Progress ratio of current drag/exit (0 to 1) so the stacked card underneath smoothly scales up
  const dragProgress = isDragging
    ? Math.min(1, Math.abs(dragOffsetX) / 95)
    : swipePhase === 'exit-left' || swipePhase === 'exit-right'
    ? 1
    : 0;

  const getCardMotionStyle = (): React.CSSProperties => {
    const heightStyle: React.CSSProperties = deckHeight
      ? { height: `${deckHeight}px` }
      : {};
    const heightTransitionOnly =
      'height 500ms cubic-bezier(0.22, 1, 0.36, 1), min-height 500ms cubic-bezier(0.22, 1, 0.36, 1)';
    const heightTransitionSuffix = `, ${heightTransitionOnly}`;

    if (effectiveReducedMotion) {
      return {
        ...heightStyle,
        backgroundColor: theme.cardBg,
        color: theme.cardText,
      };
    }

    if (isDragging && dragOffsetX !== 0) {
      const dragOpacity = Math.max(0.45, 1 - Math.abs(dragOffsetX) / 195);
      return {
        ...heightStyle,
        backgroundColor: theme.cardBg,
        color: theme.cardText,
        transform: `translate3d(${dragOffsetX}px, 0px, 0px) rotateZ(${
          dragOffsetX * 0.032
        }deg) rotateY(${dragOffsetX * 0.05}deg)`,
        opacity: dragOpacity,
        transition: heightTransitionOnly,
      };
    }

    if (swipePhase === 'nudge-left') {
      return {
        ...heightStyle,
        backgroundColor: theme.cardBg,
        color: theme.cardText,
        transform:
          'translate3d(-34px, 0px, 6px) rotateZ(-2.2deg) rotateY(-4deg)',
        opacity: 0.94,
        transition: `transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 560ms ease${heightTransitionSuffix}`,
      };
    }

    if (swipePhase === 'exit-left') {
      return {
        ...heightStyle,
        backgroundColor: theme.cardBg,
        color: theme.cardText,
        transform:
          'translate3d(-92px, 4px, -18px) rotateZ(-3.2deg) rotateY(-6deg) scale(0.96)',
        opacity: 0,
        transition: `transform 270ms cubic-bezier(0.22, 1, 0.36, 1), opacity 250ms ease-out${heightTransitionSuffix}`,
      };
    }

    if (swipePhase === 'exit-right') {
      return {
        ...heightStyle,
        backgroundColor: theme.cardBg,
        color: theme.cardText,
        transform:
          'translate3d(92px, 4px, -18px) rotateZ(3.2deg) rotateY(6deg) scale(0.96)',
        opacity: 0,
        transition: `transform 270ms cubic-bezier(0.22, 1, 0.36, 1), opacity 250ms ease-out${heightTransitionSuffix}`,
      };
    }

    if (swipePhase === 'enter-from-right') {
      return {
        ...heightStyle,
        backgroundColor: theme.cardBg,
        color: theme.cardText,
        transform: 'translate3d(38px, 0px, -8px) scale(0.98)',
        opacity: 0,
        transition: heightTransitionOnly,
      };
    }

    if (swipePhase === 'enter-from-left') {
      return {
        ...heightStyle,
        backgroundColor: theme.cardBg,
        color: theme.cardText,
        transform: 'translate3d(-38px, 0px, -8px) scale(0.98)',
        opacity: 0,
        transition: heightTransitionOnly,
      };
    }

    return {
      ...heightStyle,
      backgroundColor: theme.cardBg,
      color: theme.cardText,
      transform: `translate3d(0px, 0px, 0px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
      opacity: 1,
      transition: `transform 340ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms ease-out${heightTransitionSuffix}`,
    };
  };

  return (
    <section
      aria-label={`Card ${note.index} of ${totalNotes}: ${note.heading}`}
      onPointerMove={resetIdleTimer}
      onTouchStart={resetIdleTimer}
      className={`relative z-10 flex flex-col justify-between mx-auto w-full ${
        isCompactFrame
          ? 'h-full px-5 py-4'
          : 'min-h-[calc(100vh-4rem)] max-w-[440px] px-5 pt-4 pb-16 sm:py-8'
      }`}
    >
      {/* Top Bar: Navigation Back & Progress Indicator */}
      <div
        className={`relative z-30 ${
          isEmergingFromBox
            ? effectiveReducedMotion
              ? 'rm-crossfade-emerge'
              : 'card-header-emerge'
            : ''
        }`}
      >
        <header className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              soundEngine.playCardTurn('prev');
              onBackToOpening();
            }}
            aria-label="Back to Gift Opening"
            className="min-h-[44px] min-w-[44px] px-2.5 rounded-[4px] flex items-center gap-1.5 text-xs font-medium text-[#F6F0E8]/90 hover:text-[#F6F0E8] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft
              className="w-4 h-4"
              style={{ color: theme.accentSoft }}
            />
            <span>Back</span>
          </button>

          {/* Center Progress Indicator */}
          <div
            className="flex flex-col items-center flex-1 max-w-[160px]"
            aria-live="polite"
          >
            <div className="flex items-center gap-2 font-sans text-[11px] font-medium tracking-[0.18em] uppercase tabular-nums text-[#F6F0E8]">
              <span>
                {note.index} of {totalNotes}
              </span>
            </div>
            <div className="mt-1.5 w-full h-1 rounded-full bg-[#F6F0E8]/15 overflow-hidden">
              <div
                className="h-full transition-all duration-300 ease-out rounded-full"
                style={{
                  width: `${progressPercentage}%`,
                  backgroundColor: theme.accentGold,
                }}
              />
            </div>
          </div>

          {onSelectNoteIndex ? (
            <button
              type="button"
              onClick={() => setShowIndexSheet((prev) => !prev)}
              aria-label={`Browse all ${totalNotes} cards`}
              aria-expanded={showIndexSheet}
              className="min-h-[44px] min-w-[44px] px-2.5 rounded-[4px] flex items-center justify-center gap-1.5 text-xs font-medium text-[#F6F0E8]/90 hover:text-[#F6F0E8] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen
                className="w-4 h-4"
                style={{ color: theme.accentGold }}
              />
              <span>Cards</span>
            </button>
          ) : (
            <div className="w-[44px]" aria-hidden="true" />
          )}
        </header>

        {/* Quick Card Drawer Overlay */}
        {showIndexSheet && onSelectNoteIndex && (
          <div className="absolute inset-x-0 top-full mt-2 z-30 p-3.5 rounded-[4px] bg-[#200D16]/96 backdrop-blur-md border border-[#C49A59]/40 shadow-2xl max-h-[220px] overflow-y-auto">
            <div className="flex items-center justify-between mb-2.5 px-0.5">
              <span className="font-sans text-[11px] font-medium tracking-[0.18em] uppercase text-[#DDA6AE]">
                Select a Card (1 to {totalNotes})
              </span>
              <button
                type="button"
                onClick={() => setShowIndexSheet(false)}
                className="min-h-[44px] min-w-[44px] px-2 -mr-1 -my-2 inline-flex items-center justify-end text-xs text-[#C49A59] underline cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: totalNotes }, (_, idx) => {
                const num = idx + 1;
                const isCurrent = num === note.index;
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      onSelectNoteIndex(idx);
                      setShowIndexSheet(false);
                    }}
                    className={`min-h-[44px] min-w-[44px] rounded-[4px] font-sans text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#C49A59] text-[#200D16] font-semibold'
                        : 'bg-[#28141D] text-[#F6F0E8] border border-[#C49A59]/20 hover:bg-[#4A1728]/60'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* REAL STACKED UPCOMING CARDS + ACTIVE CARD */}
      <div
        className={`my-auto py-3 relative perspective-stage ${
          isEmergingFromBox
            ? effectiveReducedMotion
              ? 'rm-crossfade-emerge'
              : 'card-deck-emerge'
            : ''
        }`}
      >
        {/* Card Stack Stage Container */}
        <div
          className={`relative ${
            isCompactFrame ? 'min-h-[410px]' : 'min-h-[470px] sm:min-h-[500px]'
          } transition-[height,min-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]`}
          style={deckHeight ? { height: `${deckHeight}px` } : undefined}
        >
          {/* Very Slight Opacity Breeze Passing By Over the Stack When Swiping */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 z-40 rounded-3xl transition-all duration-300 ease-out"
            style={{
              opacity: passingWindOpacity ? 0.16 : isDragging && Math.abs(dragOffsetX) > 15 ? 0.1 : 0,
              transform:
                passingWindOpacity === 'left' || dragOffsetX < 0
                  ? 'translateX(-18px)'
                  : 'translateX(18px)',
              background:
                'linear-gradient(105deg, transparent 20%, rgba(246, 240, 232, 0.35) 50%, transparent 80%)',
            }}
          />

          {/* UPCOMING CARD +2 IN STACK (Deepest Stacked Card) */}
          {upcomingNotes[1] && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 paper-surface rounded-[4px] border border-[#C49A59]/30 overflow-hidden select-none"
              style={{
                backgroundColor: theme.cardBg,
                color: theme.cardText,
                zIndex: 1,
                transform: `translate3d(0px, ${
                  26 - dragProgress * 12
                }px, -34px) scale(${0.93 + dragProgress * 0.035}) rotateZ(${
                  2.1 - dragProgress * 0.7
                }deg)`,
                opacity: 0.68 + dragProgress * 0.2,
                transition: isDragging
                  ? 'none'
                  : 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1), opacity 280ms ease',
              }}
            />
          )}

          {/* UPCOMING CARD +1 IN STACK (Directly Underneath Active Card with Real Content) */}
          {upcomingNotes[0] && (
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 paper-surface rounded-[4px] stationery-shadow border border-[#C49A59]/40 overflow-hidden select-none ${
                upcomingNotes[0].type === 'image'
                  ? 'p-4 sm:p-5 pb-8'
                  : 'px-6 py-8 sm:px-8 sm:py-9 pb-10'
              }`}
              style={{
                backgroundColor: theme.cardBg,
                color: theme.cardText,
                zIndex: 2,
                transform: `translate3d(0px, ${
                  14 - dragProgress * 14
                }px, ${-16 + dragProgress * 16}px) scale(${
                  0.965 + dragProgress * 0.035
                }) rotateZ(${-1.4 + dragProgress * 1.4}deg)`,
                opacity: 0.88 + dragProgress * 0.12,
                transition: isDragging
                  ? 'none'
                  : 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1), opacity 280ms ease',
              }}
            >
              {upcomingNotes[0].type === 'image' ? (
                <div className="flex flex-col justify-between h-full">
                  <div>
                    <div className="p-1.5 bg-[#FAF5EE] border border-[#C49A59]/22 rounded-[2px]">
                      <EditorialArtPlate
                        plate={upcomingNotes[0].artPlate}
                        customImageUrl={upcomingNotes[0].customImageUrl}
                        alt={upcomingNotes[0].heading}
                        className="w-full aspect-[4/2.65] rounded-none"
                      />
                    </div>
                    <div className="my-3 h-[1px] w-full bg-[#C49A59]/30" />
                  </div>
                  <div className="px-1 flex-1 flex flex-col justify-center">
                    <h3
                      className="font-editorial font-semibold tracking-tight text-2xl"
                      style={{ color: theme.headingColor }}
                    >
                      {upcomingNotes[0].heading}
                    </h3>
                    <p
                      className="mt-2 font-editorial text-[17px] sm:text-[18px] leading-[1.68] text-[#2B2022] line-clamp-3"
                      style={{ color: theme.cardText }}
                    >
                      {upcomingNotes[0].message}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-between h-full">
                  <span className="font-sans text-[11px] font-medium tracking-[0.18em] uppercase text-[#74666A]">
                    Note {String(upcomingNotes[0].index).padStart(2, '0')}
                  </span>
                  <div className="my-5">
                    <h3
                      className="font-editorial font-semibold tracking-tight text-3xl"
                      style={{ color: theme.headingColor }}
                    >
                      {upcomingNotes[0].heading}
                    </h3>
                    <div
                      className="mt-3 mb-4 h-[1px] w-14"
                      style={{ backgroundColor: theme.accentGold }}
                    />
                    <p
                      className="font-editorial text-[17px] sm:text-[18px] leading-[1.68] text-[#2B2022] line-clamp-4"
                      style={{ color: theme.cardText }}
                    >
                      {upcomingNotes[0].message}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[#C49A59]/25 text-xs font-editorial italic text-[#74666A]">
                    <span>Sentiments Keepsake</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ACTIVE FOREGROUND SWIPEABLE CARD */}
          <article
            ref={cardRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            onPointerLeave={handlePointerLeave}
            className={`paper-surface rounded-[4px] stationery-shadow border border-[#C49A59]/45 relative z-10 preserve-3d touch-pan-y cursor-grab active:cursor-grabbing select-none flex flex-col justify-between ${
              isCompactFrame
                ? 'min-h-[410px]'
                : 'min-h-[470px] sm:min-h-[500px]'
            } transition-[height,min-height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              note.type === 'image'
                ? 'p-4 sm:p-5 pb-9'
                : 'px-6 pt-7 pb-10 sm:px-8 sm:pt-8 sm:pb-11'
            }`}
            style={getCardMotionStyle()}
          >
            {note.type === 'text' && (
              <div
                className="pointer-events-none absolute inset-3 rounded-[2px] border"
                style={{ borderColor: `${theme.headingColor}1F` }}
                aria-hidden="true"
              />
            )}

            {note.type === 'image' ? (
              <div
                ref={cardInnerRef}
                className={`flex flex-col justify-between w-full ${
                  isCompactFrame
                    ? 'min-h-[356px]'
                    : 'min-h-[416px] sm:min-h-[442px]'
                }`}
              >
                <div>
                  <div className="p-1.5 bg-[#FAF5EE] border border-[#C49A59]/22 rounded-[2px]">
                    <EditorialArtPlate
                      plate={note.artPlate}
                      customImageUrl={note.customImageUrl}
                      alt={note.heading}
                      tiltX={tilt.x}
                      tiltY={tilt.y}
                      className="w-full aspect-[4/2.65] rounded-none"
                    />
                  </div>

                  {note.imageCaption && (
                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#74666A] font-editorial italic px-1">
                      <span>{note.imageCaption}</span>
                      {note.memoryDate && (
                        <span className="not-italic font-sans text-[11px] font-medium tracking-[0.18em] uppercase text-[#74666A]">
                          {note.memoryDate}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="my-3 h-[1px] w-full bg-[#C49A59]/30" />
                </div>

                <div
                  className={`px-1 flex-1 flex flex-col justify-center ${
                    hasCornerRibbon ? 'pr-14' : ''
                  }`}
                >
                  <h2
                    className="font-editorial font-semibold tracking-tight"
                    style={{
                      color: theme.headingColor,
                      fontSize: isCompactFrame ? '1.65rem' : '1.85rem',
                      lineHeight: 1.18,
                      textWrap: 'balance',
                    }}
                  >
                    {note.heading}
                  </h2>
                  <p
                    className="mt-2 font-editorial text-[17px] sm:text-[18px] leading-[1.68] text-[#2B2022] font-normal"
                    style={{ color: theme.cardText }}
                  >
                    {note.message}
                  </p>
                </div>
              </div>
            ) : (
              <div
                ref={cardInnerRef}
                className={`relative z-10 flex flex-col justify-between w-full ${
                  isCompactFrame
                    ? 'min-h-[340px]'
                    : 'min-h-[400px] sm:min-h-[422px]'
                }`}
              >
                <div className="flex items-center justify-between text-[#74666A]">
                  <span className="font-sans text-[11px] font-medium tracking-[0.18em] uppercase text-[#74666A]">
                    Note {String(note.index).padStart(2, '0')}
                  </span>
                </div>

                <div className="my-5">
                  <h2
                    className="font-editorial font-semibold tracking-tight"
                    style={{
                      color: theme.headingColor,
                      fontSize: isCompactFrame ? '1.9rem' : '2.1rem',
                      lineHeight: 1.15,
                      textWrap: 'balance',
                    }}
                  >
                    {note.heading}
                  </h2>

                  <div
                    className="mt-3 mb-4 h-[1px] w-14"
                    style={{ backgroundColor: theme.accentGold }}
                  />

                  <div
                    className="space-y-4 font-editorial text-[17px] sm:text-[18px] leading-[1.68] text-[#2B2022]"
                    style={{ color: theme.cardText }}
                  >
                    {paragraphs.map((para, pIdx) => (
                      <p key={pIdx}>{para}</p>
                    ))}
                  </div>
                </div>

                <div
                  className={`pt-3 border-t border-[#C49A59]/25 flex items-start justify-between gap-3 text-xs font-editorial italic text-[#74666A] ${
                    hasCornerRibbon ? 'pr-16' : ''
                  }`}
                >
                  <span className="shrink-0">Sentiments Keepsake</span>
                  <span className="text-right leading-snug">
                    “{note.echoQuote}”
                  </span>
                </div>
              </div>
            )}

            {/* Golden Ring Eyelet and Dark Wine Satin Ribbon on Starting and Ending Cards */}
            {hasCornerRibbon && (
              <CardCornerRibbon
                reducedMotion={reducedMotion}
                variant={note.index === 1 ? 'start' : 'end'}
              />
            )}
          </article>
        </div>
      </div>

      {/* Bottom Area: Empty by default for swipe first; Previous and Next buttons fade in after 8 seconds of inactivity */}
      <footer
        onPointerMove={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
        className="min-h-[60px] flex items-center justify-center pt-4"
      >
        <div
          className={`w-full grid grid-cols-2 gap-3 transition-all duration-700 ${
            showIdleNavButtons
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
          aria-hidden={!showIdleNavButtons}
        >
          <button
            type="button"
            tabIndex={showIdleNavButtons ? 0 : -1}
            onClick={() => triggerNavigate('prev')}
            disabled={note.index <= 1}
            className="min-h-[46px] min-w-[44px] py-2 px-4 rounded-[4px] bg-[#200D16]/85 border border-[#C49A59]/35 text-[#F6F0E8] text-xs font-medium flex items-center justify-center gap-2 hover:bg-[#28141D] active:scale-[0.98] transition-all duration-150 disabled:opacity-35 disabled:pointer-events-none cursor-pointer whitespace-nowrap shrink-0"
          >
            <ChevronLeft
              className="w-4 h-4"
              style={{ color: theme.accentSoft }}
            />
            <span>Previous</span>
          </button>

          <button
            type="button"
            tabIndex={showIdleNavButtons ? 0 : -1}
            onClick={() => triggerNavigate('next')}
            className="min-h-[46px] min-w-[44px] py-2 px-4 rounded-[4px] paper-surface border border-[#C49A59]/60 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#FAF5EE] active:scale-[0.98] transition-all duration-150 shadow-md cursor-pointer whitespace-nowrap shrink-0"
            style={{ color: theme.headingColor }}
          >
            <span>
              {note.index === totalNotes ? 'Read Final Letter' : 'Next'}
            </span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </footer>
    </section>
  );
};

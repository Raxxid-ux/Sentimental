import React, { useEffect, useRef, useState } from 'react';
import { GIFT_THEMES, GiftThemeId } from '../data/sentimentsData';

export interface WindGustSignal {
  direction: 'left' | 'right';
  strength?: number;
  timestamp: number;
}

interface MidnightAtmosphereProps {
  activeQuote?: string;
  receiverQuotes?: string[];
  showBackgroundQuotes?: boolean;
  themeId?: GiftThemeId;
  stage: 'home' | 'passcode' | 'opening' | 'notes' | 'letter';
  reducedMotion?: boolean;
  snowfallEnabled?: boolean;
  windSignal?: WindGustSignal | null;
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  wobble: number;
  wobbleSpeed: number;
}

const QUOTE_POSITIONS = [
  { top: '14%', left: '8%', align: 'left' as const },
  { top: '20%', right: '8%', align: 'right' as const },
  { bottom: '18%', left: '9%', align: 'left' as const },
  { bottom: '22%', right: '9%', align: 'right' as const },
];

export const MidnightAtmosphere: React.FC<MidnightAtmosphereProps> = ({
  activeQuote,
  receiverQuotes = [],
  showBackgroundQuotes = true,
  themeId = 'eve_midnight',
  stage,
  reducedMotion = false,
  snowfallEnabled = true,
  windSignal = null,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const windVelocityXRef = useRef<number>(0);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [quoteVisible, setQuoteVisible] = useState(true);
  const [breezeWisp, setBreezeWisp] = useState<'left' | 'right' | null>(null);

  const theme = GIFT_THEMES[themeId] || GIFT_THEMES.eve_midnight;

  // Apply gentle horizontal wind impulse to the snowfall whenever user swipes a card
  useEffect(() => {
    if (!windSignal || reducedMotion) return;
    const mag = windSignal.strength ?? 1.85;
    windVelocityXRef.current =
      windSignal.direction === 'left' ? -mag : mag;

    setBreezeWisp(windSignal.direction);
    const timer = window.setTimeout(() => {
      setBreezeWisp(null);
    }, 520);
    return () => clearTimeout(timer);
  }, [windSignal, reducedMotion]);

  const allQuotes =
    receiverQuotes.length > 0
      ? receiverQuotes
      : activeQuote
      ? [`“${activeQuote}”`]
      : [];

  useEffect(() => {
    if (!showBackgroundQuotes || allQuotes.length === 0 || reducedMotion) {
      setQuoteVisible(true);
      return;
    }

    const cycleInterval = window.setInterval(() => {
      setQuoteVisible(false);
      setTimeout(() => {
        setQuoteIdx((prev) => (prev + 1) % allQuotes.length);
        setQuoteVisible(true);
      }, 1400);
    }, 5600);

    return () => clearInterval(cycleInterval);
  }, [showBackgroundQuotes, allQuotes.length, reducedMotion]);

  // HTML5 Canvas Snowfall Engine with Card-Swipe Wind Response
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !snowfallEnabled || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isMobile = width < 768;
    const flakeCount = isMobile ? 42 : 135;

    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.2 + 0.8,
      speedY: Math.random() * 0.65 + 0.25,
      speedX: (Math.random() - 0.5) * 0.32,
      opacity: Math.random() * 0.52 + 0.14,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: Math.random() * 0.018 + 0.005,
    }));

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    const renderSnow = () => {
      ctx.clearRect(0, 0, width, height);

      // Smoothly decay swipe wind velocity so the snow drifts gently then settles
      windVelocityXRef.current *= 0.968;
      if (Math.abs(windVelocityXRef.current) < 0.01) {
        windVelocityXRef.current = 0;
      }

      const activeWind = windVelocityXRef.current;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.wobble += f.wobbleSpeed;
        f.y += f.speedY;
        // Larger flakes catch slightly more of the passing card-swipe breeze
        const sizeFactor = 0.65 + f.radius * 0.3;
        f.x += f.speedX + Math.sin(f.wobble) * 0.26 + activeWind * sizeFactor;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${theme.snowColor}, ${f.opacity})`;
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(renderSnow);
    };

    renderSnow();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [snowfallEnabled, reducedMotion, theme.snowColor]);

  const currentFadingQuote =
    allQuotes.length > 0 ? allQuotes[quoteIdx % allQuotes.length] : '';
  const pos = QUOTE_POSITIONS[quoteIdx % QUOTE_POSITIONS.length];

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 transition-colors duration-700"
      style={{ background: theme.stageGradient }}
      aria-hidden="true"
    >
      {/* Controlled warm spotlight behind the central artifact */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[580px] h-[580px] rounded-full transition-opacity duration-700"
        style={{
          background:
            stage === 'opening'
              ? `radial-gradient(circle, ${theme.accentGold}28 0%, ${theme.headingColor}55 45%, transparent 72%)`
              : `radial-gradient(circle, ${theme.accentSoft}20 0%, ${theme.headingColor}44 50%, transparent 75%)`,
        }}
      />

      {/* Top warm atmospheric vignette */}
      <div
        className="absolute inset-x-0 top-0 h-64"
        style={{
          background:
            'linear-gradient(180deg, rgba(12, 5, 9, 0.72) 0%, transparent 100%)',
        }}
      />

      {/* Very Slight Opacity Wind Veil Passing By During Card Swipe */}
      <div
        className="absolute inset-0 transition-all duration-500 ease-out pointer-events-none"
        style={{
          opacity: breezeWisp ? 0.14 : 0,
          transform:
            breezeWisp === 'left'
              ? 'translateX(-36px)'
              : breezeWisp === 'right'
              ? 'translateX(36px)'
              : 'translateX(0px)',
          background:
            breezeWisp === 'left'
              ? `linear-gradient(90deg, transparent 15%, ${theme.accentSoft}38 50%, transparent 85%)`
              : `linear-gradient(270deg, transparent 15%, ${theme.accentSoft}38 50%, transparent 85%)`,
        }}
      />

      {/* HTML5 Snowfall Background Canvas */}
      {snowfallEnabled && !reducedMotion && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none opacity-90"
        />
      )}

      {/* Fading Receiver Quotes in the Peripheral Stage */}
      {showBackgroundQuotes &&
        currentFadingQuote &&
        (stage === 'notes' || stage === 'opening' || stage === 'letter') && (
          <div
            className="hidden md:block absolute max-w-[290px] lg:max-w-[340px] transition-all duration-[1400ms] ease-in-out select-none"
            style={{
              top: pos.top,
              bottom: pos.bottom,
              left: pos.left,
              right: pos.right,
              textAlign: pos.align,
              opacity: quoteVisible ? 0.42 : 0,
              transform: quoteVisible
                ? 'translateY(0px) scale(1)'
                : 'translateY(8px) scale(0.98)',
            }}
          >
            <p
              className="font-editorial italic text-xl lg:text-2xl leading-relaxed"
              style={{ color: theme.accentSoft }}
            >
              {currentFadingQuote}
            </p>
          </div>
        )}
    </div>
  );
};

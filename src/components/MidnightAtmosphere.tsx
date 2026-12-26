import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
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

type ImpulseHandler = (vx: number, vy?: number) => void;
const activeImpulseListeners = new Set<ImpulseHandler>();

export function addSnowSwipeImpulse(vx: number, vy = 0): void {
  activeImpulseListeners.forEach((fn) => fn(vx, vy));
}

const VELVET_HEARTH_GRADIENT =
  'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(240, 184, 152, 0.16), transparent 65%), linear-gradient(180deg, #16060b 0%, #2b0d15 52%, #421622 100%)';

const SNOW_CONFIG = {
  farDensity: 300,
  farSize: 1.4,
  nearDensity: 40,
  nearSize: 4.8,
  speed: 1,
  wind: 0.2,
  organicWind: true,
  opacity: 0.25,
  parallax: 2,
  snowColor: 0xfff5ec,
};

interface LayerSpec {
  layer: 'bg' | 'fg';
  count: number;
  zMin: number;
  zMax: number;
  size: number;
  speed: number;
  sway: number;
  materialOpacity: number;
}

interface LayerRuntime {
  spec: LayerSpec;
  geometry: THREE.BufferGeometry;
  material: THREE.PointsMaterial;
  points: THREE.Points;
  speeds: Float32Array;
  phases: Float32Array;
}

const QUOTE_STAGE_SLOTS = [
  'top-[18%] left-10 max-w-[220px] text-left',
  'top-[22%] right-10 max-w-[220px] text-right',
  'bottom-[20%] left-10 max-w-[220px] text-left',
  'bottom-[24%] right-10 max-w-[220px] text-right',
];

function createSoftFlakeTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.75)');
  grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function resolveThemeSnowColor(themeId: GiftThemeId, rgbString: string): THREE.Color {
  if (themeId === 'eve_midnight') {
    return new THREE.Color(SNOW_CONFIG.snowColor);
  }
  const parts = rgbString.split(',').map((n) => parseFloat(n.trim()));
  if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
    return new THREE.Color(parts[0] / 255, parts[1] / 255, parts[2] / 255);
  }
  return new THREE.Color(SNOW_CONFIG.snowColor);
}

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
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [osReducedMotion, setOsReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      : false
  );
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [quoteVisible, setQuoteVisible] = useState(true);
  const [breezeWisp, setBreezeWisp] = useState<'left' | 'right' | null>(null);

  const effectiveReducedMotion = reducedMotion || osReducedMotion;
  const theme = GIFT_THEMES[themeId] || GIFT_THEMES.eve_midnight;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setOsReducedMotion(e.matches);
    setOsReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Trigger subtle wind veil and snowfall impulse when discrete windSignal fires
  useEffect(() => {
    if (!windSignal || effectiveReducedMotion) return;
    const mag = windSignal.strength ?? 1.8;
    const vx = windSignal.direction === 'left' ? -mag * 0.88 : mag * 0.88;
    addSnowSwipeImpulse(vx, 0.08);

    setBreezeWisp(windSignal.direction);
    const timer = window.setTimeout(() => {
      setBreezeWisp(null);
    }, 520);
    return () => window.clearTimeout(timer);
  }, [windSignal, effectiveReducedMotion]);

  const allQuotes =
    receiverQuotes.length > 0
      ? receiverQuotes
      : activeQuote
      ? [`“${activeQuote}”`]
      : [];

  // Auto cycle ambient background receiver quotes behind the cards
  useEffect(() => {
    if (!showBackgroundQuotes || allQuotes.length <= 1) {
      setQuoteVisible(true);
      return;
    }

    let swapTimer: number | null = null;
    const fadeDuration = effectiveReducedMotion ? 900 : 1250;
    const cycleInterval = window.setInterval(() => {
      setQuoteVisible(false);
      swapTimer = window.setTimeout(() => {
        setQuoteIdx((prev) => (prev + 1) % allQuotes.length);
        setQuoteVisible(true);
      }, fadeDuration);
    }, 5800);

    return () => {
      window.clearInterval(cycleInterval);
      if (swapTimer !== null) {
        window.clearTimeout(swapTimer);
      }
    };
  }, [showBackgroundQuotes, allQuotes.length, effectiveReducedMotion]);

  // Synchronized Three.js Velvet Hearth snowfall across background (far + mid) and foreground (near)
  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas || !snowfallEnabled || effectiveReducedMotion) {
      return;
    }

    let bgRenderer: THREE.WebGLRenderer;
    let fgRenderer: THREE.WebGLRenderer;

    try {
      bgRenderer = new THREE.WebGLRenderer({
        canvas: bgCanvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    try {
      fgRenderer = new THREE.WebGLRenderer({
        canvas: fgCanvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      bgRenderer.dispose();
      return;
    }

    const getDpr = () => Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);

    bgRenderer.setClearColor(0x000000, 0);
    bgRenderer.setPixelRatio(getDpr());
    bgRenderer.setSize(width, height, false);

    fgRenderer.setClearColor(0x000000, 0);
    fgRenderer.setPixelRatio(getDpr());
    fgRenderer.setSize(width, height, false);

    const bgScene = new THREE.Scene();
    const fgScene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 260);
    camera.position.set(0, 0, 42);
    camera.lookAt(0, 0, -18);

    const flakeTexture = createSoftFlakeTexture();
    const tintColor = resolveThemeSnowColor(themeId, theme.snowColor);

    const midDensity = Math.max(
      60,
      Math.round((SNOW_CONFIG.farDensity + SNOW_CONFIG.nearDensity) * 0.55)
    );
    const midSize = (SNOW_CONFIG.farSize + SNOW_CONFIG.nearSize) * 0.4;

    // Effective foreground opacity kept soft and restrained (~0.19) for card legibility
    const specs: LayerSpec[] = [
      {
        layer: 'bg',
        count: SNOW_CONFIG.farDensity,
        zMin: -95,
        zMax: -42,
        size: SNOW_CONFIG.farSize,
        speed: 0.42,
        sway: 0.35,
        materialOpacity: 0.2,
      },
      {
        layer: 'bg',
        count: midDensity,
        zMin: -42,
        zMax: -10,
        size: midSize,
        speed: 0.85,
        sway: 0.65,
        materialOpacity: 0.32,
      },
      {
        layer: 'fg',
        count: SNOW_CONFIG.nearDensity,
        zMin: -10,
        zMax: 22,
        size: SNOW_CONFIG.nearSize,
        speed: 1.32,
        sway: 0.95,
        materialOpacity: 0.19,
      },
    ];

    const layers: LayerRuntime[] = specs.map((spec) => {
      const positions = new Float32Array(spec.count * 3);
      const speeds = new Float32Array(spec.count);
      const phases = new Float32Array(spec.count);

      for (let i = 0; i < spec.count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 130;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 95;
        positions[i * 3 + 2] =
          spec.zMin + Math.random() * (spec.zMax - spec.zMin);
        speeds[i] = 0.72 + Math.random() * 0.56;
        phases[i] = Math.random() * Math.PI * 2;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.BufferAttribute(positions, 3)
      );

      const material = new THREE.PointsMaterial({
        color: tintColor,
        size: spec.size,
        map: flakeTexture,
        transparent: true,
        opacity: spec.materialOpacity,
        depthWrite: false,
        sizeAttenuation: true,
        blending: THREE.NormalBlending,
      });

      const points = new THREE.Points(geometry, material);
      points.frustumCulled = false;

      if (spec.layer === 'bg') {
        bgScene.add(points);
      } else {
        fgScene.add(points);
      }

      return {
        spec,
        geometry,
        material,
        points,
        speeds,
        phases,
      };
    });

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const windState = {
      gust: 0,
      target: 0,
      nextAt: 1.5,
      swipeX: 0,
      swipeY: 0,
    };

    const addSwipeImpulse: ImpulseHandler = (vx: number, vy = 0) => {
      windState.swipeX = Math.max(-4, Math.min(4, windState.swipeX + vx));
      windState.swipeY = Math.max(-2.5, Math.min(2.5, windState.swipeY + vy));
    };
    activeImpulseListeners.add(addSwipeImpulse);

    const handleMouseMove = (e: MouseEvent) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      pointer.tx = Math.max(-1, Math.min(1, (e.clientX / w) * 2 - 1));
      pointer.ty = Math.max(-1, Math.min(1, (e.clientY / h) * 2 - 1));
    };

    const handleResize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const dpr = getDpr();

      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      bgRenderer.setPixelRatio(dpr);
      bgRenderer.setSize(w, h, false);

      fgRenderer.setPixelRatio(dpr);
      fgRenderer.setSize(w, h, false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // Damped pointer parallax shared across both scenes
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;
      camera.position.x = pointer.x * 5.2 * SNOW_CONFIG.parallax;
      camera.position.y = -pointer.y * 3.4 * SNOW_CONFIG.parallax;
      camera.lookAt(0, 0, -18);

      // Organic wind gusts
      if (SNOW_CONFIG.organicWind) {
        if (t >= windState.nextAt) {
          windState.target = (Math.random() - 0.5) * 3.0;
          windState.nextAt = t + 2.2 + Math.random() * 4.2;
        }
        const target = windState.target + Math.sin(t * 0.37) * 0.45;
        windState.gust += (target - windState.gust) * Math.min(1, dt * 0.85);
      }

      // Exponential swipe impulse decay
      const decay = Math.exp(-3.1 * dt);
      windState.swipeX *= decay;
      windState.swipeY *= decay;

      // Integrate all three particle depth layers
      for (let l = 0; l < layers.length; l++) {
        const layer = layers[l];
        const s = layer.spec;
        const posAttr = layer.geometry.attributes
          .position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const layerFactor = 0.45 + s.speed * 0.85;
        const pushX = windState.swipeX * 34 * layerFactor;
        const pushY = windState.swipeY * 18 * layerFactor;
        const baseWindX = (SNOW_CONFIG.wind + windState.gust) * 4.5 * s.speed;

        for (let i = 0; i < s.count; i++) {
          const idx = i * 3;
          let x = arr[idx];
          let y = arr[idx + 1];

          y += (-6.2 * SNOW_CONFIG.speed * s.speed * layer.speeds[i] + pushY) * dt;
          x +=
            (baseWindX +
              pushX +
              Math.sin(t * 0.85 + layer.phases[i]) * s.sway * 1.4) *
            dt;

          if (y < -47.5) {
            y = 47.5;
            x = (Math.random() - 0.5) * 130;
          } else if (y > 47.5) {
            y = -47.5;
            x = (Math.random() - 0.5) * 130;
          }

          if (x < -65) {
            x += 130;
          } else if (x > 65) {
            x -= 130;
          }

          arr[idx] = x;
          arr[idx + 1] = y;
        }

        posAttr.needsUpdate = true;
      }

      bgRenderer.render(bgScene, camera);
      fgRenderer.render(fgScene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      activeImpulseListeners.delete(addSwipeImpulse);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);

      layers.forEach((layer) => {
        layer.geometry.dispose();
        layer.material.dispose();
      });
      flakeTexture.dispose();
      bgRenderer.dispose();
      fgRenderer.dispose();
    };
  }, [snowfallEnabled, effectiveReducedMotion, themeId, theme.snowColor]);

  const currentFadingQuote =
    allQuotes.length > 0 ? allQuotes[quoteIdx % allQuotes.length] : '';
  const slotClass = QUOTE_STAGE_SLOTS[quoteIdx % QUOTE_STAGE_SLOTS.length];
  const stageBackdrop =
    themeId === 'eve_midnight' ? VELVET_HEARTH_GRADIENT : theme.stageGradient;
  const peakQuoteOpacity = 0.22;
  const shouldRenderQuotes =
    showBackgroundQuotes &&
    Boolean(currentFadingQuote) &&
    stage === 'notes';

  return (
    <>
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .ambient-quote-drift {
            transition: opacity 900ms ease !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* Layer z 0: Velvet Hearth Atmospheric Stage Backdrop */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden z-0 transition-colors duration-700"
        style={{ background: stageBackdrop }}
        aria-hidden="true"
      >
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[580px] h-[580px] rounded-full transition-opacity duration-700"
          style={{
            background:
              stage === 'opening'
                ? `radial-gradient(circle, ${theme.accentGold}24 0%, ${theme.headingColor}48 45%, transparent 72%)`
                : `radial-gradient(circle, ${theme.accentSoft}1C 0%, ${theme.headingColor}38 50%, transparent 75%)`,
          }}
        />

        <div
          className="absolute inset-0 transition-all duration-500 ease-out pointer-events-none"
          style={{
            opacity: breezeWisp ? 0.12 : 0,
            transform:
              breezeWisp === 'left'
                ? 'translateX(-36px)'
                : breezeWisp === 'right'
                ? 'translateX(36px)'
                : 'translateX(0px)',
            background:
              breezeWisp === 'left'
                ? `linear-gradient(90deg, transparent 15%, ${theme.accentSoft}32 50%, transparent 85%)`
                : `linear-gradient(270deg, transparent 15%, ${theme.accentSoft}32 50%, transparent 85%)`,
          }}
        />
      </div>

      {/* Layer z 1: Far and Mid Snowfall Behind Quotes and Cards */}
      {snowfallEnabled && !effectiveReducedMotion && (
        <canvas
          ref={bgCanvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 w-full h-full z-[1]"
        />
      )}

      {/* Layer z 2: Ambient Editorial Receiver Quotes in Desktop Margin Lanes */}
      {shouldRenderQuotes && (
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none fixed inset-0 overflow-hidden z-[2] select-none"
        >
          <div
            className={`ambient-quote-drift absolute ${slotClass}`}
            style={{
              opacity: quoteVisible ? peakQuoteOpacity : 0,
              transform: effectiveReducedMotion
                ? 'none'
                : quoteVisible
                ? 'translate3d(0, 0px, 0) scale(1)'
                : 'translate3d(0, -10px, 0) scale(0.955)',
              transition: effectiveReducedMotion
                ? 'opacity 900ms ease'
                : 'opacity 1200ms cubic-bezier(0.22, 1, 0.36, 1), transform 1400ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <p
              className="font-editorial italic text-lg sm:text-xl lg:text-[23px] tracking-[0.03em] leading-[1.65]"
              style={{ color: theme.accentSoft }}
            >
              {currentFadingQuote}
            </p>
          </div>
        </div>
      )}

      {/* Layer z 30: Foreground Near Bokeh Snowfall Drifting in Front of Cards */}
      {snowfallEnabled && !effectiveReducedMotion && (
        <canvas
          ref={fgCanvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 w-full h-full z-30"
        />
      )}
    </>
  );
};

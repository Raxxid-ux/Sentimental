import React from 'react';

interface CardCornerRibbonProps {
  reducedMotion?: boolean;
  variant?: 'start' | 'end';
}

export const CardCornerRibbon: React.FC<CardCornerRibbonProps> = ({
  reducedMotion = false,
  variant = 'start',
}) => {
  // Unified SVG coordinate system:
  // Punch-hole center is at (76, 24) inside the bottom-right corner of the card.
  // Ribbon threads directly through the hole at (76, 24), knots over the bottom golden rim at (76, 33),
  // and its two flowing satin tails pivot from exact transform-origin (76px, 33px).
  return (
    <div
      className="pointer-events-none absolute -bottom-[88px] right-1 z-30 w-[108px] h-[148px] select-none preserve-3d"
      aria-hidden="true"
      style={{
        transform: 'translateZ(24px)',
      }}
    >
      <style>{`
        @keyframes ribbonBreezePrimary {
          0%, 100% {
            transform: rotate(-2.5deg) skewX(-1.5deg);
          }
          40% {
            transform: rotate(5deg) skewX(3deg) scaleY(0.99);
          }
          75% {
            transform: rotate(1.2deg) skewX(-0.8deg) scaleY(1.01);
          }
        }
        @keyframes ribbonBreezeSecondary {
          0%, 100% {
            transform: rotate(3.2deg) skewX(1.5deg);
          }
          45% {
            transform: rotate(-4.5deg) skewX(-3deg) scaleY(0.985);
          }
          80% {
            transform: rotate(1.5deg) skewX(1deg);
          }
        }
        @keyframes ribbonSilkGlow {
          0%, 100% {
            opacity: 0.4;
          }
          50% {
            opacity: 0.85;
          }
        }
      `}</style>

      <svg
        viewBox="0 0 110 155"
        className="w-full h-full overflow-visible"
      >
        <defs>
          {/* 3D Metallic Golden Ring Gradients */}
          <linearGradient
            id={`goldOuterRim_${variant}`}
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop offset="0%" stopColor="#FAF0D7" />
            <stop offset="28%" stopColor="#DEC084" />
            <stop offset="55%" stopColor="#C49A59" />
            <stop offset="82%" stopColor="#7C5925" />
            <stop offset="100%" stopColor="#E9CE96" />
          </linearGradient>

          <linearGradient
            id={`goldInnerBevel_${variant}`}
            x1="1"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor="#6B4B1E" />
            <stop offset="50%" stopColor="#C49A59" />
            <stop offset="100%" stopColor="#FFF5DC" />
          </linearGradient>

          {/* Dark Wine Red Satin Gradients */}
          <linearGradient
            id={`wineTailBack_${variant}`}
            x1="0"
            y1="0"
            x2="0.25"
            y2="1"
          >
            <stop offset="0%" stopColor="#260610" />
            <stop offset="28%" stopColor="#561124" />
            <stop offset="58%" stopColor="#350916" />
            <stop offset="85%" stopColor="#63152B" />
            <stop offset="100%" stopColor="#22050D" />
          </linearGradient>

          <linearGradient
            id={`wineTailFront_${variant}`}
            x1="0"
            y1="0"
            x2="0.35"
            y2="1"
          >
            <stop offset="0%" stopColor="#380917" />
            <stop offset="20%" stopColor="#7E1B37" />
            <stop offset="46%" stopColor="#4F0E22" />
            <stop offset="72%" stopColor="#8A203E" />
            <stop offset="90%" stopColor="#460C1E" />
            <stop offset="100%" stopColor="#280610" />
          </linearGradient>

          <linearGradient
            id={`wineKnotGrad_${variant}`}
            x1="0"
            y1="0"
            x2="1"
            y2="1"
          >
            <stop offset="0%" stopColor="#88203E" />
            <stop offset="50%" stopColor="#581125" />
            <stop offset="100%" stopColor="#2D0712" />
          </linearGradient>

          <linearGradient
            id={`silkSpecular_${variant}`}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop offset="0%" stopColor="#DDA6AE" stopOpacity="0" />
            <stop offset="30%" stopColor="#DDA6AE" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#F6F0E8" stopOpacity="0.16" />
            <stop offset="80%" stopColor="#DDA6AE" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#DDA6AE" stopOpacity="0" />
          </linearGradient>

          <filter
            id={`ribbonDropShadow_${variant}`}
            x="-30%"
            y="-20%"
            width="160%"
            height="160%"
          >
            <feDropShadow
              dx="0"
              dy="7"
              stdDeviation="5"
              floodColor="#0D0307"
              floodOpacity="0.68"
            />
          </filter>
        </defs>

        {/* LAYER 1: PUNCH-HOLE WITH GOLDEN RING AT (cx=76, cy=24) */}
        <g>
          {/* Subtle cast shadow of golden eyelet onto paper */}
          <circle
            cx="76"
            cy="25.5"
            r="13.2"
            fill="rgba(22, 7, 13, 0.42)"
          />
          {/* Outer metallic gold ring */}
          <circle
            cx="76"
            cy="24"
            r="12.5"
            fill={`url(#goldOuterRim_${variant})`}
            stroke="#5E4118"
            strokeWidth="0.6"
          />
          {/* Inner bevel ring */}
          <circle
            cx="76"
            cy="24"
            r="8.6"
            fill={`url(#goldInnerBevel_${variant})`}
          />
          {/* Deep dark punched hole cutout showing stage behind card */}
          <circle cx="76" cy="24" r="7.2" fill="#16080E" />
          {/* Inner top hole shadow */}
          <path
            d="M 69 24 A 7.2 7.2 0 0 1 83 24 A 7.2 5.6 0 0 0 69 24 Z"
            fill="#090205"
            opacity="0.85"
          />
        </g>

        {/* LAYER 2: SECONDARY (BACK) RIBBON TAIL ANCHORED AT (76, 33) */}
        <g
          style={{
            transformOrigin: '76px 33px',
            animation: reducedMotion
              ? 'none'
              : 'ribbonBreezeSecondary 5.2s ease-in-out infinite',
          }}
          filter={`url(#ribbonDropShadow_${variant})`}
        >
          <path
            d="M 71 29
               C 64 52, 50 76, 54 104
               C 57 120, 48 134, 42 146
               L 54 139
               L 62 149
               C 68 132, 75 114, 71 92
               C 67 68, 77 48, 80 30 Z"
            fill={`url(#wineTailBack_${variant})`}
            stroke="#7A1D37"
            strokeWidth="0.55"
            strokeOpacity="0.5"
          />
        </g>

        {/* LAYER 3: PRIMARY (FRONT) RIBBON TAIL ANCHORED AT (76, 33) */}
        <g
          style={{
            transformOrigin: '76px 33px',
            animation: reducedMotion
              ? 'none'
              : 'ribbonBreezePrimary 4.4s ease-in-out infinite',
          }}
          filter={`url(#ribbonDropShadow_${variant})`}
        >
          <path
            d="M 72 28
               C 83 50, 94 75, 85 105
               C 80 122, 87 135, 94 148
               L 81 140
               L 72 150
               C 66 134, 61 116, 68 94
               C 75 70, 67 48, 66 29 Z"
            fill={`url(#wineTailFront_${variant})`}
            stroke="#9E2A4B"
            strokeWidth="0.65"
            strokeOpacity="0.65"
          />

          {/* Specular Silk Sheen Band */}
          <path
            d="M 70 32
               C 78 53, 86 76, 78 103
               C 74 119, 79 132, 84 142"
            fill="none"
            stroke={`url(#silkSpecular_${variant})`}
            strokeWidth="3"
            strokeLinecap="round"
            style={{
              animation: reducedMotion
                ? 'none'
                : 'ribbonSilkGlow 4.4s ease-in-out infinite',
            }}
          />

          {/* Subtle Gold Selvedge Thread along Ribbon Edge */}
          <path
            d="M 73 30 C 82 50, 92 75, 84 105 C 79 122, 86 135, 92 146"
            fill="none"
            stroke="#C49A59"
            strokeWidth="0.45"
            strokeOpacity="0.45"
          />
        </g>

        {/* LAYER 4: RIBBON LOOP THREADING OUT OF THE PUNCH-HOLE (76, 24) AND KNOTTED OVER THE BOTTOM GOLD RIM (76, 33) */}
        <g filter={`url(#ribbonDropShadow_${variant})`}>
          {/* Ribbon strand emerging from inside the punch-hole (y=21) wrapping down over the gold ring (y=34) */}
          <path
            d="M 70.5 22
               C 71.5 19.5, 80.5 19.5, 81.5 22
               L 83 31
               C 83 35, 69 35, 69 31 Z"
            fill={`url(#wineKnotGrad_${variant})`}
            stroke="#9E2A4B"
            strokeWidth="0.6"
          />

          {/* Gathered 3D Satin Knot Collar right at (76, 32) */}
          <path
            d="M 66.5 29.5
               C 70 26, 82 26, 85.5 29.5
               C 87 33.5, 82.5 37.5, 76 37.5
               C 69.5 37.5, 65 33.5, 66.5 29.5 Z"
            fill={`url(#wineKnotGrad_${variant})`}
            stroke="#A52C4E"
            strokeWidth="0.7"
          />

          {/* Natural fabric fold creases on the knot */}
          <path
            d="M 69.5 31.5 Q 76 35.5 82.5 31.5"
            fill="none"
            stroke="#22040C"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M 70.5 29.8 Q 76 33.2 81.5 29.8"
            fill="none"
            stroke="#DDA6AE"
            strokeWidth="0.65"
            strokeOpacity="0.5"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
};

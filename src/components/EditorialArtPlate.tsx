import React, { useState } from 'react';
import { ArtPlateId } from '../data/sentimentsData';

interface EditorialArtPlateProps {
  plate?: ArtPlateId;
  customImageUrl?: string;
  alt: string;
  tiltX?: number;
  tiltY?: number;
  className?: string;
}

export const EditorialArtPlate: React.FC<EditorialArtPlateProps> = ({
  plate = 'perspective_window',
  customImageUrl,
  alt,
  tiltX = 0,
  tiltY = 0,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  const shiftX = tiltY * 0.65;
  const shiftY = -tiltX * 0.65;

  if (customImageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#28141D] ${className}`}>
        <img
          src={customImageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out"
          style={{
            transform: `scale(1.04) translate3d(${shiftX}px, ${shiftY}px, 0)`,
          }}
        />
        {/* Warm editorial film grain and subtle vignette scrim */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, transparent 55%, rgba(40, 20, 29, 0.42) 100%)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden select-none bg-[#231119] ${className}`}
      role="img"
      aria-label={alt}
    >
      {plate === 'perspective_window' && (
        <svg
          viewBox="0 0 400 280"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="winSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#28141D" />
              <stop offset="45%" stopColor="#4A1728" />
              <stop offset="82%" stopColor="#8E4A49" />
              <stop offset="100%" stopColor="#D69F6A" />
            </linearGradient>
            <linearGradient id="sunBeam" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F6F0E8" stopOpacity="0.42" />
              <stop offset="50%" stopColor="#C49A59" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#4A1728" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="amberOrb" cx="72%" cy="38%" r="48%">
              <stop offset="0%" stopColor="#F6F0E8" stopOpacity="0.9" />
              <stop offset="30%" stopColor="#E6B87D" stopOpacity="0.65" />
              <stop offset="70%" stopColor="#C49A59" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#28141D" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Deep room background */}
          <rect width="400" height="280" fill="#1C0D14" />

          {/* Tall arched window opening with golden twilight sky */}
          <g
            style={{
              transform: `translate3d(${shiftX * 0.8}px, ${shiftY * 0.8}px, 0)`,
              transition: 'transform 200ms ease-out',
            }}
          >
            <path
              d="M115 250 L115 88 A85 85 0 0 1 285 88 L285 250 Z"
              fill="url(#winSky)"
            />
            <circle cx="235" cy="112" r="78" fill="url(#amberOrb)" />

            {/* Distant architectural silhouettes */}
            <path
              d="M115 210 L145 190 L165 202 L195 172 L225 188 L255 165 L285 182 L285 250 L115 250 Z"
              fill="#2D131E"
              opacity="0.78"
            />
            {/* Delicate tree branch silhouette catching golden hour */}
            <path
              d="M285 95 Q230 115 190 142 M238 112 Q215 135 202 155 M255 104 Q245 88 228 82"
              stroke="#3B1623"
              strokeWidth="2.2"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="201" cy="155" r="3.5" fill="#C49A59" opacity="0.85" />
            <circle cx="190" cy="142" r="2.8" fill="#DDA6AE" opacity="0.8" />
            <circle cx="228" cy="82" r="3" fill="#F6F0E8" opacity="0.7" />
          </g>

          {/* Architectural window mullions */}
          <path
            d="M115 250 L115 88 A85 85 0 0 1 285 88 L285 250 Z"
            fill="none"
            stroke="#C49A59"
            strokeWidth="1.5"
            strokeOpacity="0.45"
          />
          <line x1="200" y1="3" x2="200" y2="250" stroke="#1C0D14" strokeWidth="5" />
          <line x1="115" y1="145" x2="285" y2="145" stroke="#1C0D14" strokeWidth="5" />
          <line x1="200" y1="3" x2="200" y2="250" stroke="#C49A59" strokeWidth="0.75" strokeOpacity="0.4" />
          <line x1="115" y1="145" x2="285" y2="145" stroke="#C49A59" strokeWidth="0.75" strokeOpacity="0.4" />

          {/* Diagonal golden sunbeam cast across the foreground table */}
          <polygon
            points="125,85 280,145 385,280 65,280"
            fill="url(#sunBeam)"
            style={{
              transform: `translate3d(${-shiftX * 0.5}px, ${-shiftY * 0.5}px, 0)`,
            }}
          />

          {/* Foreground silhouette vase & stem on window ledge */}
          <g
            style={{
              transform: `translate3d(${-shiftX * 1.1}px, ${-shiftY * 0.9}px, 0)`,
              transition: 'transform 180ms ease-out',
            }}
          >
            <rect x="70" y="244" width="260" height="36" fill="#16090F" />
            <line x1="85" y1="244" x2="315" y2="244" stroke="#C49A59" strokeWidth="0.9" strokeOpacity="0.5" />
            <path
              d="M158 244 C153 226 155 210 163 198 L173 198 C181 210 183 226 178 244 Z"
              fill="#2B141D"
              stroke="#DDA6AE"
              strokeWidth="0.8"
              strokeOpacity="0.45"
            />
            <path
              d="M168 198 Q174 168 194 148"
              stroke="#C49A59"
              strokeWidth="1.3"
              fill="none"
            />
            <ellipse cx="195" cy="147" rx="5.5" ry="3" transform="rotate(-28 195 147)" fill="#DDA6AE" opacity="0.9" />
            <ellipse cx="182" cy="166" rx="4.5" ry="2.4" transform="rotate(22 182 166)" fill="#EBCBC7" opacity="0.75" />
          </g>
        </svg>
      )}

      {plate === 'autumn_bookshop' && (
        <svg viewBox="0 0 400 280" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="lampGlow" cx="65%" cy="32%" r="55%">
              <stop offset="0%" stopColor="#F6F0E8" stopOpacity="0.92" />
              <stop offset="35%" stopColor="#D89E5B" stopOpacity="0.55" />
              <stop offset="75%" stopColor="#4A1728" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#1D0E15" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="280" fill="#1D0E15" />
          <circle cx="260" cy="90" r="145" fill="url(#lampGlow)" />
          {/* Wooden bookshelf rows */}
          <g opacity="0.85" style={{ transform: `translate3d(${shiftX * 0.6}px, ${shiftY * 0.6}px, 0)` }}>
            <rect x="40" y="185" width="320" height="6" fill="#5B3228" />
            <rect x="40" y="105" width="320" height="5" fill="#4A2620" />
            {/* Vertical stacked archival books */}
            <rect x="62" y="125" width="18" height="60" rx="2" fill="#4A1728" stroke="#C49A59" strokeWidth="0.7" />
            <rect x="82" y="118" width="22" height="67" rx="2" fill="#6D2E3B" />
            <rect x="106" y="130" width="15" height="55" rx="2" fill="#C49A59" opacity="0.85" />
            <rect x="123" y="122" width="24" height="63" rx="2" fill="#361822" stroke="#DDA6AE" strokeWidth="0.6" />
            <rect x="155" y="128" width="19" height="57" rx="2" transform="rotate(11 165 185)" fill="#8A4B50" />
            {/* Open journal in foreground */}
            <path d="M135 235 Q168 225 200 237 Q232 225 265 235 L275 256 Q235 246 200 258 Q165 246 125 256 Z" fill="#F6F0E8" />
            <path d="M200 237 L200 258" stroke="#C49A59" strokeWidth="1.2" />
          </g>
          {/* Warm brass library pendant lamp */}
          <path d="M260 0 L260 58" stroke="#C49A59" strokeWidth="1.8" />
          <path d="M232 78 C236 56 284 56 288 78 Z" fill="#C49A59" />
          <ellipse cx="260" cy="79" rx="28" ry="6" fill="#F6F0E8" opacity="0.9" />
        </svg>
      )}

      {plate === 'midnight_rain_lamp' && (
        <svg viewBox="0 0 400 280" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="streetLamp" cx="50%" cy="34%" r="48%">
              <stop offset="0%" stopColor="#F6F0E8" stopOpacity="0.95" />
              <stop offset="30%" stopColor="#C49A59" stopOpacity="0.55" />
              <stop offset="70%" stopColor="#4A1728" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#190C12" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="280" fill="#190C12" />
          <circle cx="200" cy="95" r="130" fill="url(#streetLamp)" />
          {/* Bokeh rain reflections */}
          <g style={{ transform: `translate3d(${shiftX}px, ${shiftY}px, 0)` }}>
            <circle cx="130" cy="195" r="18" fill="#C49A59" opacity="0.22" />
            <circle cx="265" cy="180" r="24" fill="#DDA6AE" opacity="0.18" />
            <circle cx="175" cy="220" r="14" fill="#F6F0E8" opacity="0.25" />
            <circle cx="230" cy="212" r="20" fill="#C49A59" opacity="0.28" />
            {/* Cobblestone shimmer lines */}
            <ellipse cx="200" cy="235" rx="95" ry="8" fill="#C49A59" opacity="0.22" />
            <ellipse cx="200" cy="252" rx="65" ry="5" fill="#F6F0E8" opacity="0.3" />
          </g>
          {/* Vintage lantern silhouette */}
          <line x1="200" y1="118" x2="200" y2="280" stroke="#2B141D" strokeWidth="6" />
          <polygon points="184,72 216,72 222,108 178,108" fill="#F6F0E8" stroke="#C49A59" strokeWidth="2" />
          <polygon points="175,72 200,54 225,72" fill="#2B141D" stroke="#C49A59" strokeWidth="1.2" />
          {/* Diagonal silver rain streaks */}
          <g stroke="#EBCBC7" strokeWidth="0.8" opacity="0.38">
            <line x1="95" y1="40" x2="80" y2="95" />
            <line x1="155" y1="25" x2="140" y2="80" />
            <line x1="285" y1="50" x2="270" y2="105" />
            <line x1="320" y1="110" x2="305" y2="165" />
            <line x1="120" y1="140" x2="105" y2="195" />
          </g>
        </svg>
      )}

      {plate === 'botanical_shadow' && (
        <svg viewBox="0 0 400 280" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="280" fill="#351521" />
          {/* Warm sunlight patch on linen */}
          <polygon points="60,0 360,0 290,280 10,280" fill="#4A1728" opacity="0.65" />
          <circle cx="210" cy="135" r="95" fill="#DDA6AE" opacity="0.16" />
          <g
            style={{ transform: `translate3d(${shiftX * 0.7}px, ${shiftY * 0.7}px, 0)` }}
            stroke="#F6F0E8"
            fill="none"
          >
            <path d="M145 245 Q185 160 235 55" stroke="#C49A59" strokeWidth="1.8" />
            <ellipse cx="172" cy="175" rx="22" ry="9" transform="rotate(-35 172 175)" fill="#DDA6AE" fillOpacity="0.65" stroke="none" />
            <ellipse cx="212" cy="150" rx="24" ry="9" transform="rotate(25 212 150)" fill="#EBCBC7" fillOpacity="0.7" stroke="none" />
            <ellipse cx="190" cy="115" rx="20" ry="8" transform="rotate(-30 190 115)" fill="#C49A59" fillOpacity="0.7" stroke="none" />
            <ellipse cx="228" cy="95" rx="18" ry="7.5" transform="rotate(28 228 95)" fill="#F6F0E8" fillOpacity="0.75" stroke="none" />
          </g>
        </svg>
      )}

      {plate === 'ceramic_tea_steam' && (
        <svg viewBox="0 0 400 280" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="280" fill="#241119" />
          <circle cx="200" cy="165" r="110" fill="#4A1728" opacity="0.55" />
          <g style={{ transform: `translate3d(${shiftX * 0.6}px, ${shiftY * 0.6}px, 0)` }}>
            {/* Wooden saucer */}
            <ellipse cx="200" cy="222" rx="68" ry="12" fill="#8C5E3C" opacity="0.85" />
            {/* Stoneware cup */}
            <path d="M156 162 L244 162 C242 204 226 220 200 220 C174 220 158 204 156 162 Z" fill="#F6F0E8" />
            <ellipse cx="200" cy="162" rx="44" ry="8" fill="#D5B895" />
            <ellipse cx="200" cy="163" rx="38" ry="5.5" fill="#6E352C" />
            {/* Delicate rising steam ribbons */}
            <path d="M188 145 Q176 118 194 96 Q210 74 196 48" stroke="#EBCBC7" strokeWidth="2" fill="none" opacity="0.55" strokeLinecap="round" />
            <path d="M212 140 Q224 115 208 90 Q194 68 210 42" stroke="#C49A59" strokeWidth="1.6" fill="none" opacity="0.45" strokeLinecap="round" />
          </g>
        </svg>
      )}

      {plate === 'coastal_twilight' && (
        <svg viewBox="0 0 400 280" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="duskGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#28141D" />
              <stop offset="48%" stopColor="#6D2E46" />
              <stop offset="68%" stopColor="#DDA6AE" />
              <stop offset="70%" stopColor="#3B1929" />
              <stop offset="100%" stopColor="#16090E" />
            </linearGradient>
          </defs>
          <rect width="400" height="280" fill="url(#duskGrad)" />
          <circle cx="200" cy="162" r="28" fill="#F6F0E8" opacity="0.88" />
          {/* Shimmering water reflections */}
          <g fill="#C49A59" opacity="0.65" style={{ transform: `translate3d(${shiftX}px, 0, 0)` }}>
            <rect x="165" y="198" width="70" height="2.5" rx="1" />
            <rect x="152" y="208" width="96" height="2" rx="1" />
            <rect x="172" y="218" width="56" height="2" rx="1" />
            <rect x="180" y="230" width="40" height="1.8" rx="1" />
          </g>
        </svg>
      )}

      {plate === 'vinyl_warmth' && (
        <svg viewBox="0 0 400 280" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
          <rect width="400" height="280" fill="#1E0E15" />
          <g style={{ transform: `translate3d(${shiftX * 0.7}px, ${shiftY * 0.7}px, 0)` }}>
            <circle cx="200" cy="145" r="92" fill="#12080C" stroke="#C49A59" strokeWidth="1" strokeOpacity="0.4" />
            <circle cx="200" cy="145" r="74" fill="none" stroke="#4A1728" strokeWidth="0.9" />
            <circle cx="200" cy="145" r="56" fill="none" stroke="#4A1728" strokeWidth="0.9" />
            <circle cx="200" cy="145" r="30" fill="#8E3B46" stroke="#C49A59" strokeWidth="1.5" />
            <circle cx="200" cy="145" r="6" fill="#F6F0E8" />
            {/* Tonearm in gold */}
            <line x1="305" y1="68" x2="238" y2="155" stroke="#C49A59" strokeWidth="3" strokeLinecap="round" />
            <circle cx="305" cy="68" r="10" fill="#C49A59" />
          </g>
        </svg>
      )}

      {/* Subtle warm editorial inner border */}
      <div className="pointer-events-none absolute inset-0 border border-[#C49A59]/25" />
    </div>
  );
};

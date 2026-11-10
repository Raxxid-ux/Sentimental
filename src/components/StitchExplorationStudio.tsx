import React, { useState } from 'react';
import {
  Smartphone,
  CheckCircle2,
  Eye,
  Sliders,
  ShieldCheck,
  Play,
} from 'lucide-react';
import { DESIGN_TOKENS_LIST, GiftPackage } from '../data/sentimentsData';
import { Screen01GiftOpening } from './Screen01GiftOpening';
import { NoteCardScreen } from './NoteCardScreen';

interface StitchExplorationStudioProps {
  gift: GiftPackage;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onLaunchLiveFlowAt: (
    stage: 'opening' | 'notes' | 'letter',
    noteIdx?: number
  ) => void;
}

export const StitchExplorationStudio: React.FC<
  StitchExplorationStudioProps
> = ({
  gift,
  reducedMotion,
  onToggleReducedMotion,
  onLaunchLiveFlowAt,
}) => {
  const [activeTab, setActiveTab] = useState<
    'screens' | 'tokens' | 'motion' | 'review'
  >('screens');
  const [screen2Idx, setScreen2Idx] = useState(0);
  const [screen3Idx, setScreen3Idx] = useState(5);

  const note1 = gift.notes[screen2Idx] || gift.notes[0];
  const note6 = gift.notes[screen3Idx] || gift.notes[5] || gift.notes[0];

  return (
    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="rounded-2xl bg-[#28141D]/90 border border-[#C49A59]/35 p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#F6F0E8]">
              Sentiments Visual Design Exploration
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#EBCBC7]/85 max-w-3xl leading-relaxed">
              Soft Romantic Editorial paper cards paired with Cinematic Midnight Romance lighting.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/25 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('screens')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'screens'
                  ? 'bg-[#C49A59] text-[#28141D] font-semibold'
                  : 'text-[#EBCBC7] hover:text-[#F6F0E8]'
              }`}
            >
              01. Three Mobile Screens
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tokens')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'tokens'
                  ? 'bg-[#C49A59] text-[#28141D] font-semibold'
                  : 'text-[#EBCBC7] hover:text-[#F6F0E8]'
              }`}
            >
              02. Colors and Fonts
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('motion')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'motion'
                  ? 'bg-[#C49A59] text-[#28141D] font-semibold'
                  : 'text-[#EBCBC7] hover:text-[#F6F0E8]'
              }`}
            >
              03. Motion and Reading
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('review')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeTab === 'review'
                  ? 'bg-[#C49A59] text-[#28141D] font-semibold'
                  : 'text-[#EBCBC7] hover:text-[#F6F0E8]'
              }`}
            >
              04. Overview
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'screens' && (
        <div className="mt-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-editorial text-2xl text-[#F6F0E8]">
                Three Core Recipient Screens (390 by 844px)
              </h2>
              <p className="text-xs sm:text-sm text-[#DDA6AE]/80 mt-0.5">
                Swipe or drag inside any frame to test the card stack and ribbon physics.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onToggleReducedMotion}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#28141D] border border-[#C49A59]/35 text-xs text-[#F6F0E8] hover:bg-[#4A1728]/50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Motion: {reducedMotion ? 'Soft' : 'Full 3D'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start justify-items-center">
            <div className="flex flex-col items-center w-full max-w-[390px]">
              <div className="w-full flex items-center justify-between mb-3 px-1">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#C49A59]">
                    SCREEN 01
                  </span>
                  <h3 className="font-editorial text-xl font-semibold text-[#F6F0E8]">
                    Gift Opening ("For Lin")
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onLaunchLiveFlowAt('opening')}
                  className="min-h-[40px] px-3 rounded-lg bg-[#4A1728] border border-[#C49A59]/40 text-xs text-[#F6F0E8] flex items-center gap-1.5 hover:bg-[#5E1E33] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="w-3 h-3 text-[#C49A59]" />
                  <span>Full View</span>
                </button>
              </div>

              <div className="w-full sm:w-[390px] h-[844px] rounded-[38px] border-[6px] border-[#381B27] bg-[#28141D] shadow-2xl overflow-hidden relative midnight-stage flex flex-col">
                <Screen01GiftOpening
                  gift={gift}
                  onOpenGift={() => onLaunchLiveFlowAt('notes', 0)}
                  reducedMotion={reducedMotion}
                  isCompactFrame={true}
                />
              </div>
            </div>

            <div className="flex flex-col items-center w-full max-w-[390px]">
              <div className="w-full flex items-center justify-between mb-3 px-1">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#C49A59]">
                    SCREEN 02
                  </span>
                  <h3 className="font-editorial text-xl font-semibold text-[#F6F0E8]">
                    Image Note (1 of 13)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onLaunchLiveFlowAt('notes', 0)}
                  className="min-h-[40px] px-3 rounded-lg bg-[#4A1728] border border-[#C49A59]/40 text-xs text-[#F6F0E8] flex items-center gap-1.5 hover:bg-[#5E1E33] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="w-3 h-3 text-[#C49A59]" />
                  <span>Full View</span>
                </button>
              </div>

              <div className="w-full sm:w-[390px] h-[844px] rounded-[38px] border-[6px] border-[#381B27] bg-[#28141D] shadow-2xl overflow-hidden relative midnight-stage flex flex-col">
                <NoteCardScreen
                  note={note1}
                  upcomingNotes={gift.notes.slice(
                    screen2Idx + 1,
                    screen2Idx + 3
                  )}
                  totalNotes={gift.notes.length}
                  receiverQuotes={gift.receiverQuotes}
                  showBackgroundQuotes={gift.showBackgroundQuotes}
                  onBackToOpening={() => setScreen2Idx(0)}
                  onPrev={() =>
                    setScreen2Idx((prev) => Math.max(0, prev - 1))
                  }
                  onNext={() =>
                    setScreen2Idx((prev) =>
                      prev + 1 < gift.notes.length ? prev + 1 : 0
                    )
                  }
                  reducedMotion={reducedMotion}
                  isCompactFrame={true}
                />
              </div>
            </div>

            <div className="flex flex-col items-center w-full max-w-[390px]">
              <div className="w-full flex items-center justify-between mb-3 px-1">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#C49A59]">
                    SCREEN 03
                  </span>
                  <h3 className="font-editorial text-xl font-semibold text-[#F6F0E8]">
                    Text Note (6 of 13)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onLaunchLiveFlowAt('notes', 5)}
                  className="min-h-[40px] px-3 rounded-lg bg-[#4A1728] border border-[#C49A59]/40 text-xs text-[#F6F0E8] flex items-center gap-1.5 hover:bg-[#5E1E33] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="w-3 h-3 text-[#C49A59]" />
                  <span>Full View</span>
                </button>
              </div>

              <div className="w-full sm:w-[390px] h-[844px] rounded-[38px] border-[6px] border-[#381B27] bg-[#28141D] shadow-2xl overflow-hidden relative midnight-stage flex flex-col">
                <NoteCardScreen
                  note={note6}
                  upcomingNotes={gift.notes.slice(
                    screen3Idx + 1,
                    screen3Idx + 3
                  )}
                  totalNotes={gift.notes.length}
                  receiverQuotes={gift.receiverQuotes}
                  showBackgroundQuotes={gift.showBackgroundQuotes}
                  onBackToOpening={() => setScreen3Idx(5)}
                  onPrev={() =>
                    setScreen3Idx((prev) => Math.max(0, prev - 1))
                  }
                  onNext={() =>
                    setScreen3Idx((prev) =>
                      prev + 1 < gift.notes.length ? prev + 1 : 5
                    )
                  }
                  reducedMotion={reducedMotion}
                  isCompactFrame={true}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'tokens' && (
        <div className="mt-8 space-y-8">
          <div className="rounded-2xl bg-[#28141D]/90 border border-[#C49A59]/30 p-6 sm:p-8">
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#F6F0E8]">
              Color Palette
            </h2>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {DESIGN_TOKENS_LIST.map((token) => (
                <div
                  key={token.name}
                  className="rounded-xl bg-[#1A0C12] border border-[#C49A59]/25 overflow-hidden flex flex-col"
                >
                  <div
                    className="h-24 w-full border-b border-[#C49A59]/20 flex items-end justify-between p-3"
                    style={{ backgroundColor: token.hex }}
                  >
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-black/45 text-white">
                      {token.hex}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-editorial text-xl font-semibold text-[#F6F0E8]">
                        {token.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#EBCBC7]/80 leading-relaxed">
                        {token.role}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'motion' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#28141D]/90 border border-[#C49A59]/30 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-[#C49A59]">
              <Sliders className="w-5 h-5" />
              <h2 className="font-editorial text-2xl text-[#F6F0E8]">
                Interaction Details
              </h2>
            </div>
            <div className="mt-5 space-y-3 text-xs text-[#EBCBC7]/85">
              <p>1. Cards move smoothly with your finger and fade softly as they glide away.</p>
              <p>2. Upcoming cards sit stacked directly behind the active card.</p>
              <p>3. Swiping a card sends a gentle breeze through the falling snow.</p>
              <p>4. Navigation buttons stay hidden and only fade in after 8 seconds of stillness.</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#28141D]/90 border border-[#C49A59]/30 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-[#C49A59]">
              <ShieldCheck className="w-5 h-5" />
              <h2 className="font-editorial text-2xl text-[#F6F0E8]">
                Reading Comfort
              </h2>
            </div>
            <ul className="mt-5 space-y-3 text-xs text-[#EBCBC7]/90">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#C49A59] shrink-0 mt-0.5" />
                <span>Large comfortable buttons and clear text contrast on warm ivory paper.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#C49A59] shrink-0 mt-0.5" />
                <span>Keyboard arrow support and optional soft motion mode.</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'review' && (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 paper-surface rounded-2xl p-6 sm:p-8 border border-[#C49A59]/45 space-y-4">
            <h2 className="font-editorial text-3xl font-semibold text-[#4A1728]">
              Design Overview
            </h2>
            <p className="text-sm sm:text-base text-[#2B2022] leading-relaxed">
              Sentiments turns digital messages into a warm, unhurried keepsake. The recipient opens their envelope, moves through personal memory cards, and arrives at a final personal letter.
            </p>
          </div>

          <div className="rounded-2xl bg-[#28141D]/90 border border-[#C49A59]/35 p-6">
            <h3 className="font-editorial text-2xl text-[#F6F0E8]">
              Open Any Screen
            </h3>
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => onLaunchLiveFlowAt('opening')}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#4A1728] hover:bg-[#5E1E33] text-left text-xs font-medium text-[#F6F0E8] border border-[#C49A59]/35 flex items-center justify-between cursor-pointer"
              >
                <span>Screen 01 · Gift Opening</span>
                <Eye className="w-4 h-4 text-[#C49A59]" />
              </button>
              <button
                type="button"
                onClick={() => onLaunchLiveFlowAt('notes', 0)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#4A1728] hover:bg-[#5E1E33] text-left text-xs font-medium text-[#F6F0E8] border border-[#C49A59]/35 flex items-center justify-between cursor-pointer"
              >
                <span>Screen 02 · Image Note (1 of 13)</span>
                <Smartphone className="w-4 h-4 text-[#C49A59]" />
              </button>
              <button
                type="button"
                onClick={() => onLaunchLiveFlowAt('notes', 5)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#4A1728] hover:bg-[#5E1E33] text-left text-xs font-medium text-[#F6F0E8] border border-[#C49A59]/35 flex items-center justify-between cursor-pointer"
              >
                <span>Screen 03 · Text Note (6 of 13)</span>
                <Smartphone className="w-4 h-4 text-[#C49A59]" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

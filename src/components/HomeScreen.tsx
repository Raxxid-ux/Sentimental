import React, { useState, useRef } from 'react';
import { Settings, X, Lock, ArrowRight } from 'lucide-react';
import { GiftPackage } from '../data/sentimentsData';
import {
  logAppEvent,
  verifySecret,
  verifyAdminSecret,
} from '../utils/storageAndLogs';
import { soundEngine } from '../utils/soundEngine';

interface HomeScreenProps {
  savedGifts: GiftPackage[];
  onEnterSenderStudio: () => void;
  onReceiverAuthenticated: (gift: GiftPackage) => void;
  onOpenSecretAdmin: () => void;
  snowfallEnabled: boolean;
  onToggleSnowfall: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  globalQuotesEnabled: boolean;
  onToggleGlobalQuotes: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  savedGifts,
  onEnterSenderStudio,
  onReceiverAuthenticated,
  onOpenSecretAdmin,
  snowfallEnabled,
  onToggleSnowfall,
  reducedMotion,
  onToggleReducedMotion,
  globalQuotesEnabled,
  onToggleGlobalQuotes,
}) => {
  const [pageNameInput, setPageNameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Covert double tap heart and encrypted password check
  const heartTapCountRef = useRef(0);
  const [showSecretGate, setShowSecretGate] = useState(false);
  const [secretInput, setSecretInput] = useState('');
  const [secretError, setSecretError] = useState(false);

  const handleHeartEmojiTap = () => {
    heartTapCountRef.current += 1;
    if (heartTapCountRef.current >= 2) {
      heartTapCountRef.current = 0;
      setShowSecretGate(true);
      setSecretInput('');
      setSecretError(false);
    }
  };

  const handleSecretGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAdminSecret(secretInput.trim())) {
      logAppEvent(
        'ADMIN_ACTION',
        'Admin',
        'admin',
        'Unlocked management panel with encrypted key'
      );
      setShowSecretGate(false);
      setShowSettingsModal(false);
      onOpenSecretAdmin();
    } else {
      logAppEvent(
        'AUTH_ACCESS',
        'Visitor',
        'admin',
        'Failed management panel password attempt'
      );
      setSecretError(true);
    }
  };

  const handleReceiverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = pageNameInput.trim().toLowerCase();
    const cleanPass = passwordInput.trim();

    if (!cleanName) {
      setAuthError('Please enter your name or page name.');
      return;
    }

    const matchedGift = savedGifts.find(
      (g) =>
        g.pageName.toLowerCase() === cleanName ||
        g.recipientName.toLowerCase() === cleanName ||
        (cleanName === 'linhuang' && g.pageName.toLowerCase() === 'lin')
    );

    if (!matchedGift) {
      logAppEvent(
        'AUTH_ACCESS',
        'Receiver',
        cleanName,
        `Page lookup failed for "${cleanName}"`
      );
      setAuthError('We could not find a gift under that name.');
      return;
    }

    if (
      !verifySecret(cleanPass, matchedGift.passcodeHash, matchedGift.passcode)
    ) {
      logAppEvent(
        'AUTH_ACCESS',
        'Receiver',
        matchedGift.pageName,
        `Incorrect password attempt for "${matchedGift.recipientName}"`
      );
      setAuthError('That password did not match. Please try again.');
      return;
    }

    soundEngine.playGiftOpen();
    logAppEvent(
      'AUTH_ACCESS',
      'Receiver',
      matchedGift.pageName,
      `Receiver "${matchedGift.recipientName}" unlocked their gift`
    );
    setAuthError('');
    onReceiverAuthenticated(matchedGift);
  };

  return (
    <section
      aria-label="Sentiments Home"
      className="relative z-10 flex flex-col justify-center items-center min-h-screen px-4 sm:px-6 py-7 sm:py-10 max-w-4xl mx-auto w-full"
    >
      {/* Top Identity Header */}
      <div className="text-center max-w-xl mx-auto">
        <div className="inline-flex items-center gap-3">
          <span className="h-[1px] w-8 bg-[#C49A59]/50" aria-hidden="true" />
          <span className="font-editorial text-sm tracking-[0.26em] uppercase text-[#DDA6AE]">
            Sentiments
          </span>
          <span className="h-[1px] w-8 bg-[#C49A59]/50" aria-hidden="true" />
        </div>

        <h1
          className="mt-3.5 sm:mt-4 font-editorial font-semibold text-[#F6F0E8] tracking-tight"
          style={{
            fontSize: 'clamp(2.25rem, 5vw, 3.5rem)',
            lineHeight: 1.08,
            textWrap: 'balance',
          }}
        >
          Where Unspoken Words Become a Lasting Gift
        </h1>

        <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[#EBCBC7]/85 leading-relaxed">
          Create a personal collection of memory cards and a letter for someone
          you care about, or open a gift waiting for you.
        </p>
      </div>

      {/* Main Two Portals: Receiver First on Mobile, Sender First on Desktop */}
      <div className="mt-6 sm:mt-9 w-full grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
        {/* SENDER PORTAL */}
        <div className="order-2 md:order-1 rounded-[4px] bg-[#28141D]/92 border border-[#C49A59]/35 p-5 sm:p-8 shadow-2xl flex flex-col justify-between relative overflow-hidden group hover:border-[#C49A59]/65 transition-all">
          <div>
            <span className="block font-sans text-[11px] font-medium tracking-[0.18em] uppercase text-[#C49A59]">
              For the Sender
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#F6F0E8]">
              Create a Gift
            </h2>
            <p className="mt-2.5 text-sm text-[#EBCBC7]/85 leading-relaxed">
              Prepare personal cards, select a theme and music, add memorable
              quotes, and write a final letter for someone special.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playCardTurn('next');
              logAppEvent(
                'GIFT_UPDATED',
                'Sender',
                'studio',
                'Opened gift creation page'
              );
              onEnterSenderStudio();
            }}
            className="mt-6 sm:mt-7 w-full min-h-[48px] sm:min-h-[50px] py-3 px-5 rounded-[4px] border border-[#C49A59]/55 bg-transparent text-[#F6F0E8] hover:bg-[#4A1728]/40 font-sans font-medium text-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Create or Customize a Gift</span>
            <ArrowRight className="w-4 h-4 text-[#C49A59]" />
          </button>
        </div>

        {/* RECEIVER PORTAL */}
        <div className="order-1 md:order-2 paper-surface rounded-[4px] p-5 sm:p-8 stationery-shadow border border-[#C49A59]/55 flex flex-col justify-between relative overflow-hidden">
          <div>
            <span className="block font-sans text-[11px] font-medium tracking-[0.18em] uppercase text-[#74666A]">
              For the Receiver
            </span>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-[#4A1728]">
              Open Your Gift
            </h2>
            <p className="mt-2 text-sm text-[#2B2022] leading-relaxed">
              Enter your name and password to open the cards and personal letter
              written for you.
            </p>

            {/* Receiver Login Form */}
            <form onSubmit={handleReceiverSubmit} className="mt-4 sm:mt-5 space-y-3.5">
              <div>
                <label
                  htmlFor="receiver-page-name"
                  className="block text-xs font-medium text-[#4A1728] mb-1"
                >
                  Your Name
                </label>
                <input
                  id="receiver-page-name"
                  type="text"
                  value={pageNameInput}
                  onChange={(e) => {
                    setPageNameInput(e.target.value);
                    setAuthError('');
                  }}
                  placeholder="Enter your name"
                  className="w-full min-h-[44px] px-3.5 rounded-[4px] bg-[#FAF5EE] border border-[#4A1728]/20 text-sm font-sans text-[#2B2022] placeholder:text-[#74666A]/65"
                />
              </div>

              <div>
                <label
                  htmlFor="receiver-password"
                  className="block text-xs font-medium text-[#4A1728] mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="receiver-password"
                    type="password"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      setAuthError('');
                    }}
                    placeholder="Enter password"
                    className="w-full min-h-[44px] pl-3.5 pr-9 rounded-[4px] bg-[#FAF5EE] border border-[#4A1728]/20 text-sm font-sans text-[#2B2022] placeholder:text-[#74666A]/65"
                  />
                  <Lock className="w-4 h-4 text-[#74666A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {authError && (
                <p className="text-xs text-[#8E2A3E] font-medium leading-snug">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] sm:min-h-[50px] py-3 px-5 rounded-[4px] bg-[#4A1728] text-[#F6F0E8] font-sans font-semibold text-sm border border-[#C49A59]/50 shadow-md hover:bg-[#38101E] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open Gift</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Subtle Corner Settings Button with 44x44px Hit Target */}
      <div className="fixed top-2 right-2 sm:top-auto sm:bottom-2 sm:right-2 z-40">
        <button
          type="button"
          onClick={() => {
            heartTapCountRef.current = 0;
            setShowSecretGate(false);
            setShowSettingsModal(true);
          }}
          aria-label="Settings"
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-[4px] flex items-center justify-center group cursor-pointer"
        >
          <span className="w-8 h-8 rounded-[4px] bg-[#200D16]/85 group-hover:bg-[#28141D] border border-[#C49A59]/30 text-[#DDA6AE]/75 group-hover:text-[#F6F0E8] flex items-center justify-center transition-all">
            <Settings className="w-3.5 h-3.5" />
          </span>
        </button>
      </div>

      {/* Compact Settings and About Modal */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 bg-[#200D16]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
            className="w-full max-w-md rounded-[4px] bg-[#28141D] border border-[#C49A59]/40 p-6 text-[#F6F0E8] shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#C49A59]/20">
              <span className="font-sans text-[11px] font-medium tracking-[0.18em] uppercase text-[#C49A59]">
                Settings
              </span>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                aria-label="Close"
                className="w-11 h-11 min-w-[44px] min-h-[44px] -mr-2 -my-2 rounded-[4px] flex items-center justify-center text-[#DDA6AE] hover:text-[#F6F0E8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Settings Switch Rows */}
            <div className="mt-4 space-y-2.5 text-xs">
              <label className="min-h-[44px] px-3.5 py-2 rounded-[4px] bg-[#200D16] border border-[#C49A59]/20 flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-[#EBCBC7]">Snowfall in Background</span>
                <span className="relative inline-flex items-center shrink-0">
                  <input
                    type="checkbox"
                    checked={snowfallEnabled}
                    onChange={onToggleSnowfall}
                    className="sr-only peer"
                  />
                  <span className="w-9 h-5 rounded-full bg-[#28141D] border border-[#C49A59]/45 peer-checked:bg-[#C49A59] peer-focus-visible:outline-2 peer-focus-visible:outline-[#C49A59] transition-colors flex items-center px-0.5">
                    <span
                      className={`w-3.5 h-3.5 rounded-full transition-transform ${
                        snowfallEnabled
                          ? 'translate-x-4 bg-[#200D16]'
                          : 'translate-x-0 bg-[#DDA6AE]'
                      }`}
                    />
                  </span>
                </span>
              </label>

              <label className="min-h-[44px] px-3.5 py-2 rounded-[4px] bg-[#200D16] border border-[#C49A59]/20 flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-[#EBCBC7]">
                  Fading Quotes Behind Cards
                </span>
                <span className="relative inline-flex items-center shrink-0">
                  <input
                    type="checkbox"
                    checked={globalQuotesEnabled}
                    onChange={onToggleGlobalQuotes}
                    className="sr-only peer"
                  />
                  <span className="w-9 h-5 rounded-full bg-[#28141D] border border-[#C49A59]/45 peer-checked:bg-[#C49A59] peer-focus-visible:outline-2 peer-focus-visible:outline-[#C49A59] transition-colors flex items-center px-0.5">
                    <span
                      className={`w-3.5 h-3.5 rounded-full transition-transform ${
                        globalQuotesEnabled
                          ? 'translate-x-4 bg-[#200D16]'
                          : 'translate-x-0 bg-[#DDA6AE]'
                      }`}
                    />
                  </span>
                </span>
              </label>

              <label className="min-h-[44px] px-3.5 py-2 rounded-[4px] bg-[#200D16] border border-[#C49A59]/20 flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-[#EBCBC7]">Soft Motion</span>
                <span className="relative inline-flex items-center shrink-0">
                  <input
                    type="checkbox"
                    checked={reducedMotion}
                    onChange={onToggleReducedMotion}
                    className="sr-only peer"
                  />
                  <span className="w-9 h-5 rounded-full bg-[#28141D] border border-[#C49A59]/45 peer-checked:bg-[#C49A59] peer-focus-visible:outline-2 peer-focus-visible:outline-[#C49A59] transition-colors flex items-center px-0.5">
                    <span
                      className={`w-3.5 h-3.5 rounded-full transition-transform ${
                        reducedMotion
                          ? 'translate-x-4 bg-[#200D16]'
                          : 'translate-x-0 bg-[#DDA6AE]'
                      }`}
                    />
                  </span>
                </span>
              </label>
            </div>

            {/* About Section */}
            <div className="mt-5 pt-4 border-t border-[#C49A59]/25 space-y-3">
              <div>
                <h3 className="font-editorial text-xl font-semibold text-[#F6F0E8]">
                  Hamza Rashid
                </h3>
                <p className="text-xs text-[#DDA6AE] mt-0.5 select-none">
                  made with{' '}
                  <span
                    onClick={handleHeartEmojiTap}
                    className="select-none cursor-default"
                  >
                    💖
                  </span>
                </p>
              </div>

              {showSecretGate && (
                <form
                  onSubmit={handleSecretGateSubmit}
                  className="p-3 rounded-[4px] bg-[#200D16] border border-[#C49A59]/45 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      value={secretInput}
                      onChange={(e) => {
                        setSecretInput(e.target.value);
                        setSecretError(false);
                      }}
                      placeholder="Passkey"
                      autoFocus
                      className="flex-1 min-h-[44px] px-3 rounded-[4px] bg-[#28141D] border border-[#C49A59]/35 text-xs font-sans text-[#F6F0E8]"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] min-w-[44px] px-4 rounded-[4px] bg-[#C49A59] text-[#200D16] font-semibold text-xs cursor-pointer"
                    >
                      Enter
                    </button>
                  </div>
                  {secretError && (
                    <p className="text-[11px] text-[#E57373]">Incorrect key.</p>
                  )}
                </form>
              )}

              <div className="p-3.5 rounded-[4px] bg-[#200D16]/90 border border-[#C49A59]/20 space-y-2">
                <p className="font-sans text-[11px] font-medium tracking-[0.18em] uppercase text-[#C49A59]">
                  Notes from the Maker
                </p>
                <p className="text-xs text-[#EBCBC7]/90 leading-relaxed">
                  Daily messages often get lost among endless notifications.
                  Sentiments was built to bring warmth, patience, and meaning
                  back to sending words to the people we care about.
                </p>
                <p className="text-xs text-[#EBCBC7]/90 leading-relaxed">
                  By moving slowly through personal cards, shared photos, and a
                  final letter, the person opening this gift can feel truly
                  remembered, appreciated, and understood.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

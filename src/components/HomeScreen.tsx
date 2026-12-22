import React, { useState, useRef } from 'react';
import {
  Feather,
  MailOpen,
  Settings,
  X,
  Lock,
  ArrowRight,
} from 'lucide-react';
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

  // Covert 2-tap 💖 & encrypted password check
  const heartTapCountRef = useRef(0);
  const [showSecretGate, setShowSecretGate] = useState(false);
  const [secretInput, setSecretInput] = useState('');
  const [secretError, setSecretError] = useState(false);

  const handleHeartEmojiTap = () => {
    heartTapCountRef.current += 1;
    // First tap does nothing at all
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

    if (!verifySecret(cleanPass, matchedGift.passcodeHash, matchedGift.passcode)) {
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
      className="relative z-10 flex flex-col justify-center items-center min-h-screen px-4 sm:px-6 py-10 max-w-4xl mx-auto w-full"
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
          className="mt-4 font-editorial font-semibold text-[#F6F0E8] tracking-tight"
          style={{
            fontSize: 'clamp(2.4rem, 5vw, 3.5rem)',
            lineHeight: 1.08,
            textWrap: 'balance',
          }}
        >
          Where Unspoken Words Become a Lasting Gift
        </h1>

        <p className="mt-3 text-sm sm:text-base text-[#EBCBC7]/85 leading-relaxed">
          Create a personal collection of memory cards and a letter for someone you care about, or open a gift waiting for you.
        </p>
      </div>

      {/* Main Two Options: Sender vs Receiver */}
      <div className="mt-9 w-full grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* SENDER CARD */}
        <div className="rounded-[22px] bg-[#28141D]/90 border border-[#C49A59]/40 p-6 sm:p-8 shadow-2xl flex flex-col justify-between relative overflow-hidden group hover:border-[#C49A59]/75 transition-all">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-[#4A1728] border border-[#C49A59]/45 flex items-center justify-center text-[#C49A59] shadow-md">
              <Feather className="w-5 h-5" />
            </div>

            <span className="mt-5 block font-mono text-[11px] uppercase tracking-[0.2em] text-[#C49A59]">
              For the Sender
            </span>
            <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#F6F0E8]">
              Create a Gift
            </h2>
            <p className="mt-2.5 text-sm text-[#EBCBC7]/85 leading-relaxed">
              Prepare personal cards, select a theme and music, add memorable quotes, and write a final letter for someone special.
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
            className="mt-7 w-full min-h-[50px] py-3 px-5 rounded-xl paper-surface text-[#4A1728] font-semibold text-sm border border-[#C49A59]/60 shadow-lg hover:bg-[#FAF6F0] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Create or Customize a Gift</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* RECEIVER CARD */}
        <div className="paper-surface rounded-[22px] p-6 sm:p-8 stationery-shadow border border-[#C49A59]/55 flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-[#4A1728] border border-[#C49A59]/50 flex items-center justify-center text-[#F6F0E8] shadow-md">
              <MailOpen className="w-5 h-5 text-[#C49A59]" />
            </div>

            <span className="mt-5 block font-mono text-[11px] uppercase tracking-[0.2em] text-[#65565A]">
              For the Receiver
            </span>
            <h2 className="mt-1 font-editorial text-3xl font-semibold text-[#4A1728]">
              Open Your Gift
            </h2>
            <p className="mt-2 text-sm text-[#2B2022] leading-relaxed">
              Enter your name and password to open the cards and personal letter written for you.
            </p>

            {/* Receiver Login Form */}
            <form onSubmit={handleReceiverSubmit} className="mt-5 space-y-3.5">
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
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF6F0] border border-[#4A1728]/25 text-sm text-[#2B2022] placeholder:text-[#65565A]/60"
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
                    className="w-full min-h-[44px] pl-3.5 pr-9 rounded-xl bg-[#FAF6F0] border border-[#4A1728]/25 text-sm font-mono text-[#2B2022] placeholder:text-[#65565A]/60"
                  />
                  <Lock className="w-4 h-4 text-[#65565A] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {authError && (
                <p className="text-xs text-[#8E2A3E] font-medium leading-snug">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="w-full min-h-[50px] py-3 px-5 rounded-xl bg-[#4A1728] text-[#F6F0E8] font-semibold text-sm border border-[#C49A59]/50 shadow-md hover:bg-[#38101E] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open Gift</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* SMALL, UNIMPORTANT SETTINGS ICON (44x44px hit target; top right on mobile, bottom right on desktop) */}
      <div className="fixed top-2 right-2 sm:top-auto sm:bottom-2 sm:right-2 z-40">
        <button
          type="button"
          onClick={() => {
            heartTapCountRef.current = 0;
            setShowSecretGate(false);
            setShowSettingsModal(true);
          }}
          aria-label="Settings"
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center group cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-[#190B11]/70 group-hover:bg-[#28141D] border border-[#C49A59]/30 text-[#DDA6AE]/70 group-hover:text-[#F6F0E8] flex items-center justify-center transition-all">
            <Settings className="w-3.5 h-3.5" />
          </span>
        </button>
      </div>

      {/* COMPACT SETTINGS & ABOUT MODAL */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowSettingsModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#221018] border border-[#C49A59]/40 p-6 text-[#F6F0E8] shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#C49A59]/20">
              <span className="font-mono text-xs uppercase tracking-widest text-[#C49A59]">
                Settings
              </span>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#DDA6AE] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Little Options */}
            <div className="mt-4 space-y-2.5 text-xs">
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#160A0F] border border-[#C49A59]/15 cursor-pointer">
                <span className="text-[#EBCBC7]">Snowfall in Background</span>
                <input
                  type="checkbox"
                  checked={snowfallEnabled}
                  onChange={onToggleSnowfall}
                  className="accent-[#C49A59] w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#160A0F] border border-[#C49A59]/15 cursor-pointer">
                <span className="text-[#EBCBC7]">
                  Fading Quotes Behind Cards
                </span>
                <input
                  type="checkbox"
                  checked={globalQuotesEnabled}
                  onChange={onToggleGlobalQuotes}
                  className="accent-[#C49A59] w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#160A0F] border border-[#C49A59]/15 cursor-pointer">
                <span className="text-[#EBCBC7]">Soft Motion</span>
                <input
                  type="checkbox"
                  checked={reducedMotion}
                  onChange={onToggleReducedMotion}
                  className="accent-[#C49A59] w-4 h-4"
                />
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
                  className="p-3 rounded-xl bg-[#12070C] border border-[#C49A59]/45 space-y-2"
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
                      className="flex-1 h-9 px-3 rounded-lg bg-[#1E0D14] border border-[#C49A59]/35 text-xs font-mono text-[#F6F0E8]"
                    />
                    <button
                      type="submit"
                      className="h-9 px-3.5 rounded-lg bg-[#C49A59] text-[#28141D] font-semibold text-xs cursor-pointer"
                    >
                      Enter
                    </button>
                  </div>
                  {secretError && (
                    <p className="text-[11px] text-[#E57373]">
                      Incorrect key.
                    </p>
                  )}
                </form>
              )}

              <div className="p-3.5 rounded-xl bg-[#160A0F]/90 border border-[#C49A59]/20 space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#C49A59]">
                  Notes from the Maker
                </p>
                <p className="text-xs text-[#EBCBC7]/90 leading-relaxed">
                  Daily messages often get lost among endless notifications. Sentiments was built to bring warmth, patience, and meaning back to sending words to the people we care about.
                </p>
                <p className="text-xs text-[#EBCBC7]/90 leading-relaxed">
                  By moving slowly through personal cards, shared photos, and a final letter, the person opening this gift can feel truly remembered, appreciated, and understood.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

import React, { useState } from 'react';
import { ArrowLeft, Heart, RotateCcw, Send, Check } from 'lucide-react';
import { GIFT_THEMES, GiftPackage } from '../data/sentimentsData';
import { soundEngine } from '../utils/soundEngine';
import { logAppEvent, saveReceiverReply } from '../utils/storageAndLogs';

interface FinalLetterScreenProps {
  gift: GiftPackage;
  onBackToLastNote: () => void;
  onRestartGift: () => void;
  onReplyRecorded?: () => void;
  reducedMotion?: boolean;
}

export const FinalLetterScreen: React.FC<FinalLetterScreenProps> = ({
  gift,
  onBackToLastNote,
  onRestartGift,
  onReplyRecorded,
  reducedMotion = false,
}) => {
  const [isUnfolded, setIsUnfolded] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replySent, setReplySent] = useState(false);
  const [keptInHeart, setKeptInHeart] = useState(false);

  const theme = GIFT_THEMES[gift.themeId] || GIFT_THEMES.eve_midnight;

  const handleUnfold = () => {
    soundEngine.playGiftOpen();
    setIsUnfolded(true);
    logAppEvent(
      'LETTER_UNFOLDED',
      'Receiver',
      gift.pageName,
      `${gift.recipientName} unfolded the final letter`,
      `Salutation: "${gift.letter.salutation}"`
    );
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    soundEngine.playCardTurn('next');
    saveReceiverReply(
      gift.pageName,
      gift.recipientName,
      gift.letter.senderName,
      replyText.trim()
    );
    logAppEvent(
      'RECEIVER_REPLY',
      'Receiver',
      gift.pageName,
      `Receiver "${gift.recipientName}" sent a reply note to ${gift.letter.senderName}`,
      `Message: "${replyText.trim()}"`
    );
    setReplySent(true);
    if (onReplyRecorded) onReplyRecorded();
  };

  return (
    <section
      aria-label="Final Personal Letter"
      className="relative z-10 flex flex-col justify-between mx-auto w-full max-w-[620px] min-h-[calc(100vh-4rem)] px-4 sm:px-5 pt-6 pb-24 sm:py-8 sm:pb-16"
    >
      {/* Top Navigation */}
      <header className="flex items-center justify-between gap-1 sm:gap-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.playCardTurn('prev');
            onBackToLastNote();
          }}
          className="min-h-[44px] min-w-[44px] px-1.5 sm:px-3 rounded-[4px] flex items-center gap-1 sm:gap-2 text-[11px] sm:text-xs font-medium text-[#F6F0E8]/90 hover:text-[#F6F0E8] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft
            className="w-3.5 h-3.5 sm:w-4 sm:h-4"
            style={{ color: theme.accentSoft }}
          />
          <span>Back to Cards</span>
        </button>

        <span
          className="font-sans text-[10px] sm:text-[11px] font-medium tracking-[0.12em] sm:tracking-[0.18em] uppercase whitespace-nowrap"
          style={{ color: theme.accentGold }}
        >
          Personal Letter
        </span>

        <button
          type="button"
          onClick={() => {
            soundEngine.playCardTurn('prev');
            onRestartGift();
          }}
          className="min-h-[44px] min-w-[44px] px-1.5 sm:px-3 rounded-[4px] flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-medium text-[#DDA6AE] hover:text-[#F6F0E8] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Start Over</span>
        </button>
      </header>

      {/* Main Content: Wax Sealed Cover or Unfolded Letter */}
      <div className="my-6 perspective-stage letter-stationery-selection selection:bg-[#4A1728] selection:text-[#F6F0E8]">
        {!isUnfolded ? (
          <div
            onClick={handleUnfold}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleUnfold();
              }
            }}
            className="paper-surface letter-stationery-selection selection:bg-[#4A1728] selection:text-[#F6F0E8] rounded-[4px] p-7 sm:p-10 stationery-shadow border border-[#C49A59]/55 text-center cursor-pointer group transition-transform duration-500 hover:scale-[1.005]"
            style={{ backgroundColor: theme.cardBg, color: theme.cardText }}
          >
            <div
              className="border rounded-[2px] px-6 py-10 flex flex-col items-center"
              style={{ borderColor: `${theme.headingColor}22` }}
            >
              <span className="font-sans text-[11px] font-medium tracking-[0.18em] uppercase text-[#74666A]">
                {gift.letter.writtenDate}
              </span>

              <h1
                className="mt-4 font-editorial text-3xl sm:text-4xl font-semibold"
                style={{ color: theme.headingColor }}
              >
                A Letter for {gift.recipientName}
              </h1>

              <p className="mt-2 font-editorial italic text-base text-[#74666A] max-w-xs">
                {gift.letter.subtitle}
              </p>

              {/* Folded stationery crease and 64x64px Gold Wax Seal */}
              <div className="my-8 w-full relative flex items-center justify-center gap-3">
                <div className="flex-1 h-[1px] bg-[#C49A59]/35" />
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105 shrink-0"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 30%, #E5C185 0%, #C49A59 55%, #8C6630 100%)',
                  }}
                >
                  <div className="w-12 h-12 rounded-full border border-[#4A1728]/35 flex items-center justify-center">
                    <span className="font-editorial font-bold text-xl text-[#3A1220]">
                      {gift.sealInitial}
                    </span>
                  </div>
                </div>
                <div className="flex-1 h-[1px] bg-[#C49A59]/35" />
              </div>

              <span
                className="inline-flex items-center justify-center min-h-[48px] px-6 py-2.5 rounded-[4px] text-[#F6F0E8] font-sans text-sm font-medium shadow-md transition-colors"
                style={{ backgroundColor: theme.headingColor }}
              >
                <span>Open Letter</span>
              </span>
            </div>
          </div>
        ) : (
          <article
            className="paper-surface letter-stationery-selection selection:bg-[#4A1728] selection:text-[#F6F0E8] rounded-[4px] px-7 py-8 sm:px-12 sm:py-12 stationery-shadow border border-[#C49A59]/50 relative overflow-hidden"
            style={{
              backgroundColor: theme.cardBg,
              color: theme.cardText,
              animation: reducedMotion
                ? 'none'
                : 'rmOpacityCrossfade 420ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              className="pointer-events-none absolute inset-3 rounded-[2px] border"
              style={{ borderColor: `${theme.headingColor}1F` }}
              aria-hidden="true"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between text-xs text-[#74666A] border-b border-[#C49A59]/30 pb-4">
                <span className="font-sans text-[11px] font-medium tracking-[0.18em] uppercase text-[#74666A]">
                  {gift.letter.writtenDate}
                </span>
                <span className="font-editorial italic text-sm text-[#74666A]">
                  Personal Letter
                </span>
              </div>

              <h1
                className="mt-6 font-editorial text-3xl sm:text-4xl font-semibold"
                style={{ color: theme.headingColor }}
              >
                {gift.letter.salutation}
              </h1>

              <div
                className="mt-6 space-y-5 font-editorial text-[18px] sm:text-[20px] leading-[1.72] text-[#2B2022]"
                style={{ color: theme.cardText }}
              >
                {gift.letter.paragraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'first-letter:float-left first-letter:font-editorial first-letter:text-[3.25rem] first-letter:leading-[0.82] first-letter:pr-2.5 first-letter:mr-0 first-letter:mt-1 first-letter:text-[#4A1728]'
                        : ''
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>

              <div className="mt-8 pt-5 border-t border-[#C49A59]/30 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="font-editorial italic text-lg text-[#74666A]">
                    {gift.letter.signOff}
                  </p>
                  <p
                    className="mt-1 font-editorial text-2xl font-semibold"
                    style={{ color: theme.headingColor }}
                  >
                    {gift.letter.senderName}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playCardTurn('next');
                    setKeptInHeart((prev) => !prev);
                  }}
                  className="min-h-[44px] min-w-[44px] px-1 border-0 bg-transparent text-[#4A1728] font-sans text-xs font-medium underline underline-offset-4 decoration-[#C49A59]/60 hover:decoration-[#4A1728] inline-flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      keptInHeart
                        ? 'fill-[#4A1728] text-[#4A1728]'
                        : 'text-[#4A1728]'
                    }`}
                  />
                  <span>
                    {keptInHeart ? 'Saved' : 'Keep This Letter Close'}
                  </span>
                </button>
              </div>

              {gift.letter.postscript && (
                <p className="mt-6 pt-4 border-t border-[#C49A59]/20 font-editorial italic text-[15px] leading-relaxed text-[#74666A]">
                  {gift.letter.postscript}
                </p>
              )}
            </div>
          </article>
        )}

        {/* Quiet Reply Note Card */}
        {isUnfolded && (
          <div className="mt-6 p-5 sm:p-6 rounded-[4px] bg-[#200D16]/90 border border-[#C49A59]/30">
            {replySent ? (
              <div className="flex items-center gap-3 text-sm text-[#F6F0E8]">
                <div className="w-9 h-9 rounded-[4px] bg-[#C49A59]/20 border border-[#C49A59] flex items-center justify-center text-[#C49A59] shrink-0">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-medium text-[#F6F0E8]">
                    Your note was sent to {gift.letter.senderName}.
                  </p>
                  <p className="text-xs text-[#DDA6AE]/80 mt-0.5">
                    “{replyText}”
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleReplySubmit}>
                <label
                  htmlFor="recipient-reply"
                  className="block font-editorial text-lg text-[#F6F0E8]"
                >
                  Write a quiet note back to {gift.letter.senderName}
                </label>
                <div className="mt-2.5 flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="recipient-reply"
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a few warm words..."
                    className="flex-1 min-h-[44px] px-3.5 rounded-[4px] bg-[#28141D] border border-[#C49A59]/35 text-sm font-sans text-[#F6F0E8] placeholder:text-[#DDA6AE]/45"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] min-w-[44px] px-4 rounded-[4px] bg-[#C49A59] text-[#200D16] font-sans font-semibold text-xs inline-flex items-center justify-center gap-2 hover:bg-[#d3aa68] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Note</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>

      <div className="text-center font-sans text-[11px] font-medium tracking-[0.18em] uppercase text-[#DDA6AE]/60">
        Sentiments
      </div>
    </section>
  );
};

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
      className="relative z-10 flex flex-col justify-between mx-auto w-full max-w-[540px] min-h-[calc(100vh-4rem)] px-5 pt-6 pb-20 sm:py-8 sm:pb-14"
    >
      {/* Top Navigation */}
      <header className="flex items-center justify-between gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.playCardTurn('prev');
            onBackToLastNote();
          }}
          className="min-h-[44px] px-2 sm:px-3 rounded-xl flex items-center gap-1.5 sm:gap-2 text-xs font-medium text-[#F6F0E8]/90 hover:text-[#F6F0E8] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft
            className="w-4 h-4"
            style={{ color: theme.accentSoft }}
          />
          <span>Back to Cards</span>
        </button>

        <span
          className="font-mono text-xs tracking-widest uppercase whitespace-nowrap"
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
          className="min-h-[44px] px-2 sm:px-3 rounded-xl flex items-center gap-1.5 text-xs font-medium text-[#DDA6AE] hover:text-[#F6F0E8] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Start Over</span>
        </button>
      </header>

      {/* Main Content: Wax-Sealed Cover OR Unfolded Letter */}
      <div className="my-6 perspective-stage">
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
            className="paper-surface rounded-[22px] p-8 sm:p-10 stationery-shadow border border-[#C49A59]/55 text-center cursor-pointer group transition-transform duration-500 hover:scale-[1.01]"
            style={{ backgroundColor: theme.cardBg, color: theme.cardText }}
          >
            <div
              className="border rounded-[14px] px-6 py-10 flex flex-col items-center"
              style={{ borderColor: `${theme.headingColor}22` }}
            >
              <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#65565A]">
                {gift.letter.writtenDate}
              </span>

              <h1
                className="mt-4 font-editorial text-3xl sm:text-4xl font-semibold"
                style={{ color: theme.headingColor }}
              >
                A Letter for {gift.recipientName}
              </h1>

              <p className="mt-2 font-editorial italic text-base text-[#65565A] max-w-xs">
                {gift.letter.subtitle}
              </p>

              {/* Folded stationery crease + Gold Wax Seal */}
              <div className="my-8 w-full relative flex items-center justify-center">
                <div className="w-full h-[1px] bg-[#C49A59]/45" />
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 shrink-0"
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
                <div className="w-full h-[1px] bg-[#C49A59]/45" />
              </div>

              <span
                className="inline-flex items-center justify-center min-h-[48px] px-6 py-2.5 rounded-xl text-[#F6F0E8] text-sm font-medium shadow-md transition-colors"
                style={{ backgroundColor: theme.headingColor }}
              >
                <span>Open Letter</span>
              </span>
            </div>
          </div>
        ) : (
          <article
            className="paper-surface rounded-[22px] p-6 sm:p-10 stationery-shadow border border-[#C49A59]/50 relative overflow-hidden"
            style={{
              backgroundColor: theme.cardBg,
              color: theme.cardText,
              animation: reducedMotion
                ? 'none'
                : 'fadeIn 480ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <div
              className="pointer-events-none absolute inset-3 rounded-[14px] border"
              style={{ borderColor: `${theme.headingColor}1F` }}
              aria-hidden="true"
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between text-xs text-[#65565A] border-b border-[#C49A59]/30 pb-4">
                <span className="font-mono text-[11px] tracking-[0.16em] uppercase">
                  {gift.letter.writtenDate}
                </span>
                <span className="font-editorial italic text-sm">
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
                className="mt-5 space-y-4 text-[16px] sm:text-[17px] leading-[1.8]"
                style={{ color: theme.cardText }}
              >
                {gift.letter.paragraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'first-letter:font-editorial first-letter:text-4xl first-letter:font-semibold first-letter:float-left first-letter:mr-2 first-letter:mt-0.5 first-letter:leading-[0.88]'
                        : ''
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>

              <div className="mt-8 pt-5 border-t border-[#C49A59]/30 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="font-editorial italic text-lg text-[#65565A]">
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
                  className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap shrink-0 ${
                    keptInHeart
                      ? 'bg-[#4A1728] text-[#F6F0E8] border-[#4A1728]'
                      : 'bg-[#FAF6F0] text-[#4A1728] border-[#C49A59]/50 hover:bg-[#EBCBC7]/40'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      keptInHeart
                        ? 'fill-[#DDA6AE] text-[#DDA6AE]'
                        : 'text-[#4A1728]'
                    }`}
                  />
                  <span>
                    {keptInHeart ? 'Saved' : 'Keep This Letter Close'}
                  </span>
                </button>
              </div>

              {gift.letter.postscript && (
                <p className="mt-5 p-3.5 rounded-xl bg-[#EBCBC7]/35 text-xs sm:text-sm font-editorial italic text-[#2B2022] leading-relaxed">
                  {gift.letter.postscript}
                </p>
              )}
            </div>
          </article>
        )}

        {/* Quiet Reply Note Card */}
        {isUnfolded && (
          <div className="mt-5 p-5 rounded-[18px] bg-black/45 border border-[#C49A59]/35">
            {replySent ? (
              <div className="flex items-center gap-3 text-sm text-[#F6F0E8]">
                <div className="w-9 h-9 rounded-full bg-[#C49A59]/20 border border-[#C49A59] flex items-center justify-center text-[#C49A59] shrink-0">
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
                    className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-sm text-[#F6F0E8] placeholder:text-[#DDA6AE]/45"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] px-4 rounded-xl bg-[#C49A59] text-[#28141D] font-semibold text-xs inline-flex items-center justify-center gap-2 hover:bg-[#d3aa68] transition-colors cursor-pointer whitespace-nowrap shrink-0"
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

      <div className="text-center text-xs text-[#DDA6AE]/60">
        Sentiments
      </div>
    </section>
  );
};

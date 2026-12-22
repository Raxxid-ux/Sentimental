import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Play,
  Upload,
  Check,
  ArrowLeft,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  ArtPlateId,
  GIFT_THEMES,
  GiftPackage,
  GiftThemeId,
  MUSIC_TRACK_OPTIONS,
  NoteType,
  SentimentNote,
} from '../data/sentimentsData';
import { EditorialArtPlate } from './EditorialArtPlate';
import { encryptSecret, logAppEvent } from '../utils/storageAndLogs';

interface CreatorStudioProps {
  gift: GiftPackage;
  allGifts: GiftPackage[];
  onSelectExistingGift: (gift: GiftPackage) => void;
  onUpdateGift: (updated: GiftPackage) => void;
  onSaveAndPublishGift: (giftToSave: GiftPackage) => void;
  onPreviewRecipientFlow: () => void;
  onBackToHome: () => void;
}

const ART_PLATE_OPTIONS: { id: ArtPlateId; label: string }[] = [
  { id: 'perspective_window', label: 'Golden Hour Window' },
  { id: 'autumn_bookshop', label: 'Warm Bookshop Light' },
  { id: 'midnight_rain_lamp', label: 'Evening Rain Lamp' },
  { id: 'botanical_shadow', label: 'Pressed Flowers on Paper' },
  { id: 'ceramic_tea_steam', label: 'Morning Cup of Tea' },
  { id: 'coastal_twilight', label: 'Calm Evening Water' },
  { id: 'vinyl_warmth', label: 'Late Night Vinyl Record' },
];

const MAX_PHOTO_DIMENSION = 1200;
const PHOTO_QUALITY = 0.78;

function isQuotaExceededError(err: unknown): boolean {
  if (!(err instanceof DOMException)) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014
  );
}

function compressPhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > MAX_PHOTO_DIMENSION || height > MAX_PHOTO_DIMENSION) {
          if (width >= height) {
            height = Math.round((height * MAX_PHOTO_DIMENSION) / width);
            width = MAX_PHOTO_DIMENSION;
          } else {
            width = Math.round((width * MAX_PHOTO_DIMENSION) / height);
            height = MAX_PHOTO_DIMENSION;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const webpDataUrl = canvas.toDataURL('image/webp', PHOTO_QUALITY);
        const finalDataUrl = webpDataUrl.startsWith('data:image/webp')
          ? webpDataUrl
          : canvas.toDataURL('image/jpeg', PHOTO_QUALITY);
        resolve(finalDataUrl);
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Image load failed'));
    };
    img.src = objectUrl;
  });
}

export const CreatorStudio: React.FC<CreatorStudioProps> = ({
  gift,
  onUpdateGift,
  onSaveAndPublishGift,
  onPreviewRecipientFlow,
  onBackToHome,
}) => {
  const [selectedNoteIdx, setSelectedNoteIdx] = useState(0);
  const [plainPasswordInput, setPlainPasswordInput] = useState(
    gift.passcode || '1225'
  );
  const [showPasswordText, setShowPasswordText] = useState(false);
  const [newQuoteText, setNewQuoteText] = useState('');
  const [saveToast, setSaveToast] = useState(false);
  const [storageError, setStorageError] = useState('');

  const activeNote: SentimentNote =
    gift.notes[selectedNoteIdx] || gift.notes[0];

  const handleNoteChange = (
    field: keyof SentimentNote,
    value: string | NoteType
  ) => {
    const updatedNotes = gift.notes.map((n, idx) =>
      idx === selectedNoteIdx ? { ...n, [field]: value } : n
    );
    onUpdateGift({ ...gift, notes: updatedNotes });
  };

  const handleSetCardCount = (targetCount: number) => {
    const clamped = Math.max(1, Math.min(30, targetCount));
    if (clamped === gift.notes.length) return;

    if (clamped > gift.notes.length) {
      const added: SentimentNote[] = [...gift.notes];
      while (added.length < clamped) {
        const nextNum = added.length + 1;
        added.push({
          id: `note_${Date.now()}_${nextNum}`,
          index: nextNum,
          type: nextNum % 2 === 0 ? 'text' : 'image',
          heading: `Note ${nextNum}`,
          message: 'Write a warm thought or memory here.',
          artPlate: 'perspective_window',
          echoQuote: 'A quiet moment remembered',
        });
      }
      onUpdateGift({ ...gift, notes: added });
    } else {
      const trimmed = gift.notes
        .slice(0, clamped)
        .map((n, idx) => ({ ...n, index: idx + 1 }));
      onUpdateGift({ ...gift, notes: trimmed });
      setSelectedNoteIdx((prev) => Math.min(prev, trimmed.length - 1));
    }
  };

  const handlePhotoFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStorageError('');

    try {
      const compressedDataUrl = await compressPhotoFile(file);
      try {
        const probeKey = '__sentiments_photo_quota_probe__';
        localStorage.setItem(probeKey, compressedDataUrl);
        localStorage.removeItem(probeKey);
      } catch (err) {
        if (isQuotaExceededError(err)) {
          setStorageError(
            'Browser storage is full, so this photo could not be saved. Try removing an older photo or using an artwork style instead.'
          );
          return;
        }
      }
      handleNoteChange('customImageUrl', compressedDataUrl);
    } catch {
      setStorageError(
        'We could not process that photo. Please try a different image file.'
      );
    }
  };

  const handleAddReceiverQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuoteText.trim()) return;
    const formatted = newQuoteText.trim().startsWith('“')
      ? newQuoteText.trim()
      : `“${newQuoteText.trim()}”`;
    const nextQuotes = [...(gift.receiverQuotes || []), formatted];
    onUpdateGift({ ...gift, receiverQuotes: nextQuotes });
    setNewQuoteText('');
  };

  const handleDeleteQuote = (qIdx: number) => {
    const nextQuotes = (gift.receiverQuotes || []).filter(
      (_, idx) => idx !== qIdx
    );
    onUpdateGift({ ...gift, receiverQuotes: nextQuotes });
  };

  const buildGiftWithEncryptedPassword = (): GiftPackage => {
    const finalPass = plainPasswordInput.trim() || gift.passcode || '1225';
    return {
      ...gift,
      passcode: finalPass,
      passcodeHash: encryptSecret(finalPass),
    };
  };

  const triggerSave = () => {
    setStorageError('');
    const updated = buildGiftWithEncryptedPassword();
    try {
      const probeKey = '__sentiments_save_probe__';
      localStorage.setItem(probeKey, JSON.stringify(updated));
      localStorage.removeItem(probeKey);
    } catch (err) {
      if (isQuotaExceededError(err)) {
        setStorageError(
          'Browser storage is full, so your changes could not be saved. Try removing a photo or switching a card to an artwork style.'
        );
        return;
      }
    }
    onSaveAndPublishGift(updated);
    logAppEvent(
      'GIFT_UPDATED',
      'Sender',
      updated.pageName,
      `Saved gift for ${updated.recipientName}`
    );
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2400);
  };

  return (
    <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Clean Header */}
      <div className="rounded-2xl bg-[#28141D]/90 border border-[#C49A59]/40 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div>
          <button
            type="button"
            onClick={onBackToHome}
            className="text-xs text-[#DDA6AE] hover:text-[#F6F0E8] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
          <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#F6F0E8]">
            Customize Gift
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={triggerSave}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#C49A59] text-[#28141D] font-semibold text-xs inline-flex items-center gap-1.5 shadow-md hover:bg-[#d5ab69] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{saveToast ? 'Saved' : 'Save Gift'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const updated = buildGiftWithEncryptedPassword();
              onSaveAndPublishGift(updated);
              onPreviewRecipientFlow();
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl paper-surface text-[#4A1728] font-semibold text-xs inline-flex items-center gap-1.5 shadow-md hover:bg-[#FAF6F0] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-[#4A1728]" />
            <span>Preview Gift</span>
          </button>
        </div>
      </div>

      {storageError && (
        <div
          role="alert"
          className="rounded-xl bg-[#4A1728]/90 border border-[#DDA6AE]/50 px-4 py-3 text-xs text-[#F6F0E8] leading-relaxed"
        >
          {storageError}
        </div>
      )}

      {/* STEP 1: SIMPLE BASICS & DROPDOWN MENUS */}
      <div className="rounded-2xl bg-[#28141D]/90 border border-[#C49A59]/30 p-6 space-y-4">
        <h2 className="font-editorial text-2xl text-[#F6F0E8]">
          1. Page Details and Theme
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="creator-recipient-name"
              className="block text-xs text-[#DDA6AE] mb-1"
            >
              Recipient Name (Page Name)
            </label>
            <input
              id="creator-recipient-name"
              type="text"
              value={gift.recipientName}
              onChange={(e) => {
                const val = e.target.value;
                onUpdateGift({
                  ...gift,
                  recipientName: val,
                  pageName: val.toLowerCase().replace(/\s+/g, '') || 'gift',
                  greetingTitle: `For ${val}`,
                  sealInitial: val.trim().charAt(0).toUpperCase() || 'L',
                });
              }}
              placeholder="e.g. Lin"
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-sm text-[#F6F0E8]"
            />
          </div>

          <div>
            <label
              htmlFor="creator-receiver-password"
              className="block text-xs text-[#DDA6AE] mb-1"
            >
              Set Password for Receiver
            </label>
            <div className="relative">
              <input
                id="creator-receiver-password"
                type={showPasswordText ? 'text' : 'password'}
                value={plainPasswordInput}
                onChange={(e) => setPlainPasswordInput(e.target.value)}
                placeholder="Enter a password"
                className="w-full min-h-[44px] pl-3.5 pr-11 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-sm font-mono text-[#F6F0E8]"
              />
              <button
                type="button"
                onClick={() => setShowPasswordText((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#DDA6AE]/70 hover:text-[#F6F0E8] p-1 cursor-pointer"
                aria-label={showPasswordText ? 'Hide password' : 'Show password'}
              >
                {showPasswordText ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Theme Dropdown Menu & Opening Music Dropdown Menu */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="theme-dropdown"
              className="block text-xs text-[#DDA6AE] mb-1"
            >
              Select Theme
            </label>
            <select
              id="theme-dropdown"
              value={gift.themeId}
              onChange={(e) =>
                onUpdateGift({
                  ...gift,
                  themeId: e.target.value as GiftThemeId,
                })
              }
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-sm text-[#F6F0E8]"
            >
              {(Object.keys(GIFT_THEMES) as GiftThemeId[]).map((tKey) => {
                const t = GIFT_THEMES[tKey];
                return (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label
              htmlFor="music-dropdown"
              className="block text-xs text-[#DDA6AE] mb-1"
            >
              Music While Opening the Gift
            </label>
            <select
              id="music-dropdown"
              value={gift.preferredYoutubeId || 'jdqcB_lKS1A'}
              onChange={(e) => {
                const found = MUSIC_TRACK_OPTIONS.find(
                  (m) => m.youtubeId === e.target.value
                );
                onUpdateGift({
                  ...gift,
                  preferredYoutubeId: e.target.value,
                  preferredMusicTitle: found
                    ? `${found.title} by ${found.artist}`
                    : 'Selected Song',
                });
              }}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-sm text-[#F6F0E8]"
            >
              {MUSIC_TRACK_OPTIONS.map((track) => (
                <option key={track.id} value={track.youtubeId}>
                  {track.title} by {track.artist}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* STEP 2: CARDS */}
      <div className="rounded-2xl bg-[#28141D]/90 border border-[#C49A59]/30 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-editorial text-2xl text-[#F6F0E8]">
            2. Cards ({gift.notes.length})
          </h2>

          <div className="flex items-center gap-2">
            <label htmlFor="creator-card-count" className="text-xs text-[#DDA6AE]">
              How many cards:
            </label>
            <input
              id="creator-card-count"
              type="number"
              min={1}
              max={30}
              value={gift.notes.length}
              onChange={(e) =>
                handleSetCardCount(parseInt(e.target.value, 10) || 1)
              }
              className="w-16 h-9 text-center font-mono text-xs rounded-lg bg-[#1A0C12] border border-[#C49A59]/40 text-[#F6F0E8]"
            />
          </div>
        </div>

        {/* Simple Card Selector Pills */}
        <div className="flex flex-wrap gap-1.5">
          {gift.notes.map((n, idx) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setSelectedNoteIdx(idx)}
              className={`min-h-[36px] px-3 rounded-lg font-mono text-xs transition-colors cursor-pointer ${
                idx === selectedNoteIdx
                  ? 'bg-[#C49A59] text-[#28141D] font-semibold'
                  : 'bg-[#1A0C12] text-[#EBCBC7] border border-[#C49A59]/25 hover:bg-[#4A1728]/50'
              }`}
            >
              Card {n.index}
            </button>
          ))}
        </div>

        {/* Selected Card Editor + Live Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#C49A59]">
                Editing Card {activeNote.index} of {gift.notes.length}
              </span>
              <div className="flex items-center gap-1 bg-[#1A0C12] p-1 rounded-lg border border-[#C49A59]/25">
                <button
                  type="button"
                  onClick={() => handleNoteChange('type', 'image')}
                  className={`px-2.5 py-1 rounded text-xs cursor-pointer ${
                    activeNote.type === 'image'
                      ? 'bg-[#C49A59] text-[#28141D] font-semibold'
                      : 'text-[#EBCBC7]'
                  }`}
                >
                  With Photo
                </button>
                <button
                  type="button"
                  onClick={() => handleNoteChange('type', 'text')}
                  className={`px-2.5 py-1 rounded text-xs cursor-pointer ${
                    activeNote.type === 'text'
                      ? 'bg-[#C49A59] text-[#28141D] font-semibold'
                      : 'text-[#EBCBC7]'
                  }`}
                >
                  Text Only
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="creator-card-heading"
                className="block text-xs text-[#DDA6AE] mb-1"
              >
                Heading
              </label>
              <input
                id="creator-card-heading"
                type="text"
                value={activeNote.heading}
                onChange={(e) => handleNoteChange('heading', e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-sm text-[#F6F0E8]"
              />
            </div>

            <div>
              <label
                htmlFor="creator-card-message"
                className="block text-xs text-[#DDA6AE] mb-1"
              >
                Message
              </label>
              <textarea
                id="creator-card-message"
                rows={4}
                value={activeNote.message}
                onChange={(e) => handleNoteChange('message', e.target.value)}
                className="w-full p-3.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-sm text-[#F6F0E8] leading-relaxed"
              />
            </div>

            {activeNote.type === 'image' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label
                    htmlFor="creator-art-plate"
                    className="block text-xs text-[#DDA6AE] mb-1"
                  >
                    Artwork Style
                  </label>
                  <select
                    id="creator-art-plate"
                    value={activeNote.artPlate || 'perspective_window'}
                    onChange={(e) =>
                      handleNoteChange('artPlate', e.target.value)
                    }
                    className="w-full min-h-[42px] px-3 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-xs text-[#F6F0E8]"
                  >
                    {ART_PLATE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="creator-photo-upload"
                    className="block text-xs text-[#DDA6AE] mb-1"
                  >
                    Or Upload Photo
                  </label>
                  <label
                    htmlFor="creator-photo-upload"
                    className="min-h-[42px] px-3 rounded-xl bg-[#1A0C12] border border-dashed border-[#C49A59]/50 text-xs text-[#EBCBC7] flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#4A1728]/30"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#C49A59]" />
                    <span>Upload Photo</span>
                    <input
                      id="creator-photo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Live Card Preview */}
          <div className="paper-surface rounded-[20px] p-5 stationery-shadow border border-[#C49A59]/45">
            {activeNote.type === 'image' && (
              <div className="p-2 rounded-[12px] bg-[#EBCBC7]/40 border border-[#C49A59]/30 mb-3">
                <EditorialArtPlate
                  plate={activeNote.artPlate}
                  customImageUrl={activeNote.customImageUrl}
                  alt={activeNote.heading}
                  className="w-full aspect-[4/2.6] rounded-[8px]"
                />
              </div>
            )}
            <h3 className="font-editorial text-2xl font-semibold text-[#4A1728]">
              {activeNote.heading}
            </h3>
            <div className="my-2 h-[1px] w-12 bg-[#C49A59]/50" />
            <p className="text-sm text-[#2B2022] whitespace-pre-line leading-relaxed">
              {activeNote.message}
            </p>
          </div>
        </div>
      </div>

      {/* STEP 3: FADING QUOTES BEHIND CARDS */}
      <div className="rounded-2xl bg-[#28141D]/90 border border-[#C49A59]/30 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-2xl text-[#F6F0E8]">
            3. Fading Quotes Behind Cards (Optional)
          </h2>
          <label
            htmlFor="creator-show-quotes"
            className="inline-flex items-center gap-2 text-xs text-[#DDA6AE] cursor-pointer"
          >
            <input
              id="creator-show-quotes"
              type="checkbox"
              checked={gift.showBackgroundQuotes}
              onChange={(e) =>
                onUpdateGift({
                  ...gift,
                  showBackgroundQuotes: e.target.checked,
                })
              }
              className="accent-[#C49A59] w-4 h-4"
            />
            <span>Show Quotes</span>
          </label>
        </div>

        <form onSubmit={handleAddReceiverQuote} className="flex gap-2">
          <label htmlFor="creator-new-quote" className="sr-only">
            Receiver Quote
          </label>
          <input
            id="creator-new-quote"
            type="text"
            value={newQuoteText}
            onChange={(e) => setNewQuoteText(e.target.value)}
            placeholder="Write a quote said by the receiver..."
            className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-sm text-[#F6F0E8]"
          />
          <button
            type="submit"
            className="min-h-[42px] px-4 rounded-xl bg-[#C49A59] text-[#28141D] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Quote</span>
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(gift.receiverQuotes || []).map((q, qIdx) => (
            <div
              key={qIdx}
              className="p-2.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/25 flex items-center justify-between gap-2"
            >
              <p className="font-editorial italic text-sm text-[#F6F0E8] truncate">
                {q}
              </p>
              <button
                type="button"
                onClick={() => handleDeleteQuote(qIdx)}
                aria-label="Remove quote"
                className="p-1 text-[#DDA6AE]/60 hover:text-white cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* STEP 4: FINAL LETTER */}
      <div className="rounded-2xl bg-[#28141D]/90 border border-[#C49A59]/30 p-6 space-y-4">
        <h2 className="font-editorial text-2xl text-[#F6F0E8]">
          4. Final Letter
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="creator-letter-salutation"
              className="block text-xs text-[#DDA6AE] mb-1"
            >
              Greeting Line
            </label>
            <input
              id="creator-letter-salutation"
              type="text"
              value={gift.letter.salutation}
              onChange={(e) =>
                onUpdateGift({
                  ...gift,
                  letter: { ...gift.letter, salutation: e.target.value },
                })
              }
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-sm text-[#F6F0E8]"
            />
          </div>

          <div>
            <label
              htmlFor="creator-letter-sender"
              className="block text-xs text-[#DDA6AE] mb-1"
            >
              Your Name (Signature)
            </label>
            <input
              id="creator-letter-sender"
              type="text"
              value={gift.letter.senderName}
              onChange={(e) =>
                onUpdateGift({
                  ...gift,
                  letter: { ...gift.letter, senderName: e.target.value },
                })
              }
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-sm text-[#F6F0E8]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="creator-letter-message"
            className="block text-xs text-[#DDA6AE] mb-1"
          >
            Letter Message
          </label>
          <textarea
            id="creator-letter-message"
            rows={6}
            value={gift.letter.paragraphs.join('\n\n')}
            onChange={(e) =>
              onUpdateGift({
                ...gift,
                letter: {
                  ...gift.letter,
                  paragraphs: e.target.value.split('\n\n'),
                },
              })
            }
            className="w-full p-3.5 rounded-xl bg-[#1A0C12] border border-[#C49A59]/35 text-sm text-[#F6F0E8] leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
};

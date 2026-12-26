/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { INITIAL_LIN_GIFT, GiftPackage } from './data/sentimentsData';
import {
  MidnightAtmosphere,
  WindGustSignal,
} from './components/MidnightAtmosphere';
import { HomeScreen } from './components/HomeScreen';
import { Screen01GiftOpening } from './components/Screen01GiftOpening';
import { NoteCardScreen } from './components/NoteCardScreen';
import { FinalLetterScreen } from './components/FinalLetterScreen';
import { CreatorStudio } from './components/CreatorStudio';
import { AdminPanel } from './components/AdminPanel';
import { ViolinMusicPlayer } from './components/ViolinMusicPlayer';
import { soundEngine } from './utils/soundEngine';
import {
  getSavedGifts,
  saveGiftPackage,
  deleteGiftPackage,
  getAuditLogs,
  logAppEvent,
  getReceiverReplies,
} from './utils/storageAndLogs';

type AppWorkspaceMode =
  | 'home'
  | 'recipient'
  | 'creator'
  | 'admin';

type RecipientStage = 'opening' | 'notes' | 'letter';

export default function App() {
  const [savedGifts, setSavedGifts] = useState<GiftPackage[]>(() =>
    getSavedGifts()
  );
  const [gift, setGift] = useState<GiftPackage>(
    () => getSavedGifts()[0] || INITIAL_LIN_GIFT
  );
  const [workspaceMode, setWorkspaceMode] =
    useState<AppWorkspaceMode>('home');
  const [recipientStage, setRecipientStage] =
    useState<RecipientStage>('opening');
  const [currentNoteIdx, setCurrentNoteIdx] = useState<number>(0);

  // Music ONLY plays after the receiver opens the gift
  const [musicPlaySignal, setMusicPlaySignal] = useState<number>(0);
  const [hasReceiverOpenedGift, setHasReceiverOpenedGift] =
    useState<boolean>(false);
  const [enteringNotesFromBox, setEnteringNotesFromBox] =
    useState<boolean>(false);

  // Atmosphere & Wind Gust States
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [snowfallEnabled, setSnowfallEnabled] = useState<boolean>(true);
  const [globalQuotesEnabled, setGlobalQuotesEnabled] = useState<boolean>(true);
  const [windSignal, setWindSignal] = useState<WindGustSignal | null>(null);

  // Internal Telemetry State
  const [auditLogs, setAuditLogs] = useState(() => getAuditLogs());
  const [receiverReplies, setReceiverReplies] = useState(() =>
    getReceiverReplies()
  );

  const refreshTelemetry = useCallback(() => {
    setAuditLogs(getAuditLogs());
    setReceiverReplies(getReceiverReplies());
  }, []);

  const currentNote = gift.notes[currentNoteIdx] || gift.notes[0];
  const upcomingNotes = gift.notes.slice(
    currentNoteIdx + 1,
    currentNoteIdx + 3
  );

  const handleTriggerWind = useCallback(
    (direction: 'left' | 'right', strength = 1.8) => {
      setWindSignal({
        direction,
        strength,
        timestamp: Date.now(),
      });
    },
    []
  );

  const handleSaveAndPublishGift = (giftToSave: GiftPackage) => {
    const updatedList = saveGiftPackage(giftToSave);
    setSavedGifts(updatedList);
    setGift(giftToSave);
    refreshTelemetry();
  };

  const handleDeleteGift = (giftId: string) => {
    const target = savedGifts.find((g) => g.id === giftId);
    const updatedList = deleteGiftPackage(giftId);
    setSavedGifts(updatedList);
    if (gift.id === giftId) {
      setGift(updatedList[0] || INITIAL_LIN_GIFT);
    }
    logAppEvent(
      'ADMIN_ACTION',
      'Admin',
      target?.pageName || 'global',
      `Deleted gift page "${target?.pageName || giftId}"`
    );
    refreshTelemetry();
  };

  const handleNextNote = useCallback(() => {
    if (currentNoteIdx + 1 < gift.notes.length) {
      const nextIdx = currentNoteIdx + 1;
      setCurrentNoteIdx(nextIdx);
      const nextCard = gift.notes[nextIdx];
      logAppEvent(
        'CARD_VIEWED',
        'Receiver',
        gift.pageName,
        `Viewed Card ${nextIdx + 1} of ${gift.notes.length}: "${
          nextCard?.heading || ''
        }"`
      );
      refreshTelemetry();
    } else {
      setRecipientStage('letter');
      logAppEvent(
        'CARD_VIEWED',
        'Receiver',
        gift.pageName,
        `Completed all ${gift.notes.length} cards and arrived at Final Letter`
      );
      refreshTelemetry();
    }
  }, [currentNoteIdx, gift, refreshTelemetry]);

  const handlePrevNote = useCallback(() => {
    if (currentNoteIdx > 0) {
      setCurrentNoteIdx((prev) => prev - 1);
    } else {
      setRecipientStage('opening');
    }
  }, [currentNoteIdx]);

  // Keyboard navigation in Recipient Flow
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (workspaceMode !== 'recipient' || recipientStage !== 'notes') return;
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        soundEngine.playCardTurn('next');
        handleTriggerWind('left', 1.8);
        handleNextNote();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        soundEngine.playCardTurn('prev');
        handleTriggerWind('right', 1.8);
        handlePrevNote();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    workspaceMode,
    recipientStage,
    handleNextNote,
    handlePrevNote,
    handleTriggerWind,
  ]);

  const jumpToStage = (stage: RecipientStage, noteIdx = 0) => {
    setWorkspaceMode('recipient');
    setRecipientStage(stage);
    setCurrentNoteIdx(noteIdx);
    setEnteringNotesFromBox(false);
    if (stage === 'notes' || stage === 'letter') {
      setHasReceiverOpenedGift(true);
    }
  };

  // Music player is ONLY active after the receiver has opened the gift box (never on the Homescreen)
  const showMusicControl =
    workspaceMode === 'recipient' &&
    hasReceiverOpenedGift &&
    (recipientStage === 'notes' || recipientStage === 'letter');

  return (
    <div className="min-h-screen w-full relative flex flex-col overflow-x-hidden selection:bg-[#C49A59]/30 selection:text-[#F6F0E8]">
      {/* Atmospheric Background with Snowfall, Swipe Wind Response & Fading Receiver Quotes */}
      <MidnightAtmosphere
        activeQuote={currentNote?.echoQuote}
        receiverQuotes={gift.receiverQuotes}
        showBackgroundQuotes={
          workspaceMode === 'recipient' &&
          globalQuotesEnabled &&
          gift.showBackgroundQuotes !== false
        }
        themeId={gift.themeId}
        stage={workspaceMode === 'recipient' ? recipientStage : 'home'}
        reducedMotion={reducedMotion}
        snowfallEnabled={snowfallEnabled}
        windSignal={windSignal}
      />

      {/* Minimal Top Bar only when inside Recipient Flow so user can return to Homescreen */}
      {workspaceMode === 'recipient' && (
        <header className="relative z-20 flex items-center justify-between px-5 sm:px-8 pt-4">
          <button
            type="button"
            onClick={() => {
              setHasReceiverOpenedGift(false);
              setWorkspaceMode('home');
            }}
            className="font-editorial text-lg font-semibold tracking-wider text-[#F6F0E8]/85 hover:text-[#F6F0E8] transition-colors cursor-pointer"
          >
            Sentiments
          </button>
        </header>
      )}

      {/* Main Application Stage */}
      <main className="flex-1 flex flex-col justify-center relative z-10">
        {workspaceMode === 'home' && (
          <HomeScreen
            savedGifts={savedGifts}
            onEnterSenderStudio={() => setWorkspaceMode('creator')}
            onReceiverAuthenticated={(matchedGift) => {
              setGift(matchedGift);
              setCurrentNoteIdx(0);
              setHasReceiverOpenedGift(false);
              setRecipientStage('opening');
              setWorkspaceMode('recipient');
              refreshTelemetry();
            }}
            onOpenSecretAdmin={() => {
              refreshTelemetry();
              setWorkspaceMode('admin');
            }}
            snowfallEnabled={snowfallEnabled}
            onToggleSnowfall={() => setSnowfallEnabled((prev) => !prev)}
            reducedMotion={reducedMotion}
            onToggleReducedMotion={() => setReducedMotion((prev) => !prev)}
            globalQuotesEnabled={globalQuotesEnabled}
            onToggleGlobalQuotes={() =>
              setGlobalQuotesEnabled((prev) => !prev)
            }
          />
        )}

        {workspaceMode === 'recipient' && (
          <>
            {recipientStage === 'opening' && (
              <Screen01GiftOpening
                gift={gift}
                onOpenGift={() => {
                  setHasReceiverOpenedGift(true);
                  setMusicPlaySignal((prev) => prev + 1);
                  setCurrentNoteIdx(0);
                  setEnteringNotesFromBox(true);
                  setRecipientStage('notes');
                  logAppEvent(
                    'GIFT_OPENED',
                    'Receiver',
                    gift.pageName,
                    `${gift.recipientName} opened their gift ("${gift.greetingTitle}")`
                  );
                  refreshTelemetry();
                }}
                reducedMotion={reducedMotion}
              />
            )}

            {recipientStage === 'notes' && (
              <NoteCardScreen
                note={currentNote}
                upcomingNotes={upcomingNotes}
                totalNotes={gift.notes.length}
                receiverQuotes={gift.receiverQuotes}
                showBackgroundQuotes={
                  globalQuotesEnabled && gift.showBackgroundQuotes !== false
                }
                themeId={gift.themeId}
                onBackToOpening={() => {
                  setEnteringNotesFromBox(false);
                  setRecipientStage('opening');
                }}
                onPrev={handlePrevNote}
                onNext={handleNextNote}
                onSelectNoteIndex={(idx) => {
                  setCurrentNoteIdx(idx);
                  logAppEvent(
                    'CARD_VIEWED',
                    'Receiver',
                    gift.pageName,
                    `Selected Card ${idx + 1} of ${gift.notes.length}`
                  );
                  refreshTelemetry();
                }}
                onWindGust={handleTriggerWind}
                reducedMotion={reducedMotion}
                enteringFromGiftBox={enteringNotesFromBox}
                onBoxEntranceComplete={() => setEnteringNotesFromBox(false)}
              />
            )}

            {recipientStage === 'letter' && (
              <FinalLetterScreen
                gift={gift}
                onBackToLastNote={() => {
                  setEnteringNotesFromBox(false);
                  setCurrentNoteIdx(gift.notes.length - 1);
                  setRecipientStage('notes');
                }}
                onRestartGift={() => {
                  setCurrentNoteIdx(0);
                  setRecipientStage('opening');
                }}
                onReplyRecorded={refreshTelemetry}
                reducedMotion={reducedMotion}
              />
            )}
          </>
        )}

        {workspaceMode === 'creator' && (
          <CreatorStudio
            gift={gift}
            allGifts={savedGifts}
            onSelectExistingGift={(selected) => setGift(selected)}
            onUpdateGift={(updated) => setGift(updated)}
            onSaveAndPublishGift={handleSaveAndPublishGift}
            onPreviewRecipientFlow={() => {
              setHasReceiverOpenedGift(false);
              jumpToStage('opening', 0);
            }}
            onBackToHome={() => setWorkspaceMode('home')}
          />
        )}

        {workspaceMode === 'admin' && (
          <AdminPanel
            logs={auditLogs}
            gifts={savedGifts}
            replies={receiverReplies}
            onRefreshLogs={(updated) => setAuditLogs(updated)}
            onDeleteGift={handleDeleteGift}
            onInspectGiftAsReceiver={(targetGift) => {
              setGift(targetGift);
              setHasReceiverOpenedGift(false);
              jumpToStage('opening', 0);
            }}
            onEditGiftAsSender={(targetGift) => {
              setGift(targetGift);
              setWorkspaceMode('creator');
            }}
            onCloseAdmin={() => setWorkspaceMode('home')}
          />
        )}
      </main>

      {/* Minimal Play / Stop Music Button: ONLY rendered after the receiver opens the gift */}
      {showMusicControl && (
        <ViolinMusicPlayer
          youtubeId={gift.preferredYoutubeId || 'jdqcB_lKS1A'}
          musicTitle={
            gift.preferredMusicTitle || 'The Last of Her Kind by Peter Gundry'
          }
          playSignal={musicPlaySignal}
        />
      )}
    </div>
  );
}

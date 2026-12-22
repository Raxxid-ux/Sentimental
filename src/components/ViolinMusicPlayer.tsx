import React, { useState, useEffect, useRef } from 'react';
import { Play, Square } from 'lucide-react';
import { logAppEvent } from '../utils/storageAndLogs';

interface ViolinMusicPlayerProps {
  youtubeId?: string;
  musicTitle?: string;
  playSignal: number; // Increments when user opens the gift box so music starts automatically
}

export const ViolinMusicPlayer: React.FC<ViolinMusicPlayerProps> = ({
  youtubeId = 'jdqcB_lKS1A',
  musicTitle = 'The Last of Her Kind by Peter Gundry',
  playSignal,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [iframeReady, setIframeReady] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const sendYouTubeCommand = (func: string, args: unknown[] = []) => {
    if (!iframeRef.current || !iframeRef.current.contentWindow) return;
    iframeRef.current.contentWindow.postMessage(
      JSON.stringify({
        event: 'command',
        func,
        args,
      }),
      '*'
    );
  };

  // Automatically start playing when the gift box is opened (playSignal > 0)
  useEffect(() => {
    if (playSignal > 0) {
      setIsPlaying(true);
      const startPlayback = () => {
        sendYouTubeCommand('unMute');
        sendYouTubeCommand('setVolume', [55]);
        sendYouTubeCommand('playVideo');
      };
      startPlayback();
      const retryTimer = window.setTimeout(startPlayback, 650);
      return () => clearTimeout(retryTimer);
    }
  }, [playSignal, youtubeId, iframeReady]);

  const handleTogglePlayStop = () => {
    const nextState = !isPlaying;
    setIsPlaying(nextState);

    if (nextState) {
      sendYouTubeCommand('unMute');
      sendYouTubeCommand('setVolume', [55]);
      sendYouTubeCommand('playVideo');
    } else {
      sendYouTubeCommand('pauseVideo');
    }

    logAppEvent(
      'MUSIC_PLAYER',
      'Visitor',
      'global',
      `${nextState ? 'Played' : 'Stopped'} background music: ${musicTitle}`,
      `YouTube ID: ${youtubeId}`
    );
  };

  return (
    <div className="fixed top-3 right-4 sm:top-auto sm:right-auto sm:bottom-3 sm:left-3 z-40">
      {/* Hidden YouTube Stream Engine */}
      <div
        className="w-px h-px overflow-hidden opacity-0 pointer-events-none fixed -left-96 -bottom-96"
        aria-hidden="true"
      >
        <iframe
          ref={iframeRef}
          width="200"
          height="120"
          onLoad={() => setIframeReady(true)}
          src={`https://www.youtube.com/embed/${youtubeId}?enablejsapi=1&loop=1&playlist=${youtubeId}&rel=0&modestbranding=1&playsinline=1`}
          title={musicTitle}
          allow="autoplay; encrypted-media"
        />
      </div>

      {/* Minimal, Single Play / Stop Button Only */}
      <button
        type="button"
        onClick={handleTogglePlayStop}
        aria-label={isPlaying ? 'Stop music' : 'Play music'}
        title={isPlaying ? `Stop (${musicTitle})` : `Play (${musicTitle})`}
        className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#190B11]/85 hover:bg-[#28141D] backdrop-blur-md border border-[#C49A59]/35 text-[#F6F0E8] text-xs font-medium flex items-center gap-2 shadow-lg transition-all cursor-pointer"
      >
        {isPlaying ? (
          <>
            <Square className="w-3 h-3 fill-[#C49A59] text-[#C49A59]" />
            <span>Stop</span>
          </>
        ) : (
          <>
            <Play className="w-3 h-3 fill-[#C49A59] text-[#C49A59]" />
            <span>Play</span>
          </>
        )}
      </button>
    </div>
  );
};

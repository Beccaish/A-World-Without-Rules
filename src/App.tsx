import {
  AlertCircle,
  BookMarked,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudDownload,
  Headphones,
  Loader2,
  Pause,
  Play,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Book3D, requestBookFlip} from './components/Book3D';
import {OfflineManagerModal} from './components/OfflineManagerModal';
import {BOOK_SPREADS, BookPage, CHAPTER_INDEX} from './data/bookContent';
import {
  clearOfflineVoiceCache,
  downloadBookForOffline,
  getAllBookImages,
  getAllNarratablePages,
  getOfflineSnapshotStatus,
  OfflineProgress,
} from './utils/offlineStore';
import {
  getNarratablePagesForSpread,
  useNarration,
  VoiceId,
} from './utils/useNarration';
import {useOnlineStatus} from './utils/useOnlineStatus';
import {usePWAInstall} from './utils/usePWAInstall';

export default function App() {
  const [spreadIndex, setSpreadIndex] = useState(0);
  const voice: VoiceId = 'warm';
  const [autoTurn, setAutoTurn] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [offlineModalOpen, setOfflineModalOpen] = useState(false);
  const [dismissedError, setDismissedError] = useState<string | null>(null);

  const isOnline = useOnlineStatus();
  const {isInstallable, isInstalled, install} = usePWAInstall();
  const [isDownloadingOffline, setIsDownloadingOffline] = useState(false);
  const downloadAbortRef = useRef<AbortController | null>(null);
  const [offlineProgress, setOfflineProgress] = useState<OfflineProgress>(() => ({
    phase: 'idle',
    bookCachedCount: 0,
    bookTotalCount: getAllBookImages().length,
    voiceCachedCount: 0,
    voiceTotalCount: getAllNarratablePages().length,
  }));

  const refreshOfflineStatus = useCallback(async () => {
    const snap = await getOfflineSnapshotStatus(voice);
    setOfflineProgress((prev) => ({
      ...prev,
      bookCachedCount: snap.bookCachedCount,
      bookTotalCount: snap.bookTotalCount,
      voiceCachedCount: snap.voiceCachedCount,
      voiceTotalCount: snap.voiceTotalCount,
    }));
  }, [voice]);

  useEffect(() => {
    void refreshOfflineStatus();
  }, [refreshOfflineStatus, offlineModalOpen]);

  const handleStartOfflineDownload = useCallback(async () => {
    if (isDownloadingOffline) return;
    downloadAbortRef.current?.abort();
    const controller = new AbortController();
    downloadAbortRef.current = controller;
    setIsDownloadingOffline(true);

    try {
      await downloadBookForOffline({
        voice,
        signal: controller.signal,
        onProgress: (p) => setOfflineProgress(p),
      });
    } finally {
      setIsDownloadingOffline(false);
      await refreshOfflineStatus();
    }
  }, [isDownloadingOffline, refreshOfflineStatus, voice]);

  const handleCancelOfflineDownload = useCallback(() => {
    downloadAbortRef.current?.abort();
    setIsDownloadingOffline(false);
  }, []);

  const handleClearOfflineAudio = useCallback(async () => {
    await clearOfflineVoiceCache();
    await refreshOfflineStatus();
  }, [refreshOfflineStatus]);

  const autoReadPendingSpreadRef = useRef<number | null>(null);
  const spreadIndexRef = useRef(spreadIndex);
  spreadIndexRef.current = spreadIndex;

  const autoTurnRef = useRef(autoTurn);
  autoTurnRef.current = autoTurn;

  const currentSpread = BOOK_SPREADS[spreadIndex];

  const primaryNarratablePage = useMemo(() => {
    const pages = getNarratablePagesForSpread(spreadIndex);
    return pages[0] ?? null;
  }, [spreadIndex]);

  const handlePageFinished = useCallback((finishedPageId: string) => {
    if (!autoTurnRef.current) return;
    const idx = spreadIndexRef.current;
    const pages = getNarratablePagesForSpread(idx);
    const finishedPos = pages.findIndex((p) => p.id === finishedPageId);

    // If there is another narratable page on the same spread (e.g. left -> right), read it next
    if (finishedPos !== -1 && finishedPos + 1 < pages.length) {
      const nextOnSpread = pages[finishedPos + 1];
      setTimeout(() => {
        void playPageRef.current?.(nextOnSpread);
      }, 450);
      return;
    }

    // Otherwise advance to the next spread with a natural pause
    if (idx + 1 < BOOK_SPREADS.length) {
      const nextIdx = idx + 1;
      autoReadPendingSpreadRef.current = nextIdx;
      setTimeout(() => {
        requestBookFlip('next', nextIdx);
      }, 650);
    }
  }, []);

  const {
    status,
    error,
    progress,
    activePageId,
    activeLineIndex,
    activeCue,
    reachedCues,
    togglePlay,
    playPage,
    stop,
    seekToLine,
  } = useNarration({
    voice,
    onPageFinished: handlePageFinished,
  });

  const playPageRef = useRef(playPage);
  playPageRef.current = playPage;

  // Clear error dismissal when a new error arrives
  useEffect(() => {
    if (error) setDismissedError(null);
  }, [error]);

  // When spread finishes turning via auto-turn, start reading the newly arrived spread
  const handleSpreadChange = useCallback(
    (nextIndex: number) => {
      setSpreadIndex(nextIndex);

      if (autoReadPendingSpreadRef.current === nextIndex) {
        autoReadPendingSpreadRef.current = null;
        const nextPages = getNarratablePagesForSpread(nextIndex);
        if (nextPages[0]) {
          setTimeout(() => {
            void playPage(nextPages[0]);
          }, 340);
        } else {
          stop();
        }
      } else {
        stop();
      }
    },
    [playPage, stop]
  );

  const handlePrimaryNarrate = () => {
    if (!primaryNarratablePage) return;
    // Clicking Read Story Aloud always turns on automatic reading & page turning
    setAutoTurn(true);
    autoTurnRef.current = true;

    if (activePageId) {
      const currentPages = getNarratablePagesForSpread(spreadIndex);
      const activeOnSpread =
        currentPages.find((p) => p.id === activePageId) ?? primaryNarratablePage;
      togglePlay(activeOnSpread);
    } else {
      togglePlay(primaryNarratablePage);
    }
  };

  const handleReadSpecificPage = useCallback(
    (page: BookPage) => {
      setAutoTurn(true);
      autoTurnRef.current = true;
      autoReadPendingSpreadRef.current = null;
      togglePlay(page);
    },
    [togglePlay]
  );

  const handleLineClick = useCallback(
    (page: BookPage, lineIndex: number) => {
      autoReadPendingSpreadRef.current = null;
      seekToLine(page, lineIndex);
    },
    [seekToLine]
  );

  const isSpeaking = status === 'playing';
  const isLoadingAudio = status === 'loading';

  return (
    <div className="reading-desk-bg relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden text-amber-50">
      {/* Subtle Top Controls Bar */}
      <header className="relative z-30 mx-auto flex w-full max-w-[1160px] flex-wrap items-center justify-between gap-3 px-4 pt-3.5 pb-2 sm:px-6">
        <div className="flex items-baseline gap-3">
          <h1 className="font-display text-base sm:text-lg font-semibold tracking-tight text-amber-50/95">
            A World Without Rules
          </h1>
          <span className="hidden sm:inline font-serif text-xs italic text-amber-200/60">
            by R.M. Isherwood
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">

          {/* Auto-Turn Toggle */}
          <button
            type="button"
            onClick={() => setAutoTurn((v) => !v)}
            aria-pressed={autoTurn}
            title="Automatically turn pages as the story is read"
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              autoTurn
                ? 'border-amber-300/35 bg-amber-300/15 text-amber-100'
                : 'border-amber-100/15 bg-black/25 text-amber-100/60 hover:text-amber-50'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Auto-Turn
          </button>

          {/* Paper Turn Sound Toggle */}
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? 'Mute page turn sound' : 'Enable page turn sound'}
            title={soundEnabled ? 'Page turn sound on' : 'Page turn sound muted'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-amber-100/15 bg-black/25 text-amber-100/75 transition-colors hover:bg-black/40 hover:text-amber-50"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 opacity-60" />
            )}
          </button>

          {/* Direct Install Button when Chromium/Android install prompt is ready */}
          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={() => void install()}
              title="Install storybook app for offline use"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-300/35 bg-amber-300/15 px-3 text-xs font-medium text-amber-100 transition-colors hover:bg-amber-300/25"
            >
              <Smartphone className="h-3.5 w-3.5 text-amber-300" />
              <span>Install App</span>
            </button>
          )}

          {/* Offline Download & Storage Trigger */}
          <button
            type="button"
            onClick={() => setOfflineModalOpen(true)}
            title="Download storybook, activities & voice for offline use"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-100/20 bg-black/30 px-2.5 sm:px-3 text-xs font-medium text-amber-50 transition-colors hover:bg-black/50"
          >
            {isDownloadingOffline ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-300" />
            ) : offlineProgress.voiceTotalCount > 0 &&
              offlineProgress.voiceCachedCount >=
                offlineProgress.voiceTotalCount ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <CloudDownload className="h-3.5 w-3.5 text-amber-300" />
            )}
            <span className="hidden sm:inline">
              {isDownloadingOffline ? 'Saving…' : 'Offline'}
            </span>
          </button>

          {/* Chapters Drawer Trigger */}
          <button
            type="button"
            onClick={() => setChaptersOpen((o) => !o)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-100/20 bg-black/30 px-3 text-xs font-medium text-amber-50 transition-colors hover:bg-black/50"
          >
            <BookMarked className="h-3.5 w-3.5 text-amber-300" />
            <span>Chapters</span>
          </button>
        </div>
      </header>

      {/* Chapters Index Drawer */}
      <AnimatePresence>
        {chaptersOpen && (
          <>
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              onClick={() => setChaptersOpen(false)}
              className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{opacity: 0, x: 24}}
              animate={{opacity: 1, x: 0}}
              exit={{opacity: 0, x: 24}}
              transition={{type: 'spring', stiffness: 260, damping: 26}}
              className="fixed right-4 top-16 bottom-20 z-50 flex w-80 max-w-[90vw] flex-col overflow-hidden rounded-2xl border border-amber-100/15 bg-[#231b17]/95 shadow-2xl backdrop-blur-md"
            >
              <div className="flex items-center justify-between border-b border-amber-100/10 px-4 py-3">
                <span className="font-display text-sm font-semibold text-amber-50">
                  Table of Contents
                </span>
                <button
                  type="button"
                  onClick={() => setChaptersOpen(false)}
                  aria-label="Close chapters"
                  className="rounded-lg p-1.5 text-amber-100/60 hover:bg-white/10 hover:text-amber-50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="no-scrollbar flex-1 overflow-y-auto p-2 space-y-0.5">
                {CHAPTER_INDEX.map((item) => {
                  const isCurrent =
                    spreadIndex === item.spreadIndex ||
                    (item.spreadIndex >= 3 &&
                      item.spreadIndex < 25 &&
                      spreadIndex === item.spreadIndex + 1);
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setChaptersOpen(false);
                        autoReadPendingSpreadRef.current = null;
                        stop();
                        if (item.spreadIndex !== spreadIndex) {
                          requestBookFlip(
                            item.spreadIndex > spreadIndex ? 'next' : 'prev',
                            item.spreadIndex
                          );
                        }
                      }}
                      className={`flex w-full flex-col rounded-xl px-3 py-2 text-left transition-colors ${
                        isCurrent
                          ? 'bg-amber-200/15 text-amber-50'
                          : 'text-amber-100/75 hover:bg-white/5 hover:text-amber-50'
                      }`}
                    >
                      <span className="font-serif text-sm font-medium">
                        {item.title}
                      </span>
                      <span className="font-sans text-[11px] text-amber-200/55">
                        {item.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Error Toast (Never silently hides API failures) */}
      <AnimatePresence>
        {error && dismissedError !== error && (
          <motion.div
            initial={{opacity: 0, y: -12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: -12}}
            className="mx-auto mb-1 z-30 flex max-w-lg items-center gap-2.5 rounded-xl border border-rose-400/35 bg-rose-950/85 px-4 py-2 text-xs text-rose-100 shadow-lg backdrop-blur-md"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
            <span className="flex-1">{error}</span>
            <button
              type="button"
              onClick={() => setDismissedError(error)}
              aria-label="Dismiss error"
              className="rounded p-1 hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main 3D Storybook Stage */}
      <main className="relative z-10 flex flex-1 items-center justify-center py-2 sm:py-3">
        <Book3D
          spreadIndex={spreadIndex}
          onSpreadChange={handleSpreadChange}
          soundEnabled={soundEnabled}
          activePageId={activePageId}
          activeLineIndex={activeLineIndex}
          activeCue={activeCue}
          reachedCues={reachedCues}
          isSpeaking={isSpeaking}
          onReadPage={handleReadSpecificPage}
          onLineClick={handleLineClick}
        />
      </main>

      {/* Bottom Reading & Page-Turn Bar */}
      <footer className="relative z-30 mx-auto flex w-full max-w-[920px] flex-col items-center gap-2 px-4 pb-4 pt-1">
        <div className="flex w-full items-center justify-between gap-2 rounded-2xl border border-amber-100/15 bg-black/35 px-3 py-2 shadow-xl backdrop-blur-md sm:px-4">
          {/* Previous Page */}
          <button
            type="button"
            disabled={spreadIndex === 0}
            onClick={() => {
              autoReadPendingSpreadRef.current = null;
              requestBookFlip('prev');
            }}
            aria-label="Previous spread"
            className="inline-flex h-10 items-center gap-1 rounded-xl px-3 text-xs font-medium text-amber-100/85 transition-colors hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          {/* Center Narration Control + Spread Title */}
          <div className="flex flex-1 items-center justify-center gap-3 min-w-0">
            <button
              type="button"
              disabled={!primaryNarratablePage || isLoadingAudio}
              onClick={handlePrimaryNarrate}
              className="relative inline-flex h-10 items-center gap-2 overflow-hidden rounded-xl border border-amber-200/30 bg-amber-100/90 px-4 text-xs font-semibold text-stone-900 shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
            >
              {isLoadingAudio ? (
                <Loader2 className="h-4 w-4 animate-spin text-stone-800" />
              ) : isSpeaking ? (
                <Pause className="h-4 w-4 fill-stone-900 text-stone-900" />
              ) : (
                <Play className="h-4 w-4 fill-stone-900 text-stone-900" />
              )}
              <span>
                {isLoadingAudio
                  ? 'Preparing Voice...'
                  : isSpeaking
                    ? 'Pause Reading'
                    : status === 'paused'
                      ? 'Resume Reading'
                      : 'Read Story Aloud'}
              </span>
              {/* Subtle audio progress bar */}
              {(isSpeaking || status === 'paused') && (
                <span
                  className="absolute bottom-0 left-0 h-0.5 bg-amber-700 transition-all duration-150"
                  style={{width: `${Math.round(progress * 100)}%`}}
                />
              )}
            </button>

            <div className="hidden md:flex flex-col min-w-0">
              <span className="truncate font-serif text-xs text-amber-50/90">
                {currentSpread.label}
              </span>
              <span className="flex items-center gap-1.5 font-sans text-[11px] tabular-nums text-amber-200/55">
                <Headphones className="h-3 w-3" />
                Spread {spreadIndex + 1} of {BOOK_SPREADS.length}
              </span>
            </div>
          </div>

          {/* Next Page */}
          <button
            type="button"
            disabled={spreadIndex === BOOK_SPREADS.length - 1}
            onClick={() => {
              autoReadPendingSpreadRef.current = null;
              requestBookFlip('next');
            }}
            aria-label="Next spread"
            className="inline-flex h-10 items-center gap-1 rounded-xl px-3 text-xs font-medium text-amber-100/85 transition-colors hover:bg-white/10 disabled:pointer-events-none disabled:opacity-30"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <p className="text-center font-sans text-[11px] text-amber-100/45">
          Drag or click any page edge to flip · Move cursor across illustrations for depth parallax · Click any line to hear it read
        </p>
      </footer>

      {/* Offline Connectivity Indicator */}
      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl border border-amber-400/35 bg-[#2a1f19]/95 px-3 py-1.5 text-xs font-medium text-amber-100 shadow-lg backdrop-blur-md">
          <WifiOff className="h-3.5 w-3.5 text-amber-300" />
          <span>Offline Mode — Saved book, activities &amp; voice active</span>
        </div>
      )}

      {/* Offline Download & App Install Modal */}
      <OfflineManagerModal
        open={offlineModalOpen}
        onClose={() => setOfflineModalOpen(false)}
        isOnline={isOnline}
        offlineProgress={offlineProgress}
        isDownloading={isDownloadingOffline}
        onStartDownload={() => void handleStartOfflineDownload()}
        onCancelDownload={handleCancelOfflineDownload}
        onClearAudio={() => void handleClearOfflineAudio()}
      />
    </div>
  );
}

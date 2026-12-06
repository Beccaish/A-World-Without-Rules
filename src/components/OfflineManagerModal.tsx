import {
  CheckCircle2,
  CloudDownload,
  Download,
  Loader2,
  Palette,
  Smartphone,
  Trash2,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';
import {useEffect, useState} from 'react';
import {OfflineProgress} from '../utils/offlineStore';
import {usePWAInstall} from '../utils/usePWAInstall';

interface OfflineManagerModalProps {
  open: boolean;
  onClose: () => void;
  isOnline: boolean;
  offlineProgress: OfflineProgress;
  isDownloading: boolean;
  onStartDownload: () => void;
  onCancelDownload: () => void;
  onClearAudio: () => void;
}

export function OfflineManagerModal({
  open,
  onClose,
  isOnline,
  offlineProgress,
  isDownloading,
  onStartDownload,
  onCancelDownload,
  onClearAudio,
}: OfflineManagerModalProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!open) setShowIOSGuide(false);
  }, [open]);

  const bookPct =
    offlineProgress.bookTotalCount > 0
      ? Math.round(
          (offlineProgress.bookCachedCount / offlineProgress.bookTotalCount) *
            100
        )
      : 0;
  const voicePct =
    offlineProgress.voiceTotalCount > 0
      ? Math.round(
          (offlineProgress.voiceCachedCount / offlineProgress.voiceTotalCount) *
            100
        )
      : 0;

  const isFullyDownloaded =
    offlineProgress.bookTotalCount > 0 &&
    offlineProgress.bookCachedCount >= offlineProgress.bookTotalCount &&
    offlineProgress.voiceTotalCount > 0 &&
    offlineProgress.voiceCachedCount >= offlineProgress.voiceTotalCount;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{opacity: 0, scale: 0.96, y: 12}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={{opacity: 0, scale: 0.96, y: 12}}
            transition={{type: 'spring', stiffness: 260, damping: 24}}
            role="dialog"
            aria-modal="true"
            aria-label="Offline Reading & App Install"
            className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-amber-100/20 bg-[#231b17] text-amber-50 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-amber-100/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <CloudDownload className="h-5 w-5 text-amber-300" />
                <div>
                  <h2 className="font-display text-base font-semibold text-amber-50">
                    Read &amp; Create Offline
                  </h2>
                  <p className="font-sans text-[11px] text-amber-200/65">
                    {isOnline
                      ? 'Save the storybook, illustrations & voice to use anywhere'
                      : 'You are offline — saved pages & activities remain ready'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close offline panel"
                className="rounded-lg p-1.5 text-amber-100/60 hover:bg-white/10 hover:text-amber-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {!isOnline && (
                <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-100">
                  <WifiOff className="h-4 w-4 shrink-0 text-amber-300" />
                  <span>
                    Offline Mode active. Activity drawings save locally on this
                    device.
                  </span>
                </div>
              )}

              {/* Book & Activity Pages Offline Card */}
              <div className="rounded-xl border border-amber-100/10 bg-black/25 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-50">
                    <Palette className="h-4 w-4 text-emerald-300" />
                    <span>Storybook, Artwork &amp; 11 Activities</span>
                  </div>
                  <span className="font-sans text-[11px] tabular-nums text-amber-200/75">
                    {offlineProgress.bookCachedCount}/
                    {offlineProgress.bookTotalCount} scenes
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                    style={{width: `${bookPct}%`}}
                  />
                </div>
                <p className="font-sans text-[11px] leading-relaxed text-amber-100/60">
                  All 11 drawing &amp; sticker activity studios work offline and
                  save your creations directly on this device.
                </p>
              </div>

              {/* Voice Narration Offline Card */}
              <div className="rounded-xl border border-amber-100/10 bg-black/25 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-50">
                    <Volume2 className="h-4 w-4 text-amber-300" />
                    <span>Storyteller Voice Narration</span>
                  </div>
                  <span className="font-sans text-[11px] tabular-nums text-amber-200/75">
                    {offlineProgress.voiceCachedCount}/
                    {offlineProgress.voiceTotalCount} pages
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-300"
                    style={{width: `${voicePct}%`}}
                  />
                </div>
                <p className="font-sans text-[11px] leading-relaxed text-amber-100/60">
                  {offlineProgress.currentLabel && isDownloading
                    ? offlineProgress.currentLabel
                    : offlineProgress.message ||
                      'Saved pages play the warm storyteller voice offline. Any unsaved pages fall back to your device voice automatically.'}
                </p>
              </div>

              {/* Primary Download Action */}
              <div className="flex items-center gap-2">
                {isDownloading ? (
                  <button
                    type="button"
                    onClick={onCancelDownload}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-200/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-amber-50 hover:bg-white/15"
                  >
                    <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
                    Stop Downloading
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!isOnline && isFullyDownloaded}
                    onClick={onStartDownload}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-200/35 bg-amber-100 px-4 py-2.5 text-xs font-semibold text-stone-900 shadow-sm transition-transform hover:scale-[1.01] disabled:opacity-50"
                  >
                    {isFullyDownloaded ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        Saved for Offline (Refresh)
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        Download Book &amp; Voice Offline
                      </>
                    )}
                  </button>
                )}

                {offlineProgress.voiceCachedCount > 0 && !isDownloading && (
                  <button
                    type="button"
                    onClick={onClearAudio}
                    title="Clear downloaded offline voice cache"
                    aria-label="Clear downloaded offline voice cache"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-100/15 bg-black/25 text-amber-100/70 hover:bg-rose-950/60 hover:text-rose-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Install App as Standalone PWA (hidden when already installed) */}
              {!isInstalled && (isInstallable || isIOS) && (
                <div className="border-t border-amber-100/10 pt-3.5">
                  {isInstallable ? (
                    <button
                      type="button"
                      onClick={() => void install()}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/35 bg-amber-300/15 px-4 py-2.5 text-xs font-semibold text-amber-100 hover:bg-amber-300/25"
                    >
                      <Smartphone className="h-4 w-4 text-amber-300" />
                      Install Storybook App to Home Screen
                    </button>
                  ) : (
                    isIOS && (
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => setShowIOSGuide((v) => !v)}
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-xs font-medium text-amber-100 hover:bg-amber-300/20"
                        >
                          <Smartphone className="h-4 w-4 text-amber-300" />
                          Install on iPhone / iPad
                        </button>
                        {showIOSGuide && (
                          <p className="rounded-xl bg-black/30 p-3 font-sans text-[11px] leading-relaxed text-amber-100/80">
                            1. Tap the <strong>Share</strong> icon in Safari.
                            <br />
                            2. Scroll down and tap{' '}
                            <strong>Add to Home Screen</strong> so the storybook
                            opens full-screen offline.
                          </p>
                        )}
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

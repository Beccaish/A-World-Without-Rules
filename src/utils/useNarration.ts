import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {BOOK_SPREADS, BookPage, StoryLine} from '../data/bookContent';
import {getCachedVoiceBlob, saveVoiceBlob} from './offlineStore';

export type NarrationStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
export type VoiceId = 'warm' | 'cozy';

interface NarrationResult {
  status: NarrationStatus;
  error: string | null;
  progress: number;
  activePageId: string | null;
  activeLineIndex: number;
  activeCue: string | null;
  reachedCues: Set<string>;
  togglePlay: (page: BookPage) => void;
  playPage: (page: BookPage) => void;
  pause: () => void;
  stop: () => void;
  seekToLine: (page: BookPage, lineIndex: number) => void;
  prefetchSpread: (spreadIndex: number) => void;
}

function estimateLineWeights(title: string | undefined, lines: StoryLine[]) {
  const titleWeight = title ? Math.max(12, title.length * 1.15 + 14) : 0;
  const lineWeights = lines.map((line) => {
    const punctPause = (line.text.match(/[.!?—]/g)?.length ?? 0) * 10;
    const breakPause = line.paragraphBreak ? 8 : 0;
    return Math.max(14, line.text.length + punctPause + breakPause);
  });
  const totalWeight =
    titleWeight + lineWeights.reduce((acc, w) => acc + w, 0);

  let cursor = titleWeight;
  const ranges = lineWeights.map((w) => {
    const start = cursor / totalWeight;
    cursor += w;
    const end = cursor / totalWeight;
    return {start, end};
  });

  return {titleEndRatio: titleWeight / totalWeight, ranges};
}

export function getNarratablePagesForSpread(spreadIndex: number): BookPage[] {
  const spread = BOOK_SPREADS[spreadIndex];
  if (!spread) return [];
  const pages: BookPage[] = [];
  if (spread.left?.narrationText) pages.push(spread.left);
  if (spread.right?.narrationText) pages.push(spread.right);
  return pages;
}

function pickGentleDeviceVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const preferredNames = [
    'Samantha',
    'Karen',
    'Moira',
    'Tessa',
    'Serena',
    'Victoria',
    'Google UK English Female',
    'Microsoft Aria',
    'Microsoft Jenny',
    'Natural',
  ];
  for (const name of preferredNames) {
    const match = voices.find(
      (v) => v.lang.startsWith('en') && v.name.includes(name)
    );
    if (match) return match;
  }
  return voices.find((v) => v.lang.startsWith('en')) ?? voices[0] ?? null;
}

export function useNarration({
  voice,
  onPageFinished,
}: {
  voice: VoiceId;
  onPageFinished?: (finishedPageId: string) => void;
}): NarrationResult {
  const [status, setStatus] = useState<NarrationStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [activePage, setActivePage] = useState<BookPage | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechActiveRef = useRef(false);
  const speechBaseOffsetRef = useRef(0);
  const speechTimerRef = useRef<number | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());
  const inflightRef = useRef<Map<string, Promise<string>>>(new Map());
  const rafRef = useRef<number | null>(null);
  const playSeqRef = useRef(0);
  const onFinishedRef = useRef(onPageFinished);
  onFinishedRef.current = onPageFinished;

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (speechTimerRef.current !== null) {
      window.clearInterval(speechTimerRef.current);
      speechTimerRef.current = null;
    }
  }, []);

  const stopSpeechEngine = useCallback(() => {
    speechActiveRef.current = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech cancel issues
      }
    }
  }, []);

  const fetchAudioUrl = useCallback(
    async (page: BookPage): Promise<string> => {
      if (!page.narrationText) {
        throw new Error('This page has no narration text.');
      }
      const key = `${voice}:${page.id}:${page.narrationText}`;
      const cached = cacheRef.current.get(key);
      if (cached) return cached;

      const existing = inflightRef.current.get(key);
      if (existing) return existing;

      const promise = (async () => {
        // 1. Persistent Offline Cache API (downloaded or previously heard pages)
        const offlineBlob = await getCachedVoiceBlob(voice, page.id);
        if (offlineBlob) {
          const url = URL.createObjectURL(offlineBlob);
          cacheRef.current.set(key, url);
          return url;
        }

        // 2. Pre-baked MP3 bundled directly inside the app
        const bundledPath = `${import.meta.env.BASE_URL}assets/audio/${voice}/${page.id}.mp3`;
        try {
          const localRes = await fetch(bundledPath);
          const contentType = localRes.headers.get('content-type') ?? '';
          if (localRes.ok && contentType.startsWith('audio/')) {
            const blob = await localRes.blob();
            void saveVoiceBlob(voice, page.id, blob);
            const url = URL.createObjectURL(blob);
            cacheRef.current.set(key, url);
            return url;
          }
        } catch {
          // Fall through to live TTS endpoint
        }

        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          throw new Error('OFFLINE_NO_CACHED_VOICE');
        }

        // 3. Live server-side TTS fallback (saves persistently to offline cache)
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({text: page.narrationText, voice}),
        });

        if (!res.ok) {
          if (res.status === 404 || res.status === 405) {
            throw new Error('OFFLINE_NO_CACHED_VOICE');
          }
          let message = 'Could not load voice narration.';
          try {
            const payload = (await res.json()) as {error?: string};
            if (payload?.error) message = payload.error;
          } catch {
            // Keep default message
          }
          throw new Error(message);
        }

        const blob = await res.blob();
        void saveVoiceBlob(voice, page.id, blob);
        const url = URL.createObjectURL(blob);
        cacheRef.current.set(key, url);
        return url;
      })();

      inflightRef.current.set(key, promise);
      try {
        return await promise;
      } finally {
        inflightRef.current.delete(key);
      }
    },
    [voice]
  );

  const startProgressLoop = useCallback(() => {
    stopRaf();
    const tick = () => {
      const audio = audioRef.current;
      if (audio && !audio.paused && audio.duration > 0) {
        setProgress(Math.min(1, audio.currentTime / audio.duration));
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [stopRaf]);

  const stop = useCallback(() => {
    playSeqRef.current += 1;
    stopRaf();
    stopSpeechEngine();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setStatus('idle');
    setProgress(0);
    setActivePage(null);
  }, [stopRaf, stopSpeechEngine]);

  const pause = useCallback(() => {
    stopRaf();
    if (
      speechActiveRef.current &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // Ignore
      }
      setStatus('paused');
      return;
    }
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setStatus('paused');
    }
  }, [stopRaf]);

  const playWithOfflineDeviceVoice = useCallback(
    (page: BookPage, seq: number, startRatio = 0) => {
      if (
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        !page.narrationText
      ) {
        setError(
          'This page is not downloaded yet. Connect once or tap Offline to download all voices.'
        );
        setStatus('error');
        return;
      }

      stopSpeechEngine();
      const fullText = page.narrationText;
      const sliceIdx = Math.max(
        0,
        Math.min(fullText.length - 1, Math.floor(startRatio * fullText.length))
      );
      const spokenText = startRatio > 0 ? fullText.slice(sliceIdx) : fullText;

      const utterance = new SpeechSynthesisUtterance(spokenText);
      const chosen = pickGentleDeviceVoice();
      if (chosen) utterance.voice = chosen;
      utterance.rate = 0.91;
      utterance.pitch = 1.03;

      speechActiveRef.current = true;
      speechBaseOffsetRef.current = startRatio;

      const estimatedDurationMs = Math.max(2500, spokenText.length * 68);
      const startTime = performance.now();

      utterance.onboundary = (e) => {
        if (seq !== playSeqRef.current || !speechActiveRef.current) return;
        const localRatio = Math.min(
          1,
          (e.charIndex ?? 0) / Math.max(1, spokenText.length)
        );
        setProgress(
          Math.min(1, startRatio + localRatio * (1 - startRatio))
        );
      };

      utterance.onend = () => {
        if (seq !== playSeqRef.current || !speechActiveRef.current) return;
        speechActiveRef.current = false;
        stopRaf();
        setProgress(1);
        setStatus('idle');
        onFinishedRef.current?.(page.id);
      };

      utterance.onerror = () => {
        if (seq !== playSeqRef.current || !speechActiveRef.current) return;
        speechActiveRef.current = false;
        stopRaf();
        setStatus('error');
        setError('Offline narration was interrupted.');
      };

      setStatus('playing');
      setProgress(startRatio);
      window.speechSynthesis.speak(utterance);

      // Gentle fallback progress tick in case platform doesn't emit word boundaries
      speechTimerRef.current = window.setInterval(() => {
        if (
          seq !== playSeqRef.current ||
          !speechActiveRef.current ||
          window.speechSynthesis.paused
        ) {
          return;
        }
        const elapsedRatio = Math.min(
          0.98,
          (performance.now() - startTime) / estimatedDurationMs
        );
        setProgress((prev) =>
          Math.max(prev, startRatio + elapsedRatio * (1 - startRatio))
        );
      }, 180);
    },
    [stopRaf, stopSpeechEngine]
  );

  const playPage = useCallback(
    async (page: BookPage) => {
      if (!page.narrationText) return;

      const seq = ++playSeqRef.current;
      stopRaf();
      stopSpeechEngine();
      if (audioRef.current) {
        audioRef.current.pause();
      }

      setError(null);
      setActivePage(page);
      setProgress(0);
      setStatus('loading');

      try {
        const url = await fetchAudioUrl(page);
        if (seq !== playSeqRef.current) return;

        const audio = new Audio(url);
        audioRef.current = audio;

        audio.onended = () => {
          if (seq !== playSeqRef.current) return;
          stopRaf();
          setProgress(1);
          setStatus('idle');
          onFinishedRef.current?.(page.id);
        };

        audio.onerror = () => {
          if (seq !== playSeqRef.current) return;
          stopRaf();
          setStatus('error');
          setError('Audio playback could not start.');
        };

        await audio.play();
        if (seq !== playSeqRef.current) {
          audio.pause();
          return;
        }
        setStatus('playing');
        startProgressLoop();
      } catch (err) {
        if (seq !== playSeqRef.current) return;
        const msg = err instanceof Error ? err.message : String(err);
        // If offline or server unavailable and not cached yet, use device storyteller seamlessly
        if (
          msg === 'OFFLINE_NO_CACHED_VOICE' ||
          (typeof navigator !== 'undefined' && !navigator.onLine)
        ) {
          playWithOfflineDeviceVoice(page, seq, 0);
          return;
        }
        setError(msg || 'Unable to narrate this page.');
        setStatus('error');
      }
    },
    [
      fetchAudioUrl,
      playWithOfflineDeviceVoice,
      startProgressLoop,
      stopRaf,
      stopSpeechEngine,
    ]
  );

  const togglePlay = useCallback(
    (page: BookPage) => {
      if (activePage?.id === page.id) {
        if (status === 'playing') {
          pause();
          return;
        }
        if (status === 'paused') {
          if (
            speechActiveRef.current &&
            typeof window !== 'undefined' &&
            'speechSynthesis' in window
          ) {
            window.speechSynthesis.resume();
            setStatus('playing');
            return;
          }
          if (audioRef.current) {
            void audioRef.current.play().then(() => {
              setStatus('playing');
              startProgressLoop();
            });
            return;
          }
        }
      }
      void playPage(page);
    },
    [activePage?.id, pause, playPage, startProgressLoop, status]
  );

  const seekToLine = useCallback(
    async (page: BookPage, lineIndex: number) => {
      const lines = page.lines ?? [];
      if (lineIndex < 0 || lineIndex >= lines.length) return;
      const {ranges} = estimateLineWeights(page.title, lines);
      const targetRatio = ranges[lineIndex]?.start ?? 0;

      if (activePage?.id === page.id && speechActiveRef.current) {
        const seq = ++playSeqRef.current;
        playWithOfflineDeviceVoice(page, seq, targetRatio);
        return;
      }

      if (
        activePage?.id === page.id &&
        audioRef.current &&
        audioRef.current.duration > 0
      ) {
        audioRef.current.currentTime = targetRatio * audioRef.current.duration;
        setProgress(targetRatio);
        if (audioRef.current.paused) {
          await audioRef.current.play();
          setStatus('playing');
          startProgressLoop();
        }
      } else {
        await playPage(page);
        const audio = audioRef.current;
        if (audio && !speechActiveRef.current) {
          const applySeek = () => {
            if (audio.duration > 0) {
              audio.currentTime = targetRatio * audio.duration;
              setProgress(targetRatio);
            }
          };
          if (audio.readyState >= 1) {
            applySeek();
          } else {
            audio.addEventListener('loadedmetadata', applySeek, {once: true});
          }
        }
      }
    },
    [activePage?.id, playPage, playWithOfflineDeviceVoice, startProgressLoop]
  );

  const prefetchSpread = useCallback(
    (spreadIndex: number) => {
      const pages = getNarratablePagesForSpread(spreadIndex);
      if (pages[0]) {
        void fetchAudioUrl(pages[0]).catch(() => {
          // Silent background prefetch
        });
      }
    },
    [fetchAudioUrl]
  );

  useEffect(() => {
    stop();
  }, [voice, stop]);

  useEffect(() => {
    return () => {
      stopRaf();
      stopSpeechEngine();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      for (const url of cacheRef.current.values()) {
        URL.revokeObjectURL(url);
      }
    };
  }, [stopRaf, stopSpeechEngine]);

  const {activeLineIndex, activeCue, reachedCues} = useMemo(() => {
    const reached = new Set<string>();
    if (
      !activePage ||
      !activePage.lines ||
      (status !== 'playing' && status !== 'paused')
    ) {
      return {activeLineIndex: -1, activeCue: null, reachedCues: reached};
    }

    const {titleEndRatio, ranges} = estimateLineWeights(
      activePage.title,
      activePage.lines
    );

    if (progress < titleEndRatio * 0.92) {
      return {activeLineIndex: -1, activeCue: null, reachedCues: reached};
    }

    let idx = activePage.lines.length - 1;
    for (let i = 0; i < ranges.length; i++) {
      if (progress <= ranges[i].end) {
        idx = i;
        break;
      }
    }

    for (let i = 0; i <= idx; i++) {
      const cue = activePage.lines[i]?.cue;
      if (cue) reached.add(cue);
    }

    const cue = activePage.lines[idx]?.cue ?? null;
    return {activeLineIndex: idx, activeCue: cue, reachedCues: reached};
  }, [activePage, progress, status]);

  return {
    status,
    error,
    progress,
    activePageId: activePage?.id ?? null,
    activeLineIndex,
    activeCue,
    reachedCues,
    togglePlay,
    playPage,
    pause,
    stop,
    seekToLine,
    prefetchSpread,
  };
}

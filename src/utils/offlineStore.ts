import {BOOK_SPREADS, BookPage} from '../data/bookContent';

export const BOOK_CACHE_NAME = 'awr-offline-book-v1';
export const VOICE_CACHE_NAME = 'awr-offline-voice-v1';

export interface OfflineProgress {
  phase: 'idle' | 'book' | 'voice' | 'done' | 'paused' | 'error';
  bookCachedCount: number;
  bookTotalCount: number;
  voiceCachedCount: number;
  voiceTotalCount: number;
  currentLabel?: string;
  message?: string;
}

export function getAllNarratablePages(): BookPage[] {
  const pages: BookPage[] = [];
  for (const spread of BOOK_SPREADS) {
    if (spread.left?.narrationText) pages.push(spread.left);
    if (spread.right?.narrationText) pages.push(spread.right);
  }
  return pages;
}

export function getAllBookImages(): string[] {
  const urls = new Set<string>();
  for (const spread of BOOK_SPREADS) {
    if (spread.left?.image) urls.add(spread.left.image);
    if (spread.right?.image) urls.add(spread.right.image);
  }
  return Array.from(urls);
}

function voiceCacheKey(voice: string, pageId: string): string {
  // Synthetic same-origin cache URL so Cache API matches cleanly offline
  return new URL(
    `offline-voice/${encodeURIComponent(voice)}/${encodeURIComponent(pageId)}`,
    window.location.origin + '/'
  ).toString();
}

export async function getCachedVoiceBlob(
  voice: string,
  pageId: string
): Promise<Blob | null> {
  if (typeof caches === 'undefined') return null;
  try {
    const cache = await caches.open(VOICE_CACHE_NAME);
    const match = await cache.match(voiceCacheKey(voice, pageId));
    if (!match) return null;
    return await match.blob();
  } catch {
    return null;
  }
}

export async function saveVoiceBlob(
  voice: string,
  pageId: string,
  blob: Blob
): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open(VOICE_CACHE_NAME);
    const res = new Response(blob, {
      status: 200,
      headers: {
        'Content-Type': blob.type || 'audio/mpeg',
        'X-Offline-Cached': '1',
      },
    });
    await cache.put(voiceCacheKey(voice, pageId), res);
  } catch {
    // Ignore storage quota errors
  }
}

export async function getOfflineSnapshotStatus(voice: string): Promise<{
  bookCachedCount: number;
  bookTotalCount: number;
  voiceCachedCount: number;
  voiceTotalCount: number;
}> {
  const images = getAllBookImages();
  const pages = getAllNarratablePages();

  if (typeof caches === 'undefined') {
    return {
      bookCachedCount: 0,
      bookTotalCount: images.length,
      voiceCachedCount: 0,
      voiceTotalCount: pages.length,
    };
  }

  let bookCachedCount = 0;
  let voiceCachedCount = 0;

  try {
    const bookCache = await caches.open(BOOK_CACHE_NAME);
    for (const url of images) {
      const hit =
        (await bookCache.match(url)) || (await caches.match(url));
      if (hit) bookCachedCount++;
    }

    const voiceCache = await caches.open(VOICE_CACHE_NAME);
    for (const p of pages) {
      const hit = await voiceCache.match(voiceCacheKey(voice, p.id));
      if (hit) {
        voiceCachedCount++;
      } else {
        const bundled = `${import.meta.env.BASE_URL}assets/audio/${voice}/${p.id}.mp3`;
        const bundledHit = await caches.match(bundled);
        if (bundledHit) voiceCachedCount++;
      }
    }
  } catch {
    // Ignore cache read error
  }

  return {
    bookCachedCount,
    bookTotalCount: images.length,
    voiceCachedCount,
    voiceTotalCount: pages.length,
  };
}

export async function clearOfflineVoiceCache(): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    await caches.delete(VOICE_CACHE_NAME);
  } catch {
    // Ignore
  }
}

export async function downloadBookForOffline({
  voice,
  signal,
  onProgress,
}: {
  voice: string;
  signal: AbortSignal;
  onProgress: (progress: OfflineProgress) => void;
}): Promise<void> {
  const images = getAllBookImages();
  const pages = getAllNarratablePages();

  const initial = await getOfflineSnapshotStatus(voice);
  let bookCached = initial.bookCachedCount;
  let voiceCached = initial.voiceCachedCount;

  // Step 1: Cache all book illustrations + core HTML/app assets
  if (typeof caches !== 'undefined') {
    const bookCache = await caches.open(BOOK_CACHE_NAME);
    bookCached = 0;
    for (const imgUrl of images) {
      if (signal.aborted) return;
      onProgress({
        phase: 'book',
        bookCachedCount: bookCached,
        bookTotalCount: images.length,
        voiceCachedCount: voiceCached,
        voiceTotalCount: pages.length,
        currentLabel: 'Saving storybook illustrations…',
      });
      try {
        const existing = await bookCache.match(imgUrl);
        if (!existing) {
          const res = await fetch(imgUrl, {signal});
          if (res.ok) {
            await bookCache.put(imgUrl, res.clone());
          }
        }
        bookCached++;
      } catch {
        // Continue trying remaining assets
      }
    }
  }

  // Step 2: Cache all narratable page audio (bundled MP3s first, then live TTS)
  let serverUnavailable = false;
  let rateLimitedMsg: string | null = null;
  voiceCached = 0;

  for (const page of pages) {
    if (signal.aborted) return;

    const existingBlob = await getCachedVoiceBlob(voice, page.id);
    if (existingBlob) {
      voiceCached++;
      onProgress({
        phase: 'voice',
        bookCachedCount: bookCached,
        bookTotalCount: images.length,
        voiceCachedCount: voiceCached,
        voiceTotalCount: pages.length,
        currentLabel: page.title || page.id,
      });
      continue;
    }

    onProgress({
      phase: 'voice',
      bookCachedCount: bookCached,
      bookTotalCount: images.length,
      voiceCachedCount: voiceCached,
      voiceTotalCount: pages.length,
      currentLabel: `Saving voice: ${page.title || 'Page ' + page.pageNumber}`,
    });

    // Try bundled local MP3 first
    const bundledUrl = `${import.meta.env.BASE_URL}assets/audio/${voice}/${page.id}.mp3`;
    let savedThisPage = false;
    try {
      const localRes = await fetch(bundledUrl, {signal});
      const ct = localRes.headers.get('content-type') ?? '';
      if (localRes.ok && ct.startsWith('audio/')) {
        const blob = await localRes.blob();
        await saveVoiceBlob(voice, page.id, blob);
        savedThisPage = true;
        voiceCached++;
      }
    } catch {
      // Ignore fetch failure
    }

    if (savedThisPage) continue;

    if (!navigator.onLine || serverUnavailable) {
      continue;
    }

    // Fetch live TTS audio and store persistently in Cache API
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({text: page.narrationText, voice}),
        signal,
      });

      if (res.ok) {
        const blob = await res.blob();
        await saveVoiceBlob(voice, page.id, blob);
        voiceCached++;
        // Small polite gap so free-tier quota doesn't burst immediately
        await new Promise((r) => setTimeout(r, 900));
      } else if (res.status === 404 || res.status === 405 || res.status === 503) {
        serverUnavailable = true;
      } else if (res.status === 429) {
        let msg = 'Voice server rate limit reached — pause & resume shortly.';
        try {
          const payload = (await res.json()) as {error?: string};
          if (payload?.error) msg = payload.error;
        } catch {
          // Keep default
        }
        rateLimitedMsg = msg;
        break;
      }
    } catch {
      if (!navigator.onLine) break;
    }
  }

  onProgress({
    phase: rateLimitedMsg ? 'paused' : 'done',
    bookCachedCount: bookCached,
    bookTotalCount: images.length,
    voiceCachedCount: voiceCached,
    voiceTotalCount: pages.length,
    message:
      rateLimitedMsg ??
      (serverUnavailable
        ? 'Book, illustrations & activity pages are saved offline. Built-in device narration will read any remaining pages offline.'
        : voiceCached >= pages.length
          ? 'All storybook pages, illustrations, activities, and storyteller voice audio are saved for offline reading.'
          : undefined),
  });
}

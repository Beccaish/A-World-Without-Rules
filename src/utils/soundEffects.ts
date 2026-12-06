let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext})
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

/**
 * Synthesizes a subtle, organic paper-brush sound when a page turns.
 * Uses filtered pink-ish noise so it feels tactile and quiet, never synthetic.
 */
export function playPageFlipSound(direction: 'next' | 'prev' = 'next'): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const duration = 0.24;
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      const t = i / length;
      // Soft swell peaking around 35% of the turn
      const env = Math.sin(Math.PI * Math.pow(t, 0.72));
      data[i] = (b0 + b1 + b2 + white * 0.06) * env * 0.45;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(
      direction === 'next' ? 1150 : 950,
      ctx.currentTime
    );
    filter.frequency.exponentialRampToValueAtTime(
      direction === 'next' ? 1850 : 1450,
      ctx.currentTime + duration
    );
    filter.Q.value = 0.9;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  } catch {
    // Ignore audio context autoplay restrictions silently
  }
}

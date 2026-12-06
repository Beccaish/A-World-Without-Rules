import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {GoogleGenAI} from '@google/genai';
import express from 'express';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Dedicated module-scope TTS client (v1beta required for speechMetadata/speechConfig)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface VoiceProfile {
  voiceName: 'Zephyr' | 'Kore';
  style: string;
}

const VOICE_PROFILES: Record<string, VoiceProfile> = {
  warm: {
    voiceName: 'Zephyr',
    style:
      'A gentle, warm, unhurried human storyteller reading a picture book beside a cozy reading lamp. Natural soft breaths between beats, tender curiosity, calm intimate pacing, never rushed, never commercial or robotic.',
  },
  cozy: {
    voiceName: 'Kore',
    style:
      'A soothing, affectionate parent reading a cherished storybook aloud to a child at bedtime. Soft organic cadence, thoughtful gentle pauses, understated warmth and wonder, completely authentic and relaxed.',
  },
};

const memoryAudioCache = new Map<string, Buffer>();
const CACHE_DIR = path.join('/tmp', 'awr-tts-cache');
try {
  fs.mkdirSync(CACHE_DIR, {recursive: true});
} catch {
  // Ignore if /tmp is unavailable; in-memory cache still handles caching
}

function formatStorytellerScript(rawText: string): string {
  // Natural paragraph breaks and gentle pauses without model-specific tags
  const paragraphs = rawText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return paragraphs.join('\n\n');
}

function parseFriendlyTtsError(err: unknown): {status: number; message: string} {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.includes('quota')) {
    const retryMatch = raw.match(/retry in\s+([\d.]+)s/i);
    const secs = retryMatch ? Math.ceil(Number(retryMatch[1])) : 30;
    return {
      status: 429,
      message: `The storyteller needs a short breather (rate limit reached). Please try again in ~${secs}s.`,
    };
  }
  return {
    status: 500,
    message: 'Unable to generate voice narration right now. Please try again.',
  };
}

const inflightRequests = new Map<string, Promise<Buffer>>();

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function extractRetrySeconds(err: unknown): number | null {
  const raw = err instanceof Error ? err.message : String(err);
  if (
    !raw.includes('429') &&
    !raw.includes('RESOURCE_EXHAUSTED') &&
    !raw.includes('quota')
  ) {
    return null;
  }
  const retryMatch = raw.match(/retry in\s+([\d.]+)s/i);
  return retryMatch ? Math.ceil(Number(retryMatch[1])) : 20;
}

async function callTtsModel(
  model: 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts',
  script: string,
  profile: VoiceProfile
): Promise<Buffer> {
  const textInput =
    model === 'gemini-3.8-flash-tts'
      ? script.replace(/\n{2,}/g, ' <breath> ')
      : script;

  const response = await ttsAi.models.generateContent({
    model,
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: textInput,
            speechMetadata: {
              style: profile.style,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {voiceName: profile.voiceName},
        },
      },
    },
  });

  const base64Audio =
    response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

  if (!base64Audio) {
    throw new Error('Voice narration returned no audio data.');
  }

  return Buffer.from(base64Audio, 'base64');
}

async function generateTtsWav(
  script: string,
  profile: VoiceProfile
): Promise<Buffer> {
  try {
    return await callTtsModel('gemini-3.8-flash-lite-tts', script, profile);
  } catch (err) {
    const retrySecs = extractRetrySeconds(err);
    const msg = err instanceof Error ? err.message : String(err);

    // Try secondary TTS model once if primary was rate-limited or unavailable
    if (retrySecs !== null || msg.includes('404')) {
      try {
        return await callTtsModel('gemini-3.8-flash-tts', script, profile);
      } catch (fallbackErr) {
        const fallbackRetry = extractRetrySeconds(fallbackErr);
        // If cooldown is short (<= 24s), wait cleanly and retry primary once
        if (fallbackRetry !== null && fallbackRetry <= 24) {
          await sleep((fallbackRetry + 1) * 1000);
          return await callTtsModel(
            'gemini-3.8-flash-lite-tts',
            script,
            profile
          );
        }
        throw fallbackErr;
      }
    }
    throw err;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));
  app.use(
    '/assets',
    express.static(path.resolve(__dirname, 'public/assets'), {
      maxAge: '1d',
    })
  );

  app.post('/api/tts', async (req, res) => {
    try {
      const {text, voice = 'warm'} = req.body as {
        text?: string;
        voice?: string;
      };

      if (!text || typeof text !== 'string' || text.trim().length === 0) {
        res.status(400).json({error: 'Narration text is required.'});
        return;
      }

      if (text.length > 4000) {
        res.status(400).json({error: 'Narration text is too long.'});
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'Narration service is not configured yet (missing GEMINI_API_KEY secret).',
        });
        return;
      }

      const profile = VOICE_PROFILES[voice] || VOICE_PROFILES.warm;
      const script = formatStorytellerScript(text);
      const cacheKey = crypto
        .createHash('sha256')
        .update(`v2:${profile.voiceName}:${script}`)
        .digest('hex');

      const memCached = memoryAudioCache.get(cacheKey);
      if (memCached) {
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.send(memCached);
        return;
      }

      const diskPath = path.join(CACHE_DIR, `${cacheKey}.wav`);
      if (fs.existsSync(diskPath)) {
        const diskBuffer = fs.readFileSync(diskPath);
        memoryAudioCache.set(cacheKey, diskBuffer);
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.send(diskBuffer);
        return;
      }

      let pending = inflightRequests.get(cacheKey);
      if (!pending) {
        pending = generateTtsWav(script, profile).finally(() => {
          inflightRequests.delete(cacheKey);
        });
        inflightRequests.set(cacheKey, pending);
      }

      const wavBuffer = await pending;
      memoryAudioCache.set(cacheKey, wavBuffer);
      try {
        fs.writeFileSync(diskPath, wavBuffer);
      } catch {
        // Non-fatal cache write failure
      }

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(wavBuffer);
    } catch (err) {
      const {status, message} = parseFriendlyTtsError(err);
      if (status === 429) {
        console.warn('[TTS Rate Limit]', message);
      } else {
        console.error('[TTS Error]', message);
      }
      res.status(status).json({error: message});
    }
  });

  if (!IS_PROD) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Storybook server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();

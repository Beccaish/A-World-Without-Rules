import {
  motion,
  MotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import {useMemo, useState} from 'react';
import {SceneThemeKey} from '../data/bookContent';

interface LivingSceneLayerProps {
  image: string;
  alt: string;
  sceneTheme?: SceneThemeKey;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  landingKey: number;
  activeCue: string | null;
  reachedCues: Set<string>;
  isSpeaking: boolean;
  isCover?: boolean;
}

export function LivingSceneLayer({
  image,
  alt,
  sceneTheme,
  pointerX,
  pointerY,
  landingKey,
  activeCue,
  reachedCues,
  isSpeaking,
  isCover = false,
}: LivingSceneLayerProps) {
  const reducedMotion = useReducedMotion();
  const [tapPulse, setTapPulse] = useState(0);

  // Physics-based spring smoothing for multi-plane parallax
  const springConfig = {stiffness: 140, damping: 22, mass: 0.9};
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);

  // Plane 0: Base watercolor artwork (subtle depth counter-shift)
  const bgX = useTransform(smoothX, [-1, 1], [6, -6]);
  const bgY = useTransform(smoothY, [-1, 1], [6, -6]);

  // Plane 1: Midground ambient light / mist layer
  const midX = useTransform(smoothX, [-1, 1], [-10, 10]);
  const midY = useTransform(smoothY, [-1, 1], [-8, 8]);

  // Plane 2: Foreground living story motifs (stronger parallax)
  const fgX = useTransform(smoothX, [-1, 1], [-22, 22]);
  const fgY = useTransform(smoothY, [-1, 1], [-16, 16]);

  const hasCue = (cue: string) =>
    activeCue === cue || reachedCues.has(cue) || tapPulse > 0;

  // Deterministic dust motes / stars so there is zero render jitter
  const motes = useMemo(
    () =>
      Array.from({length: 12}, (_, i) => ({
        id: i,
        left: `${8 + ((i * 23) % 84)}%`,
        top: `${10 + ((i * 31) % 78)}%`,
        size: 3 + (i % 4) * 1.6,
        delay: (i * 0.45) % 3,
        duration: 4.5 + (i % 4) * 1.4,
      })),
    []
  );

  return (
    <div
      className="relative h-full w-full overflow-hidden select-none"
      onClick={() => setTapPulse((c) => c + 1)}
    >
      {/* Plane 0: Base Illustration with landing physics impulse + gentle parallax */}
      <motion.div
        key={`bg-${landingKey}`}
        initial={reducedMotion ? false : {scale: 1.07, x: 14, opacity: 0.92}}
        animate={{scale: 1.035, x: 0, opacity: 1}}
        transition={{type: 'spring', stiffness: 105, damping: 18, mass: 1.1}}
        style={reducedMotion ? undefined : {x: bgX, y: bgY}}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={image}
          alt={alt}
          draggable={false}
          className={`h-full w-full object-cover ${
            isCover ? 'object-center' : 'object-center'
          }`}
        />
      </motion.div>

      {/* Plane 1: Warm lamp-lit atmospheric wash & drifting breath */}
      <motion.div
        style={reducedMotion ? undefined : {x: midX, y: midY}}
        animate={
          reducedMotion
            ? undefined
            : {
                opacity: isSpeaking ? [0.45, 0.72, 0.45] : [0.25, 0.42, 0.25],
              }
        }
        transition={{duration: 6, repeat: Infinity, ease: 'easeInOut'}}
        className="pointer-events-none absolute inset-0"
      >
        <div
          className="h-full w-full"
          style={{
            background:
              sceneTheme === 'first-night'
                ? 'radial-gradient(circle at 52% 28%, rgba(254, 240, 138, 0.16), transparent 62%)'
                : 'radial-gradient(circle at 48% 36%, rgba(255, 243, 214, 0.22), transparent 64%)',
          }}
        />
      </motion.div>

      {/* Plane 2: Story-specific physics-based living motifs */}
      <motion.div
        key={`fg-${landingKey}`}
        initial={reducedMotion ? false : {x: 24, opacity: 0}}
        animate={{x: 0, opacity: 1}}
        transition={{
          type: 'spring',
          stiffness: 95,
          damping: 16,
          delay: 0.08,
        }}
        style={reducedMotion ? undefined : {x: fgX, y: fgY}}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        {/* Ambient golden wonder motes shared softly across reading */}
        {!reducedMotion &&
          motes.slice(0, sceneTheme === 'first-night' ? 12 : 7).map((m) => (
            <motion.span
              key={m.id}
              className="absolute rounded-full"
              style={{
                left: m.left,
                top: m.top,
                width: m.size,
                height: m.size,
                backgroundColor:
                  sceneTheme === 'first-night'
                    ? 'rgba(254, 249, 195, 0.85)'
                    : 'rgba(255, 248, 225, 0.75)',
                boxShadow:
                  sceneTheme === 'first-night'
                    ? '0 0 10px rgba(253, 224, 71, 0.7)'
                    : '0 0 8px rgba(251, 191, 36, 0.45)',
              }}
              animate={{
                y: [0, -14, 0],
                x: [0, m.id % 2 === 0 ? 6 : -6, 0],
                opacity: isSpeaking ? [0.25, 0.95, 0.25] : [0.15, 0.55, 0.15],
                scale: isSpeaking ? [0.85, 1.3, 0.85] : [0.8, 1.05, 0.8],
              }}
              transition={{
                duration: isSpeaking ? m.duration * 0.75 : m.duration,
                delay: m.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}

        {/* Cover & Dedication & Back Cover: floating whimsical flower petals & star sparkles */}
        {(sceneTheme === 'cover' ||
          sceneTheme === 'dedication' ||
          sceneTheme === 'belongs-to' ||
          sceneTheme === 'back-cover') &&
          !reducedMotion && (
            <>
              {[0, 1, 2, 3, 4].map((idx) => (
                <motion.svg
                  key={`petal-${idx}`}
                  viewBox="0 0 24 24"
                  className="absolute h-5 w-5 opacity-75"
                  style={{
                    left: `${16 + idx * 17}%`,
                    top: `${12 + (idx % 3) * 20}%`,
                  }}
                  animate={{
                    y: [0, 26, 0],
                    x: [0, idx % 2 === 0 ? 12 : -12, 0],
                    rotate: [0, idx % 2 === 0 ? 35 : -35, 0],
                  }}
                  transition={{
                    duration: 6.5 + idx * 0.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <path
                    d="M12 3C15.5 7 17 11.5 12 19C7 11.5 8.5 7 12 3Z"
                    fill={
                      idx % 3 === 0
                        ? 'rgba(217, 119, 146, 0.72)'
                        : idx % 3 === 1
                          ? 'rgba(245, 189, 86, 0.74)'
                          : 'rgba(134, 189, 151, 0.7)'
                    }
                  />
                </motion.svg>
              ))}
            </>
          )}

        {/* Ch 1: The Wrong-Way Drawing — Purple leaves drifting & sideways rotation cue */}
        {sceneTheme === 'wrong-way' && !reducedMotion && (
          <>
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const sideways = hasCue('turn-sideways') || hasCue('roots-clouds');
              return (
                <motion.svg
                  key={`purple-leaf-${idx}`}
                  viewBox="0 0 28 28"
                  className="absolute h-6 w-6"
                  style={{
                    left: `${14 + idx * 14}%`,
                    top: `${14 + (idx % 3) * 18}%`,
                  }}
                  animate={{
                    y: sideways ? [0, -18, 0] : [0, 14, 0],
                    x: sideways ? [0, 22, 0] : [0, 6, 0],
                    rotate: sideways
                      ? [0, 95, 75]
                      : [0, idx % 2 === 0 ? 22 : -22, 0],
                    scale: hasCue('moon-stairs') ? 1.2 : 1,
                  }}
                  transition={{
                    duration: 5 + idx * 0.7,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <path
                    d="M6 20C6 10 14 4 23 5C22 14 16 22 6 20Z"
                    fill="rgba(147, 102, 184, 0.72)"
                    stroke="rgba(88, 56, 122, 0.5)"
                    strokeWidth="1"
                  />
                </motion.svg>
              );
            })}
            {hasCue('moon-stairs') && (
              <motion.div
                initial={{opacity: 0, scale: 0.7}}
                animate={{opacity: [0.3, 0.9, 0.3], scale: [0.95, 1.12, 0.95]}}
                transition={{duration: 3.5, repeat: Infinity}}
                className="absolute right-[14%] top-[14%] h-14 w-14 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(254, 243, 199, 0.8) 0%, rgba(254, 243, 199, 0) 70%)',
                }}
              />
            )}
          </>
        )}

        {/* Ch 2: The Leaf Nobody Noticed — Gentle magnifying sweep & glowing leaf spores */}
        {sceneTheme === 'leaf-noticed' && !reducedMotion && (
          <>
            <motion.div
              className="absolute bottom-[20%] left-[22%] h-24 w-24 rounded-full border border-amber-200/60"
              style={{
                background:
                  'radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.28), rgba(217, 180, 98, 0.08))',
                boxShadow: '0 0 24px rgba(251, 191, 36, 0.2)',
              }}
              animate={{
                x: hasCue('leaf-veins') ? [0, 85, 30, 0] : [0, 35, 0],
                y: hasCue('leaf-spots') ? [0, -28, 12, 0] : [0, -14, 0],
                scale: hasCue('zoom-inspect') ? 1.25 : 1,
              }}
              transition={{duration: 7.5, repeat: Infinity, ease: 'easeInOut'}}
            />
            {[0, 1, 2, 3].map((idx) => (
              <motion.span
                key={`spore-${idx}`}
                className="absolute h-2 w-2 rounded-full bg-emerald-200/80"
                style={{
                  left: `${24 + idx * 16}%`,
                  bottom: `${16 + (idx % 2) * 18}%`,
                  boxShadow: '0 0 8px rgba(167, 243, 208, 0.8)',
                }}
                animate={{
                  y: [0, -24, 0],
                  opacity: [0.3, 0.95, 0.3],
                }}
                transition={{
                  duration: 4 + idx,
                  repeat: Infinity,
                  delay: idx * 0.5,
                }}
              />
            ))}
          </>
        )}

        {/* Ch 3: Cloud Civilization — Drifting translucent clouds & waving silver bird */}
        {sceneTheme === 'cloud-city' && !reducedMotion && (
          <>
            {[0, 1, 2].map((idx) => (
              <motion.svg
                key={`cloud-${idx}`}
                viewBox="0 0 120 48"
                className="absolute opacity-60"
                style={{
                  width: 96 + idx * 24,
                  left: `${10 + idx * 26}%`,
                  top: `${10 + idx * 12}%`,
                }}
                animate={{
                  x: [0, idx % 2 === 0 ? 28 : -24, 0],
                  y: [0, -6, 0],
                }}
                transition={{
                  duration: 9 + idx * 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <path
                  d="M24 38H96C106 38 112 31 112 24C112 17 105 12 97 13C93 5 83 1 73 4C66 -1 52 1 47 10C37 8 28 14 26 22C17 22 12 27 12 32C12 36 17 38 24 38Z"
                  fill="rgba(255, 255, 255, 0.65)"
                />
              </motion.svg>
            ))}
            <motion.svg
              viewBox="0 0 64 32"
              className="absolute right-[18%] top-[22%] h-9 w-16"
              animate={{
                x: hasCue('silver-birds') ? [-20, 18, -20] : [-8, 8, -8],
                y: hasCue('cloud-wave') ? [0, -14, 0] : [0, -6, 0],
                rotate: hasCue('cloud-wave') ? [-6, 8, -6] : [-2, 2, -2],
              }}
              transition={{duration: 5, repeat: Infinity, ease: 'easeInOut'}}
            >
              <path
                d="M6 20C16 10 26 12 32 18C38 12 48 10 58 20C48 17 40 20 32 24C24 20 16 17 6 20Z"
                fill="rgba(241, 245, 249, 0.85)"
                stroke="rgba(148, 163, 184, 0.6)"
                strokeWidth="1.2"
              />
            </motion.svg>
          </>
        )}

        {/* Ch 4: The Impossible Machine — Buoyant iridescent bubbles bursting on "DO NOT PRESS" */}
        {sceneTheme === 'impossible-machine' && !reducedMotion && (
          <>
            {Array.from(
              {length: hasCue('bubble-burst') || hasCue('press-button') ? 14 : 6},
              (_, idx) => (
                <motion.div
                  key={`bubble-${idx}`}
                  className="absolute rounded-full border border-white/65"
                  style={{
                    width: 14 + (idx % 4) * 9,
                    height: 14 + (idx % 4) * 9,
                    left: `${12 + ((idx * 17) % 74)}%`,
                    bottom: `${8 + (idx % 3) * 14}%`,
                    background:
                      'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.65), rgba(165, 243, 252, 0.25) 60%, rgba(244, 184, 218, 0.22))',
                  }}
                  animate={{
                    y: [0, -(110 + (idx % 4) * 45)],
                    x: [0, idx % 2 === 0 ? 18 : -18, 0],
                    opacity: [0, 0.88, 0],
                    scale: [0.6, 1.15, 0.9],
                  }}
                  transition={{
                    duration: hasCue('bubble-burst') ? 3.2 + (idx % 3) : 5.5 + idx * 0.5,
                    repeat: Infinity,
                    delay: idx * 0.32,
                    ease: 'easeOut',
                  }}
                />
              )
            )}
          </>
        )}

        {/* Ch 5: The Picture That Was Hiding — Swirling watercolor blobs & peeking eyes */}
        {sceneTheme === 'hiding-picture' && !reducedMotion && (
          <>
            {[
              {color: 'rgba(59, 130, 246, 0.38)', left: '22%', top: '24%'},
              {color: 'rgba(234, 179, 8, 0.38)', left: '54%', top: '18%'},
              {color: 'rgba(239, 68, 68, 0.35)', left: '42%', top: '52%'},
            ].map((blob, idx) => (
              <motion.div
                key={`paint-${idx}`}
                className="absolute h-20 w-20 rounded-full blur-md"
                style={{backgroundColor: blob.color, left: blob.left, top: blob.top}}
                animate={{
                  scale: [0.9, 1.25, 0.9],
                  x: [0, idx % 2 === 0 ? 16 : -16, 0],
                  y: [0, -14, 0],
                }}
                transition={{
                  duration: 6 + idx,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}
            {hasCue('creature-eyes') && (
              <motion.div
                initial={{opacity: 0, scale: 0.5}}
                animate={{opacity: [0.4, 0.95, 0.4], scale: [0.95, 1.08, 0.95]}}
                transition={{duration: 3, repeat: Infinity}}
                className="absolute left-[46%] top-[34%] flex gap-3"
              >
                <span className="h-3.5 w-3.5 rounded-full bg-amber-100/90 shadow-[0_0_12px_rgba(255,255,255,0.9)]" />
                <span className="h-3.5 w-3.5 rounded-full bg-amber-100/90 shadow-[0_0_12px_rgba(255,255,255,0.9)]" />
              </motion.div>
            )}
          </>
        )}

        {/* Ch 6: The Upside-Down World — Sideways floating objects */}
        {sceneTheme === 'upside-down' && !reducedMotion && (
          <>
            {[0, 1, 2, 3, 4].map((idx) => {
              const flipped = hasCue('gravity-shift') || hasCue('gravity-sideways');
              return (
                <motion.div
                  key={`gravity-bit-${idx}`}
                  className="absolute rounded-full border border-amber-200/70 bg-amber-100/35"
                  style={{
                    width: 10 + (idx % 3) * 5,
                    height: 10 + (idx % 3) * 5,
                    left: `${18 + idx * 15}%`,
                    top: `${22 + (idx % 3) * 20}%`,
                  }}
                  animate={{
                    x: flipped ? [0, 38, 0] : [0, 14, 0],
                    y: flipped ? [0, -12, 0] : [0, -22, 0],
                    rotate: flipped ? [0, 90, 180] : [0, 45, 0],
                  }}
                  transition={{
                    duration: 5.5 + idx * 0.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              );
            })}
          </>
        )}

        {/* Ch 7: The Wobbly Drawing — Self-drawing playful wobbly line */}
        {sceneTheme === 'wobbly-drawing' && !reducedMotion && (
          <svg
            viewBox="0 0 220 120"
            className="pointer-events-none absolute bottom-[14%] right-[12%] h-28 w-52 opacity-70"
          >
            <motion.path
              d="M15 80 C 38 25, 62 105, 92 48 C 115 12, 142 96, 175 42 C 192 18, 204 58, 208 40"
              fill="none"
              stroke="rgba(59, 130, 246, 0.72)"
              strokeWidth="3.5"
              strokeLinecap="round"
              initial={{pathLength: 0, opacity: 0.4}}
              animate={{
                pathLength: [0, 1, 1, 0],
                opacity: [0.35, 0.9, 0.9, 0.35],
              }}
              transition={{duration: 7, repeat: Infinity, ease: 'easeInOut'}}
            />
          </svg>
        )}

        {/* Ch 8: The Secret Garden — Dewy spiderweb shimmer & fluttering beetle */}
        {sceneTheme === 'secret-garden' && !reducedMotion && (
          <>
            <motion.svg
              viewBox="0 0 100 100"
              className="absolute right-[10%] top-[12%] h-24 w-24 opacity-60"
              animate={{
                opacity: hasCue('web-shimmer') ? [0.45, 0.95, 0.45] : [0.25, 0.55, 0.25],
                rotate: [-2, 2, -2],
              }}
              transition={{duration: 5, repeat: Infinity}}
            >
              <g stroke="rgba(255, 252, 240, 0.85)" strokeWidth="1" fill="none">
                <line x1="50" y1="50" x2="10" y2="10" />
                <line x1="50" y1="50" x2="90" y2="12" />
                <line x1="50" y1="50" x2="92" y2="85" />
                <line x1="50" y1="50" x2="12" y2="88" />
                <circle cx="50" cy="50" r="14" />
                <circle cx="50" cy="50" r="28" />
                <circle cx="50" cy="50" r="42" />
              </g>
            </motion.svg>
            <motion.div
              className="absolute bottom-[28%] left-[44%] h-3 w-4 rounded-full bg-emerald-300/75"
              style={{boxShadow: '0 0 12px rgba(110, 231, 183, 0.85)'}}
              animate={{
                x: [0, 10, -6, 0],
                y: [0, -8, -2, 0],
                scale: hasCue('beetle-glow') ? [1, 1.45, 1] : [1, 1.15, 1],
              }}
              transition={{duration: 4.2, repeat: Infinity}}
            />
          </>
        )}

        {/* Ch 9: The Spoon Kingdom — Subtle bobbing spoon glints */}
        {sceneTheme === 'spoon-kingdom' && !reducedMotion && (
          <>
            {[0, 1, 2].map((idx) => (
              <motion.svg
                key={`spoon-${idx}`}
                viewBox="0 0 24 64"
                className="absolute h-14 w-6 opacity-65"
                style={{
                  left: `${18 + idx * 28}%`,
                  bottom: `${14 + (idx % 2) * 16}%`,
                }}
                animate={{
                  rotate:
                    hasCue('spoon-talk') || hasCue('spoons-peek')
                      ? [-14, 14, -14]
                      : [-5, 5, -5],
                  y: [0, -10, 0],
                }}
                transition={{
                  duration: 3.4 + idx * 0.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <ellipse
                  cx="12"
                  cy="14"
                  rx="7"
                  ry="10"
                  fill="rgba(226, 232, 240, 0.78)"
                  stroke="rgba(100, 116, 139, 0.6)"
                  strokeWidth="1.2"
                />
                <rect
                  x="10.2"
                  y="24"
                  width="3.6"
                  height="32"
                  rx="1.8"
                  fill="rgba(226, 232, 240, 0.78)"
                />
              </motion.svg>
            ))}
          </>
        )}

        {/* Ch 10: The Empty Page — Threshold light & emerging cloud house */}
        {sceneTheme === 'empty-page' && !reducedMotion && (
          <>
            <motion.div
              className="absolute right-[16%] top-[24%] h-28 w-28 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(253, 230, 138, 0.45), transparent 72%)',
              }}
              animate={{
                scale: hasCue('doorway-magic') ? [1, 1.35, 1] : [0.95, 1.15, 0.95],
                opacity: [0.45, 0.9, 0.45],
              }}
              transition={{duration: 4.5, repeat: Infinity}}
            />
          </>
        )}

        {/* Ch 11: The First Night — Twinkling stars & drifting sky whale silhouette */}
        {sceneTheme === 'first-night' && !reducedMotion && (
          <>
            <motion.svg
              viewBox="0 0 100 44"
              className="absolute left-[18%] top-[18%] h-12 w-28 opacity-75"
              animate={{
                x: hasCue('sky-whale') ? [-15, 45, -15] : [-8, 16, -8],
                y: [0, -10, 0],
                opacity: hasCue('sky-whale') ? [0.6, 1, 0.6] : [0.35, 0.65, 0.35],
              }}
              transition={{duration: 9, repeat: Infinity, ease: 'easeInOut'}}
            >
              <path
                d="M12 24C22 10 50 8 72 18C82 22 90 14 94 10C92 20 86 24 80 26C86 30 92 34 90 38C82 34 74 28 66 28C46 32 22 32 12 24Z"
                fill="rgba(224, 242, 254, 0.55)"
                stroke="rgba(254, 240, 138, 0.65)"
                strokeWidth="1"
              />
            </motion.svg>
          </>
        )}
      </motion.div>

      {/* Subtle tactile interaction hint when hovering illustration */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/15 to-transparent" />
    </div>
  );
}

import {BookOpen, RotateCcw, Sparkles, Volume2} from 'lucide-react';
import {motion, MotionValue, useReducedMotion} from 'motion/react';
import {useEffect, useRef, useState} from 'react';
import {BookPage} from '../data/bookContent';
import {LivingSceneLayer} from './LivingSceneLayer';
import {SketchPadPage} from './SketchPadPage';

interface BookPageViewProps {
  page: BookPage | null;
  side: 'left' | 'right';
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
  landingKey: number;
  activePageId: string | null;
  activeLineIndex: number;
  activeCue: string | null;
  reachedCues: Set<string>;
  isSpeaking: boolean;
  isFlipping?: boolean;
  onOpenBook?: () => void;
  onRestartBook?: () => void;
  onReadPage?: (page: BookPage) => void;
  onLineClick?: (page: BookPage, lineIndex: number) => void;
}

export function BookPageView({
  page,
  side,
  pointerX,
  pointerY,
  landingKey,
  activePageId,
  activeLineIndex,
  activeCue,
  reachedCues,
  isSpeaking,
  isFlipping = false,
  onOpenBook,
  onRestartBook,
  onReadPage,
  onLineClick,
}: BookPageViewProps) {
  const reducedMotion = useReducedMotion();
  const proseContainerRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const [ownerName, setOwnerName] = useState<string>(() => {
    try {
      return localStorage.getItem('awr-owner-name') ?? '';
    } catch {
      return '';
    }
  });

  const pageId = page?.id ?? null;
  const isThisPageNarrating = pageId !== null && activePageId === pageId;

  // Reset prose scroll position cleanly when a new page opens
  useEffect(() => {
    const el = proseContainerRef.current;
    if (el) {
      el.scrollTop = 0;
    }
  }, [pageId, landingKey]);

  // Smoothly scroll book prose to keep the currently read line comfortably centered
  useEffect(() => {
    if (!isThisPageNarrating || activeLineIndex < 0) return;
    const container = proseContainerRef.current;
    const activeEl = lineRefs.current[activeLineIndex];
    if (!container || !activeEl) return;

    const targetTop = Math.max(
      0,
      activeEl.offsetTop - container.clientHeight * 0.36
    );
    container.scrollTo({
      top: targetTop,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [isThisPageNarrating, activeLineIndex, reducedMotion]);

  if (!page) {
    return (
      <div className="h-full w-full bg-transparent" aria-hidden="true" />
    );
  }

  const handleOwnerChange = (val: string) => {
    setOwnerName(val);
    try {
      localStorage.setItem('awr-owner-name', val);
    } catch {
      // Ignore storage error
    }
  };

  // Gutter shading near the center spine
  const gutterOverlay =
    page.kind !== 'cover' && page.kind !== 'back-cover' ? (
      <div
        className={`pointer-events-none absolute inset-y-0 w-10 z-20 ${
          side === 'left'
            ? 'right-0 gutter-shadow-left'
            : 'left-0 gutter-shadow-right'
        }`}
      />
    ) : null;

  // 1. Front Cover
  if (page.kind === 'cover') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-r-xl border border-amber-950/30 shadow-inner">
        <LivingSceneLayer
          image={page.image!}
          alt="A World Without Rules Cover"
          sceneTheme="cover"
          pointerX={pointerX}
          pointerY={pointerY}
          landingKey={landingKey}
          activeCue={activeCue}
          reachedCues={reachedCues}
          isSpeaking={isSpeaking}
          isCover
        />
        {/* Spine groove on left of closed cover */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-black/45 via-black/15 to-transparent" />
        {onOpenBook && (
          <div className="absolute inset-x-0 bottom-5 z-30 flex justify-center px-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenBook();
              }}
              className="group inline-flex items-center gap-2 rounded-full border border-amber-100/45 bg-stone-950/75 px-5 py-2.5 font-sans text-xs font-medium tracking-wide text-amber-50 shadow-lg backdrop-blur-md transition-all hover:bg-stone-900 hover:scale-[1.03]"
            >
              <BookOpen className="h-4 w-4 text-amber-300 transition-transform group-hover:scale-110" />
              Open the Book
            </button>
          </div>
        )}
      </div>
    );
  }

  // 2. Back Cover
  if (page.kind === 'back-cover') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-l-xl border border-amber-950/30 shadow-inner">
        <LivingSceneLayer
          image={page.image!}
          alt="A World Without Rules Back Cover"
          sceneTheme="back-cover"
          pointerX={pointerX}
          pointerY={pointerY}
          landingKey={landingKey}
          activeCue={activeCue}
          reachedCues={reachedCues}
          isSpeaking={isSpeaking}
          isCover
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-black/45 via-black/15 to-transparent" />
        <div className="absolute inset-x-0 bottom-6 z-30 flex flex-col items-center gap-3 px-6 text-center">
          <div className="rounded-2xl border border-amber-100/35 bg-stone-950/70 px-5 py-3.5 backdrop-blur-md">
            <p className="font-display text-base italic text-amber-100">
              There are no wrong ways to wonder.
            </p>
            {onRestartBook && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRestartBook();
                }}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 px-4 py-1.5 font-sans text-xs font-semibold text-stone-900 transition-transform hover:scale-105"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Read Again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. This Book Belongs To
  if (page.kind === 'belongs-to') {
    return (
      <div className="relative h-full w-full overflow-hidden paper-surface">
        <LivingSceneLayer
          image={page.image!}
          alt="This Book Belongs To"
          sceneTheme="belongs-to"
          pointerX={pointerX}
          pointerY={pointerY}
          landingKey={landingKey}
          activeCue={activeCue}
          reachedCues={reachedCues}
          isSpeaking={isSpeaking}
        />
        <div
          data-no-swipe="true"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute inset-x-[15%] top-[39.5%] z-30 flex flex-col items-center"
        >
          <input
            type="text"
            value={ownerName}
            onChange={(e) => handleOwnerChange(e.target.value)}
            placeholder="Write your name here..."
            aria-label="This book belongs to"
            maxLength={32}
            className="w-full select-text rounded-xl border border-stone-700/30 bg-[#faf6ed]/94 px-3 py-1.5 text-center font-display text-lg sm:text-xl italic text-stone-900 shadow-sm placeholder:text-stone-500/80 focus:border-stone-900 focus:bg-[#faf6ed] focus:outline-none backdrop-blur-[2px]"
          />
        </div>
        {gutterOverlay}
      </div>
    );
  }

  // 4. Dedication ("For Imogene")
  if (page.kind === 'dedication') {
    return (
      <div className="relative h-full w-full overflow-hidden paper-surface">
        <LivingSceneLayer
          image={page.image!}
          alt="For Imogene Dedication"
          sceneTheme="dedication"
          pointerX={pointerX}
          pointerY={pointerY}
          landingKey={landingKey}
          activeCue={activeCue}
          reachedCues={reachedCues}
          isSpeaking={isSpeaking}
        />
        {gutterOverlay}
      </div>
    );
  }

  // 5. Full-Bleed Living Story Illustration
  if (page.kind === 'illustration') {
    return (
      <div className="relative h-full w-full overflow-hidden paper-surface">
        <LivingSceneLayer
          image={page.image!}
          alt={page.title || 'Story Illustration'}
          sceneTheme={page.sceneTheme}
          pointerX={pointerX}
          pointerY={pointerY}
          landingKey={landingKey}
          activeCue={activeCue}
          reachedCues={reachedCues}
          isSpeaking={isSpeaking}
        />
        {gutterOverlay}
      </div>
    );
  }

  // 6. Interactive Framed Sketchbook Canvas
  if (page.kind === 'sketch-canvas') {
    return (
      <div className="relative h-full w-full overflow-hidden paper-surface">
        <SketchPadPage
          chapterNumber={page.chapterNumber ?? 1}
          title={page.title ?? 'Your Drawing'}
          frameImage={page.image!}
          isFlipping={isFlipping}
        />
        {gutterOverlay}
      </div>
    );
  }

  // 7. Bordered Text Pages (Note for Parents / Before We Begin) & Story / Activity Prose Pages
  const isBorderedText =
    page.kind === 'note-parents' || page.kind === 'before-begin';
  const lines = page.lines ?? [];

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden paper-surface">
      {isBorderedText && page.image && (
        <img
          src={page.image}
          alt=""
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
        />
      )}

      <div
        className={`relative z-10 flex h-full min-h-0 flex-col ${
          isBorderedText
            ? 'mx-[11%] my-[9.5%] rounded-[22px] border border-stone-700/30 bg-[#faf6ed]/96 px-4 py-3 shadow-[0_4px_20px_rgba(52,38,24,0.12)] backdrop-blur-sm sm:px-5 sm:py-3.5'
            : 'px-8 py-4 sm:px-10 sm:py-5'
        }`}
      >
        {/* Top Kicker & Narrate Page Trigger */}
        <div className="flex shrink-0 items-center justify-between gap-2 pb-1">
          <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-500">
            {page.kicker || (page.kind === 'note-parents' ? 'Foreword' : '')}
          </span>
          {page.narrationText && onReadPage && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReadPage(page);
              }}
              aria-label={`Read ${page.title || 'this page'} aloud`}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-sans text-[11px] font-medium transition-colors ${
                isThisPageNarrating && isSpeaking
                  ? 'bg-amber-800/15 text-amber-900'
                  : 'text-stone-500 hover:bg-stone-200/60 hover:text-stone-800'
              }`}
            >
              <Volume2 className="h-3.5 w-3.5" />
              {isThisPageNarrating && isSpeaking ? 'Reading' : 'Listen'}
            </button>
          )}
        </div>

        {/* Page Title with spring entrance */}
        {page.title && (
          <motion.div
            key={`title-${page.id}-${landingKey}`}
            initial={reducedMotion ? false : {opacity: 0, y: 10}}
            animate={{opacity: 1, y: 0}}
            transition={{type: 'spring', stiffness: 140, damping: 18}}
            className="mb-1.5 shrink-0"
          >
            <h2
              className={`font-display font-semibold tracking-tight text-stone-900 ${
                isBorderedText
                  ? 'text-center text-sm sm:text-base'
                  : 'text-lg sm:text-[1.4rem] leading-tight'
              }`}
            >
              {page.title}
            </h2>
            <div
              className={`mt-1 h-px bg-gradient-to-r from-stone-400/50 via-amber-700/40 to-transparent ${
                isBorderedText ? 'mx-auto w-20' : 'w-16'
              }`}
            />
          </motion.div>
        )}

        {/* Living Prose Lines (No side scrollbar; stays strictly inside plain space and auto-scrolls smoothly when read) */}
        <div
          ref={proseContainerRef}
          onWheel={(e) => e.stopPropagation()}
          className={`no-scrollbar relative min-h-0 flex-1 overflow-y-auto font-serif ${
            isBorderedText
              ? page.kind === 'note-parents'
                ? 'text-[9.8px] sm:text-[10.6px] lg:text-[11.2px] leading-[1.34] text-stone-800'
                : 'text-[10.8px] sm:text-[11.8px] lg:text-[12.4px] leading-[1.42] text-stone-800'
              : page.kind === 'activity'
                ? 'text-[11.6px] sm:text-[12.5px] lg:text-[13px] leading-[1.4] text-stone-800'
                : 'text-[11.8px] sm:text-[12.8px] lg:text-[13.4px] leading-[1.42] text-stone-800'
          }`}
        >
          {lines.map((line, idx) => {
            const isActive =
              isThisPageNarrating && activeLineIndex === idx;
            const isPast =
              isThisPageNarrating &&
              activeLineIndex > -1 &&
              idx < activeLineIndex;
            const isFuture =
              isThisPageNarrating &&
              activeLineIndex > -1 &&
              idx > activeLineIndex;

            return (
              <motion.p
                ref={(el) => {
                  lineRefs.current[idx] = el;
                }}
                key={`${page.id}-line-${idx}-${landingKey}`}
                initial={
                  reducedMotion
                    ? false
                    : {opacity: 0, y: 9, filter: 'blur(1.5px)'}
                }
                animate={{
                  opacity: isFuture ? 0.52 : isPast ? 0.86 : 1,
                  y: isActive && !reducedMotion ? -1.5 : 0,
                  scale: isActive && !reducedMotion ? 1.01 : 1,
                  filter: 'blur(0px)',
                }}
                transition={{
                  opacity: {duration: 0.35},
                  y: {
                    type: 'spring',
                    stiffness: 150,
                    damping: 18,
                    delay: isActive ? 0 : Math.min(idx * 0.045, 0.55),
                  },
                  filter: {
                    duration: 0.4,
                    delay: Math.min(idx * 0.045, 0.55),
                  },
                }}
                onClick={(e) => {
                  if (!onLineClick) return;
                  e.stopPropagation();
                  onLineClick(page, idx);
                }}
                className={`origin-left rounded-md px-1 py-[1px] transition-colors ${
                  line.paragraphBreak ? 'mt-1.5' : 'mt-[1px]'
                } ${line.isDialogue ? 'italic' : ''} ${
                  onLineClick ? 'cursor-pointer hover:bg-amber-900/5' : ''
                } ${
                  isActive
                    ? 'bg-amber-200/45 text-stone-950 shadow-[0_1px_10px_rgba(217,119,6,0.12)]'
                    : ''
                }`}
              >
                {line.text}
              </motion.p>
            );
          })}

          {/* Activity Bullet Prompts */}
          {page.activityBullets && page.activityBullets.length > 0 && (
            <motion.ul
              key={`bullets-${page.id}-${landingKey}`}
              initial={reducedMotion ? false : {opacity: 0, y: 10}}
              animate={{opacity: 1, y: 0}}
              transition={{delay: 0.35, duration: 0.45}}
              className="mt-2 space-y-1 border-t border-stone-300/60 pt-2"
            >
              {page.activityBullets.map((item, bIdx) => (
                <li
                  key={bIdx}
                  className="flex items-start gap-2 text-[12px] text-stone-700"
                >
                  <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-amber-700/75" />
                  <span>{item}</span>
                </li>
              ))}
            </motion.ul>
          )}
        </div>

        {/* Page Number Footer */}
        <div className="mt-1 flex shrink-0 items-center justify-between pt-1 font-sans text-[10.5px] tabular-nums text-stone-400">
          {side === 'left' ? (
            <>
              <span>{page.pageNumber}</span>
              <span className="italic font-serif text-[10px] text-stone-400/80">
                A World Without Rules
              </span>
            </>
          ) : (
            <>
              <span className="italic font-serif text-[10px] text-stone-400/80">
                R.M. Isherwood
              </span>
              <span>{page.pageNumber}</span>
            </>
          )}
        </div>
      </div>

      {gutterOverlay}
    </div>
  );
}

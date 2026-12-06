import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import {useCallback, useEffect, useRef, useState} from 'react';
import {BOOK_SPREADS, BookPage} from '../data/bookContent';
import {playPageFlipSound} from '../utils/soundEffects';
import {BookPageView} from './BookPageView';

interface Book3DProps {
  spreadIndex: number;
  onSpreadChange: (nextIndex: number) => void;
  soundEnabled: boolean;
  activePageId: string | null;
  activeLineIndex: number;
  activeCue: string | null;
  reachedCues: Set<string>;
  isSpeaking: boolean;
  onReadPage: (page: BookPage) => void;
  onLineClick: (page: BookPage, lineIndex: number) => void;
}

interface ActiveFlip {
  direction: 'next' | 'prev';
  fromIndex: number;
  toIndex: number;
  fromSide?: 'left' | 'right';
  toSide?: 'left' | 'right';
}

export function Book3D({
  spreadIndex,
  onSpreadChange,
  soundEnabled,
  activePageId,
  activeLineIndex,
  activeCue,
  reachedCues,
  isSpeaking,
  onReadPage,
  onLineClick,
}: Book3DProps) {
  const reducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [isCompact, setIsCompact] = useState(false);
  const [mobileSide, setMobileSide] = useState<'left' | 'right'>('right');
  const [activeFlip, setActiveFlip] = useState<ActiveFlip | null>(null);
  const [landingKey, setLandingKey] = useState(0);
  const [cornerHover, setCornerHover] = useState<'left' | 'right' | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 719px)');
    const update = () => setIsCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Ensure mobileSide always points to a non-null page on current spread
  useEffect(() => {
    const s = BOOK_SPREADS[spreadIndex];
    if (!s) return;
    if (mobileSide === 'left' && !s.left && s.right) {
      setMobileSide('right');
    } else if (mobileSide === 'right' && !s.right && s.left) {
      setMobileSide('left');
    }
  }, [spreadIndex, mobileSide]);

  // Normalized pointer coordinates (-1..1) for multi-plane parallax & subtle book tilt
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const bookTiltX = useSpring(useTransform(pointerY, [-1, 1], [5.5, 2]), {
    stiffness: 110,
    damping: 22,
  });
  const bookTiltY = useSpring(useTransform(pointerX, [-1, 1], [-2.5, 2.5]), {
    stiffness: 110,
    damping: 22,
  });

  // Core 3D page-flip MotionValue: 0 = resting on right, 1 = flipped -180deg onto left
  const flipProgress = useMotionValue(0);

  const leafRotateY = useTransform(flipProgress, [0, 1], [0, -180]);
  const leafLiftZ = useTransform(flipProgress, [0, 0.5, 1], [2, 34, 2]);
  const foldHighlightOpacity = useTransform(
    flipProgress,
    [0, 0.45, 0.55, 1],
    [0, 0.36, 0.36, 0]
  );
  const rightUnderShadow = useTransform(flipProgress, [0, 0.45, 1], [0.4, 0.16, 0]);
  const leftUnderShadow = useTransform(flipProgress, [0, 0.55, 1], [0, 0.16, 0.4]);

  // Compact single-page rotation (0 -> -110deg swing reveal)
  const compactRotateY = useTransform(flipProgress, [0, 1], [0, -108]);
  const compactOpacity = useTransform(flipProgress, [0, 0.65, 1], [1, 0.85, 0]);

  const dragMetaRef = useRef<{
    startX: number;
    width: number;
    direction: 'next' | 'prev';
    fromIndex: number;
    toIndex: number;
    fromSide?: 'left' | 'right';
    toSide?: 'left' | 'right';
  } | null>(null);

  const animControlsRef = useRef<{stop: () => void} | null>(null);

  const commitFlip = useCallback(
    (targetIndex: number, targetSide?: 'left' | 'right') => {
      dragMetaRef.current = null;
      setActiveFlip(null);
      setIsDragging(false);
      if (targetSide) {
        setMobileSide(targetSide);
      }
      if (targetIndex !== spreadIndex) {
        onSpreadChange(targetIndex);
      }
      setLandingKey((k) => k + 1);
    },
    [onSpreadChange, spreadIndex]
  );

  const resolveFlipTarget = useCallback(
    (
      direction: 'next' | 'prev',
      explicitTargetIndex?: number
    ): {
      toIndex: number;
      fromSide?: 'left' | 'right';
      toSide?: 'left' | 'right';
    } | null => {
      if (explicitTargetIndex !== undefined) {
        if (
          explicitTargetIndex < 0 ||
          explicitTargetIndex >= BOOK_SPREADS.length ||
          explicitTargetIndex === spreadIndex
        ) {
          return null;
        }
        const targetSpread = BOOK_SPREADS[explicitTargetIndex];
        return {
          toIndex: explicitTargetIndex,
          fromSide: mobileSide,
          toSide: targetSpread.left ? 'left' : 'right',
        };
      }

      if (!isCompact) {
        const toIndex =
          direction === 'next' ? spreadIndex + 1 : spreadIndex - 1;
        if (toIndex < 0 || toIndex >= BOOK_SPREADS.length) return null;
        return {toIndex};
      }

      const cur = BOOK_SPREADS[spreadIndex];
      if (direction === 'next') {
        if (mobileSide === 'left' && cur.right) {
          return {toIndex: spreadIndex, fromSide: 'left', toSide: 'right'};
        }
        const nextIdx = spreadIndex + 1;
        if (nextIdx >= BOOK_SPREADS.length) return null;
        const nextSpread = BOOK_SPREADS[nextIdx];
        return {
          toIndex: nextIdx,
          fromSide: mobileSide,
          toSide: nextSpread.left ? 'left' : 'right',
        };
      } else {
        if (mobileSide === 'right' && cur.left) {
          return {toIndex: spreadIndex, fromSide: 'right', toSide: 'left'};
        }
        const prevIdx = spreadIndex - 1;
        if (prevIdx < 0) return null;
        const prevSpread = BOOK_SPREADS[prevIdx];
        return {
          toIndex: prevIdx,
          fromSide: mobileSide,
          toSide: prevSpread.right ? 'right' : 'left',
        };
      }
    },
    [isCompact, mobileSide, spreadIndex]
  );

  const triggerFlip = useCallback(
    (direction: 'next' | 'prev', explicitTargetIndex?: number) => {
      if (activeFlip) return;
      const resolved = resolveFlipTarget(direction, explicitTargetIndex);
      if (!resolved) return;

      if (soundEnabled) {
        playPageFlipSound(direction);
      }

      if (reducedMotion) {
        commitFlip(resolved.toIndex, resolved.toSide);
        return;
      }

      setActiveFlip({
        direction,
        fromIndex: spreadIndex,
        toIndex: resolved.toIndex,
        fromSide: resolved.fromSide,
        toSide: resolved.toSide,
      });

      const startVal = direction === 'next' ? 0 : 1;
      const endVal = direction === 'next' ? 1 : 0;
      flipProgress.set(startVal);

      animControlsRef.current?.stop();
      animControlsRef.current = animate(flipProgress, endVal, {
        type: 'spring',
        stiffness: 92,
        damping: 19,
        mass: 1.12,
        restDelta: 0.002,
        onComplete: () => {
          commitFlip(resolved.toIndex, resolved.toSide);
        },
      });
    },
    [
      activeFlip,
      commitFlip,
      flipProgress,
      reducedMotion,
      resolveFlipTarget,
      soundEnabled,
      spreadIndex,
    ]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        triggerFlip('next');
      } else if (e.key === 'ArrowLeft') {
        triggerFlip('prev');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [triggerFlip]);

  useEffect(() => {
    const onFlipEvent = (e: Event) => {
      const detail = (
        e as CustomEvent<{direction: 'next' | 'prev'; toIndex?: number}>
      ).detail;
      triggerFlip(detail.direction, detail.toIndex);
    };
    window.addEventListener('book-flip-request', onFlipEvent);
    return () => window.removeEventListener('book-flip-request', onFlipEvent);
  }, [triggerFlip]);

  const finishDrag = useCallback(
    (clientX: number, cancelled = false) => {
      const drag = dragMetaRef.current;
      if (!drag) {
        setIsDragging(false);
        return;
      }
      dragMetaRef.current = null;
      setIsDragging(false);

      const moved = Math.abs(clientX - drag.startX);
      const current = flipProgress.get();

      const shouldComplete =
        !cancelled &&
        (moved < 10
          ? true
          : drag.direction === 'next'
            ? current > 0.32
            : current < 0.68);

      animControlsRef.current?.stop();

      if (shouldComplete) {
        if (soundEnabled) playPageFlipSound(drag.direction);
        const targetVal = drag.direction === 'next' ? 1 : 0;
        animControlsRef.current = animate(flipProgress, targetVal, {
          type: 'spring',
          stiffness: 105,
          damping: 20,
          onComplete: () => commitFlip(drag.toIndex, drag.toSide),
        });
      } else {
        const resetVal = drag.direction === 'next' ? 0 : 1;
        animControlsRef.current = animate(flipProgress, resetVal, {
          type: 'spring',
          stiffness: 130,
          damping: 22,
          onComplete: () => {
            setActiveFlip(null);
          },
        });
      }
    },
    [commitFlip, flipProgress, soundEnabled]
  );

  // Global window pointer listeners guarantee page drag ALWAYS releases on mouse/touch up, cancel, or blur
  useEffect(() => {
    if (!isDragging) return;

    const handleWindowMove = (e: PointerEvent) => {
      const drag = dragMetaRef.current;
      if (!drag) return;
      const deltaX = e.clientX - drag.startX;
      const ratio =
        drag.direction === 'next'
          ? Math.max(0.02, Math.min(0.98, -deltaX / (drag.width * 0.52)))
          : Math.max(0.02, Math.min(0.98, 1 - deltaX / (drag.width * 0.52)));
      flipProgress.set(ratio);
    };

    const handleWindowUp = (e: PointerEvent) => {
      finishDrag(e.clientX, false);
    };

    const handleWindowCancel = (e: Event) => {
      const clientX =
        e instanceof PointerEvent
          ? e.clientX
          : dragMetaRef.current?.startX ?? 0;
      finishDrag(clientX, true);
    };

    window.addEventListener('pointermove', handleWindowMove);
    window.addEventListener('pointerup', handleWindowUp);
    window.addEventListener('pointercancel', handleWindowCancel);
    window.addEventListener('blur', handleWindowCancel);

    return () => {
      window.removeEventListener('pointermove', handleWindowMove);
      window.removeEventListener('pointerup', handleWindowUp);
      window.removeEventListener('pointercancel', handleWindowCancel);
      window.removeEventListener('blur', handleWindowCancel);
    };
  }, [finishDrag, flipProgress, isDragging]);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerX.set(Math.max(-1, Math.min(1, nx)));
    pointerY.set(Math.max(-1, Math.min(1, ny)));

    if (!isDragging && !activeFlip && !isCompact) {
      if (nx > 0.72 && ny > 0.35 && spreadIndex < BOOK_SPREADS.length - 1) {
        setCornerHover('right');
      } else if (nx < -0.72 && ny > 0.35 && spreadIndex > 0) {
        setCornerHover('left');
      } else if (cornerHover !== null) {
        setCornerHover(null);
      }
    }
  };

  const handleEdgePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    direction: 'next' | 'prev'
  ) => {
    if (activeFlip || isDragging) return;
    e.stopPropagation();

    if (reducedMotion) {
      triggerFlip(direction);
      return;
    }

    const resolved = resolveFlipTarget(direction);
    if (!resolved) return;

    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;

    animControlsRef.current?.stop();
    setCornerHover(null);
    setIsDragging(true);
    dragMetaRef.current = {
      startX: e.clientX,
      width: rect.width,
      direction,
      fromIndex: spreadIndex,
      toIndex: resolved.toIndex,
      fromSide: resolved.fromSide,
      toSide: resolved.toSide,
    };
    setActiveFlip({
      direction,
      fromIndex: spreadIndex,
      toIndex: resolved.toIndex,
      fromSide: resolved.fromSide,
      toSide: resolved.toSide,
    });
    flipProgress.set(direction === 'next' ? 0.03 : 0.97);
  };

  // Compact single-page mobile view
  if (isCompact) {
    const currentSpread = BOOK_SPREADS[spreadIndex];
    const currentPage =
      mobileSide === 'left'
        ? currentSpread.left ?? currentSpread.right
        : currentSpread.right ?? currentSpread.left;

    const underlyingPage = activeFlip
      ? activeFlip.direction === 'next'
        ? BOOK_SPREADS[activeFlip.toIndex][activeFlip.toSide ?? 'right'] ??
          BOOK_SPREADS[activeFlip.toIndex].left
        : BOOK_SPREADS[activeFlip.fromIndex][activeFlip.fromSide ?? 'left'] ??
          BOOK_SPREADS[activeFlip.fromIndex].right
      : currentPage;

    const swingingPage = activeFlip
      ? activeFlip.direction === 'next'
        ? BOOK_SPREADS[activeFlip.fromIndex][activeFlip.fromSide ?? 'right'] ??
          BOOK_SPREADS[activeFlip.fromIndex].left
        : BOOK_SPREADS[activeFlip.toIndex][activeFlip.toSide ?? 'left'] ??
          BOOK_SPREADS[activeFlip.toIndex].right
      : null;

    const canPrev = Boolean(resolveFlipTarget('prev'));
    const canNext = Boolean(resolveFlipTarget('next'));

    return (
      <div
        ref={stageRef}
        onPointerMove={handleStagePointerMove}
        className="book-stage-3d relative mx-auto flex items-center justify-center px-3"
      >
        <div
          className="preserve-3d relative aspect-[0.627/1]"
          style={{width: 'min(90vw, calc(70vh * 0.627), 430px)'}}
        >
          <div className="pointer-events-none absolute -bottom-4 inset-x-3 top-4 rounded-2xl bg-black/55 blur-xl" />

          <div className="absolute inset-0 overflow-hidden rounded-xl shadow-2xl">
            <BookPageView
              page={underlyingPage}
              side={mobileSide}
              pointerX={pointerX}
              pointerY={pointerY}
              landingKey={landingKey}
              activePageId={activePageId}
              activeLineIndex={activeLineIndex}
              activeCue={activeCue}
              reachedCues={reachedCues}
              isSpeaking={isSpeaking}
              isFlipping={Boolean(activeFlip)}
              onOpenBook={() => triggerFlip('next')}
              onRestartBook={() => triggerFlip('prev', 0)}
              onReadPage={onReadPage}
              onLineClick={onLineClick}
            />
          </div>

          {activeFlip && swingingPage && (
            <motion.div
              style={{
                rotateY: compactRotateY,
                opacity: compactOpacity,
                transformOrigin: 'left center',
              }}
              className="preserve-3d pointer-events-none absolute inset-0 z-40 overflow-hidden rounded-xl shadow-2xl"
            >
              <BookPageView
                page={swingingPage}
                side={mobileSide}
                pointerX={pointerX}
                pointerY={pointerY}
                landingKey={landingKey}
                activePageId={activePageId}
                activeLineIndex={activeLineIndex}
                activeCue={activeCue}
                reachedCues={reachedCues}
                isSpeaking={false}
                isFlipping
              />
            </motion.div>
          )}

          {canPrev && !activeFlip && (
            <div
              role="button"
              tabIndex={0}
              aria-label="Previous page"
              onPointerDown={(e) => handleEdgePointerDown(e, 'prev')}
              className="absolute inset-y-0 left-0 z-30 w-10 touch-none"
            />
          )}
          {canNext && !activeFlip && (
            <div
              role="button"
              tabIndex={0}
              aria-label="Next page"
              onPointerDown={(e) => handleEdgePointerDown(e, 'next')}
              className="absolute inset-y-0 right-0 z-30 w-10 touch-none"
            />
          )}
        </div>
      </div>
    );
  }

  // Desktop / Tablet Two-Page 3D Spread
  const currentSpread = BOOK_SPREADS[spreadIndex];
  const isCoverClosed = spreadIndex === 0 && !activeFlip;
  const isBackClosed = spreadIndex === BOOK_SPREADS.length - 1 && !activeFlip;

  let baseLeftPage: BookPage | null = currentSpread.left;
  let baseRightPage: BookPage | null = currentSpread.right;
  let leafFrontPage: BookPage | null = null;
  let leafBackPage: BookPage | null = null;

  if (activeFlip) {
    const fromSpread = BOOK_SPREADS[activeFlip.fromIndex];
    const toSpread = BOOK_SPREADS[activeFlip.toIndex];

    if (activeFlip.direction === 'next') {
      baseLeftPage = fromSpread.left;
      baseRightPage = toSpread.right;
      leafFrontPage = fromSpread.right;
      leafBackPage = toSpread.left;
    } else {
      baseLeftPage = toSpread.left;
      baseRightPage = fromSpread.right;
      leafFrontPage = toSpread.right;
      leafBackPage = fromSpread.left;
    }
  }

  const bookCenterOffset = isCoverClosed
    ? '-25%'
    : isBackClosed
      ? '25%'
      : '0%';

  const progressRatio = spreadIndex / (BOOK_SPREADS.length - 1);
  const leftEdgePages = Math.max(2, Math.round(progressRatio * 10));
  const rightEdgePages = Math.max(2, Math.round((1 - progressRatio) * 10));

  return (
    <div
      ref={stageRef}
      onPointerMove={handleStagePointerMove}
      onPointerLeave={() => {
        pointerX.set(0);
        pointerY.set(0);
        setCornerHover(null);
      }}
      className="book-stage-3d relative mx-auto flex w-full items-center justify-center px-3 sm:px-6"
    >
      <motion.div
        animate={{x: bookCenterOffset}}
        transition={{type: 'spring', stiffness: 90, damping: 20}}
        style={{
          width: 'min(96vw, calc(76vh * 1.253), 1080px)',
          ...(reducedMotion
            ? {}
            : {
                rotateX: bookTiltX,
                rotateY: bookTiltY,
              }),
        }}
        className="preserve-3d relative aspect-[1.253/1]"
      >
        {/* Soft physical desk shadow underneath book */}
        <div
          className={`pointer-events-none absolute -bottom-5 top-4 rounded-2xl bg-black/55 blur-2xl transition-all duration-500 ${
            isCoverClosed
              ? 'left-1/2 right-2'
              : isBackClosed
                ? 'left-2 right-1/2'
                : 'inset-x-3'
          }`}
        />

        {/* Hardcover Leather/Linen Backing Board when book is open */}
        {!isCoverClosed && !isBackClosed && (
          <div className="pointer-events-none absolute -inset-x-2 -inset-y-1.5 rounded-2xl bg-[#3c2d23] shadow-[0_18px_40px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.12)]" />
        )}

        {/* Stacked paper deck thickness on Left & Right */}
        {!isCoverClosed && baseLeftPage && (
          <div
            className="pointer-events-none absolute inset-y-1 -left-1.5 w-2 rounded-l-sm bg-gradient-to-r from-[#d8cfb9] to-[#f4efe2]"
            style={{
              boxShadow: `-${Math.min(leftEdgePages, 6)}px 0 0 #cfc4ab`,
            }}
          />
        )}
        {!isBackClosed && baseRightPage && (
          <div
            className="pointer-events-none absolute inset-y-1 -right-1.5 w-2 rounded-r-sm bg-gradient-to-l from-[#d8cfb9] to-[#f4efe2]"
            style={{
              boxShadow: `${Math.min(rightEdgePages, 6)}px 0 0 #cfc4ab`,
            }}
          />
        )}

        {/* STATIONARY LEFT BASE PAGE */}
        <div className="absolute inset-y-0 left-0 w-1/2 overflow-hidden rounded-l-lg">
          <BookPageView
            page={baseLeftPage}
            side="left"
            pointerX={pointerX}
            pointerY={pointerY}
            landingKey={landingKey}
            activePageId={activePageId}
            activeLineIndex={activeLineIndex}
            activeCue={activeCue}
            reachedCues={reachedCues}
            isSpeaking={isSpeaking}
            isFlipping={Boolean(activeFlip)}
            onRestartBook={() => triggerFlip('prev', 0)}
            onReadPage={onReadPage}
            onLineClick={onLineClick}
          />
          {activeFlip && (
            <motion.div
              style={{opacity: leftUnderShadow}}
              className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/75 via-black/30 to-transparent"
            />
          )}
        </div>

        {/* STATIONARY RIGHT BASE PAGE */}
        <div className="absolute inset-y-0 right-0 w-1/2 overflow-hidden rounded-r-lg">
          <BookPageView
            page={baseRightPage}
            side="right"
            pointerX={pointerX}
            pointerY={pointerY}
            landingKey={landingKey}
            activePageId={activePageId}
            activeLineIndex={activeLineIndex}
            activeCue={activeCue}
            reachedCues={reachedCues}
            isSpeaking={isSpeaking}
            isFlipping={Boolean(activeFlip)}
            onOpenBook={() => triggerFlip('next')}
            onReadPage={onReadPage}
            onLineClick={onLineClick}
          />
          {activeFlip && (
            <motion.div
              style={{opacity: rightUnderShadow}}
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent"
            />
          )}
        </div>

        {/* Subtle resting corner curl affordance */}
        {!activeFlip && cornerHover === 'right' && baseRightPage && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            className="pointer-events-none absolute bottom-0 right-0 z-20 h-14 w-14 origin-bottom-right rounded-tl-2xl bg-gradient-to-tl from-stone-400/45 via-amber-50/75 to-transparent shadow-md"
          />
        )}
        {!activeFlip && cornerHover === 'left' && baseLeftPage && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            className="pointer-events-none absolute bottom-0 left-0 z-20 h-14 w-14 origin-bottom-left rounded-tr-2xl bg-gradient-to-tr from-stone-400/45 via-amber-50/75 to-transparent shadow-md"
          />
        )}

        {/* 3D HINGED TURNING LEAF */}
        {activeFlip && (
          <motion.div
            style={{
              rotateY: leafRotateY,
              z: leafLiftZ,
              transformOrigin: 'left center',
            }}
            className="preserve-3d pointer-events-none absolute inset-y-0 left-1/2 z-40 w-1/2 will-change-transform"
          >
            {/* Front of turning leaf (visible 0deg -> -90deg) */}
            <div className="backface-hidden absolute inset-0 overflow-hidden rounded-r-lg shadow-2xl">
              <BookPageView
                page={leafFrontPage}
                side="right"
                pointerX={pointerX}
                pointerY={pointerY}
                landingKey={landingKey}
                activePageId={activePageId}
                activeLineIndex={activeLineIndex}
                activeCue={activeCue}
                reachedCues={reachedCues}
                isSpeaking={false}
                isFlipping
              />
              <motion.div
                style={{opacity: foldHighlightOpacity}}
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/30 via-white/35 to-black/10"
              />
            </div>

            {/* Back of turning leaf (visible -90deg -> -180deg) */}
            <div
              style={{transform: 'rotateY(180deg)'}}
              className="backface-hidden absolute inset-0 overflow-hidden rounded-l-lg shadow-2xl"
            >
              <BookPageView
                page={leafBackPage}
                side="left"
                pointerX={pointerX}
                pointerY={pointerY}
                landingKey={landingKey}
                activePageId={activePageId}
                activeLineIndex={activeLineIndex}
                activeCue={activeCue}
                reachedCues={reachedCues}
                isSpeaking={false}
                isFlipping
              />
              <motion.div
                style={{opacity: foldHighlightOpacity}}
                className="pointer-events-none absolute inset-0 bg-gradient-to-l from-black/30 via-white/35 to-black/10"
              />
            </div>
          </motion.div>
        )}

        {/* Interactive Drag / Click Edge Handles */}
        {spreadIndex > 0 && !activeFlip && (
          <div
            role="button"
            tabIndex={0}
            aria-label="Turn to previous page"
            onPointerDown={(e) => handleEdgePointerDown(e, 'prev')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') triggerFlip('prev');
            }}
            className="absolute inset-y-0 left-0 z-30 w-6 sm:w-8 touch-none cursor-grab active:cursor-grabbing"
          />
        )}
        {spreadIndex < BOOK_SPREADS.length - 1 && !activeFlip && (
          <div
            role="button"
            tabIndex={0}
            aria-label="Turn to next page"
            onPointerDown={(e) => handleEdgePointerDown(e, 'next')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') triggerFlip('next');
            }}
            className="absolute inset-y-0 right-0 z-30 w-6 sm:w-8 touch-none cursor-grab active:cursor-grabbing"
          />
        )}
      </motion.div>
    </div>
  );
}

export function requestBookFlip(direction: 'next' | 'prev', toIndex?: number) {
  window.dispatchEvent(
    new CustomEvent('book-flip-request', {detail: {direction, toIndex}})
  );
}

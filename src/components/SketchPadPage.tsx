import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Eraser,
  FlipVertical2,
  Hand,
  Maximize2,
  Minimize2,
  Palette,
  RotateCcw,
  RotateCw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {motion} from 'motion/react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ACTIVITY_CONFIGS} from '../data/activityConfigs';
import {StickerArt} from './StickerArt';

interface SketchPadPageProps {
  chapterNumber: number;
  title: string;
  frameImage: string;
  isFlipping: boolean;
}

type BrushMode =
  | 'watercolor'
  | 'ink'
  | 'crayon'
  | 'marker'
  | 'spray'
  | 'rainbow'
  | 'eraser';

type BrushSize = 's' | 'm' | 'l';

const SIZE_MULTIPLIER: Record<BrushSize, number> = {
  s: 0.65,
  m: 1,
  l: 1.85,
};

interface PlacedPiece {
  uid: string;
  id: string;
  label: string;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  rotation: number;
  scale: number;
}

export function SketchPadPage({
  chapterNumber,
  title,
  frameImage,
  isFlipping,
}: SketchPadPageProps) {
  const config = ACTIVITY_CONFIGS[chapterNumber] ?? ACTIVITY_CONFIGS[1];

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const innerZoneRef = useRef<HTMLDivElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{x: number; y: number} | null>(null);
  const historyRef = useRef<string[]>([]);
  const hueRef = useRef(260);

  const [color, setColor] = useState(config.palette[0]);
  const [brushMode, setBrushMode] = useState<BrushMode>('watercolor');
  const [brushSize, setBrushSize] = useState<BrushSize>('m');
  const [wobbleOn, setWobbleOn] = useState(Boolean(config.defaultWobble));
  const [hasDrawing, setHasDrawing] = useState(false);

  const [pieces, setPieces] = useState<PlacedPiece[]>([]);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [draggingTrayId, setDraggingTrayId] = useState<{
    id: string;
    label: string;
  } | null>(null);

  // Chapter-specific interactive states
  const [sheetRotation, setSheetRotation] = useState(0);
  const [gravityStep, setGravityStep] = useState<0 | 1 | 2>(0); // 0=normal, 1=sideways, 2=upside-down
  const [cloudsFloating, setCloudsFloating] = useState(true);
  const [timerSeconds, setTimerSeconds] = useState<number | null>(null);
  const [sensesChecked, setSensesChecked] = useState<string[]>([]);
  const [whatIfIdx, setWhatIfIdx] = useState(0);
  const [showCalmPieces, setShowCalmPieces] = useState(!config.calmMinimal);

  const drawingKey = `awr-sketch-ch-${chapterNumber}`;
  const piecesKey = `awr-pieces-ch-${chapterNumber}`;

  // Reset chapter-scoped state cleanly when changing chapters
  useEffect(() => {
    setColor(config.palette[0]);
    setBrushMode('watercolor');
    setBrushSize('m');
    setWobbleOn(Boolean(config.defaultWobble));
    setSelectedUid(null);
    setSheetRotation(0);
    setGravityStep(0);
    setTimerSeconds(null);
    setShowCalmPieces(!config.calmMinimal);
  }, [chapterNumber, config.palette, config.defaultWobble, config.calmMinimal]);

  // Cancel any active stroke/drag immediately if a page turn begins or focus is lost
  useEffect(() => {
    if (isFlipping) {
      isDrawingRef.current = false;
      lastPointRef.current = null;
      dragPieceRef.current = null;
      setDraggingTrayId(null);
    }
  }, [isFlipping]);

  // Countdown timer for Ch 2 (10m quiet look) and Ch 4 (30s invention sprint)
  useEffect(() => {
    if (timerSeconds === null || timerSeconds <= 0) return;
    const t = setTimeout(() => setTimerSeconds((s) => (s ? s - 1 : 0)), 1000);
    return () => clearTimeout(t);
  }, [timerSeconds]);

  const saveCanvasSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      localStorage.setItem(drawingKey, dataUrl);
      historyRef.current = [...historyRef.current.slice(-14), dataUrl];
      setHasDrawing(true);
    } catch {
      // Ignore quota errors
    }
  }, [drawingKey]);

  const savePieces = useCallback(
    (next: PlacedPiece[]) => {
      try {
        localStorage.setItem(piecesKey, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
    },
    [piecesKey]
  );

  useEffect(() => {
    const releaseAll = () => {
      if (isDrawingRef.current) {
        isDrawingRef.current = false;
        lastPointRef.current = null;
        saveCanvasSnapshot();
      }
      if (dragPieceRef.current) {
        dragPieceRef.current = null;
        setPieces((prev) => {
          savePieces(prev);
          return prev;
        });
      }
      setDraggingTrayId(null);
    };

    window.addEventListener('pointerup', releaseAll);
    window.addEventListener('pointercancel', releaseAll);
    window.addEventListener('blur', releaseAll);
    return () => {
      window.removeEventListener('pointerup', releaseAll);
      window.removeEventListener('pointercancel', releaseAll);
      window.removeEventListener('blur', releaseAll);
    };
  }, [saveCanvasSnapshot, savePieces]);

  // Restore freehand canvas & placed pieces for this chapter
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = 560;
    const height = 760;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    try {
      const saved = localStorage.getItem(drawingKey);
      if (saved) {
        const img = new Image();
        img.onload = () => {
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;
          ctx.drawImage(img, 0, 0, width, height);
          setHasDrawing(true);
        };
        img.src = saved;
      } else {
        setHasDrawing(false);
      }

      const savedPieces = localStorage.getItem(piecesKey);
      if (savedPieces) {
        const parsed = JSON.parse(savedPieces) as PlacedPiece[];
        if (Array.isArray(parsed)) setPieces(parsed);
      } else {
        setPieces([]);
      }
    } catch {
      setPieces([]);
      setHasDrawing(false);
    }
  }, [drawingKey, piecesKey]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return {x: 0, y: 0};
    const rect = canvas.getBoundingClientRect();
    let nx = (e.clientX - rect.left) / rect.width;
    let ny = (e.clientY - rect.top) / rect.height;

    // Account for 90-deg page turns in Ch 5 / Ch 1 so drawing stays aligned with cursor
    const normRot = ((sheetRotation % 360) + 360) % 360;
    if (normRot === 90) {
      const ox = nx;
      nx = ny;
      ny = 1 - ox;
    } else if (normRot === 180) {
      nx = 1 - nx;
      ny = 1 - ny;
    } else if (normRot === 270) {
      const ox = nx;
      nx = 1 - ny;
      ny = ox;
    }

    return {
      x: nx * canvas.width,
      y: ny * canvas.height,
    };
  };

  const paintSegment = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      from: {x: number; y: number},
      to: {x: number; y: number}
    ) => {
      const mult = SIZE_MULTIPLIER[brushSize];
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (brushMode === 'eraser' && !config.noErasing) {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.lineWidth = 22 * mult;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      } else if (brushMode === 'spray') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = color;
        const dist = Math.hypot(to.x - from.x, to.y - from.y);
        const steps = Math.max(1, Math.ceil(dist / 5));
        const radius = 14 * mult;
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          const cx = from.x + (to.x - from.x) * t;
          const cy = from.y + (to.y - from.y) * t;
          const dots = Math.round(7 * mult);
          for (let i = 0; i < dots; i++) {
            const angle = Math.random() * Math.PI * 2;
            const r = Math.random() * radius;
            ctx.globalAlpha = 0.28 + Math.random() * 0.48;
            ctx.beginPath();
            ctx.arc(
              cx + Math.cos(angle) * r,
              cy + Math.sin(angle) * r,
              0.9 + Math.random() * 1.9,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
      } else if (brushMode === 'crayon') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = color;
        const dist = Math.hypot(to.x - from.x, to.y - from.y);
        const steps = Math.max(1, Math.ceil(dist / 2.5));
        const spread = 6 * mult;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = from.x + (to.x - from.x) * t;
          const cy = from.y + (to.y - from.y) * t;
          for (let i = 0; i < 6; i++) {
            const ox = (Math.random() - 0.5) * spread * 2;
            const oy = (Math.random() - 0.5) * spread * 2;
            ctx.globalAlpha = 0.26 + Math.random() * 0.36;
            ctx.beginPath();
            ctx.arc(
              cx + ox,
              cy + oy,
              (1.2 + Math.random() * 1.7) * Math.min(1.4, mult),
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
      } else if (brushMode === 'rainbow') {
        ctx.globalCompositeOperation = 'source-over';
        hueRef.current = (hueRef.current + 6) % 360;
        const strokeColor = `hsl(${hueRef.current}, 78%, 55%)`;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 8.5 * mult;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();

        // Sprinkle an occasional tiny twinkle sparkle around the rainbow path
        if (Math.random() < 0.36) {
          const sx = to.x + (Math.random() - 0.5) * 24 * mult;
          const sy = to.y + (Math.random() - 0.5) * 24 * mult;
          const sr = 2.5 + Math.random() * 2.5;
          ctx.fillStyle = `hsl(${(hueRef.current + 45) % 360}, 92%, 68%)`;
          ctx.globalAlpha = 0.85;
          ctx.beginPath();
          ctx.moveTo(sx, sy - sr);
          ctx.lineTo(sx + sr * 0.35, sy - sr * 0.35);
          ctx.lineTo(sx + sr, sy);
          ctx.lineTo(sx + sr * 0.35, sy + sr * 0.35);
          ctx.lineTo(sx, sy + sr);
          ctx.lineTo(sx - sr * 0.35, sy + sr * 0.35);
          ctx.lineTo(sx - sr, sy);
          ctx.lineTo(sx - sr * 0.35, sy - sr * 0.35);
          ctx.closePath();
          ctx.fill();
        }
      } else if (brushMode === 'watercolor') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = color;
        ctx.lineWidth = 14 * mult;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      } else if (brushMode === 'marker') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = color;
        ctx.lineWidth = 10 * mult;
        ctx.globalAlpha = 0.88;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      } else {
        // Crisp ink pen
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = color;
        ctx.lineWidth = 3.6 * mult;
        ctx.globalAlpha = 0.94;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    },
    [brushMode, brushSize, color, config.noErasing]
  );

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isFlipping) return;
    e.stopPropagation();
    setSelectedUid(null);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getPoint(e);
    lastPointRef.current = pt;
    paintSegment(ctx, pt, {x: pt.x + 0.2, y: pt.y + 0.2});
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || isFlipping) return;
    e.stopPropagation();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const prev = lastPointRef.current;
    if (!canvas || !ctx || !prev) return;

    const rawCurr = getPoint(e);
    const curr = wobbleOn
      ? {
          x: rawCurr.x + (Math.random() - 0.5) * 14,
          y: rawCurr.y + (Math.random() - 0.5) * 14,
        }
      : rawCurr;

    paintSegment(ctx, prev, curr);
    lastPointRef.current = curr;
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    e.stopPropagation();
    isDrawingRef.current = false;
    lastPointRef.current = null;
    saveCanvasSnapshot();
  };

  const handleUndo = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (config.noErasing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    historyRef.current.pop();
    const prev = historyRef.current[historyRef.current.length - 1];
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!prev) {
      try {
        localStorage.removeItem(drawingKey);
      } catch {
        // Ignore
      }
      setHasDrawing(false);
      return;
    }

    const img = new Image();
    img.onload = () => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      try {
        localStorage.setItem(drawingKey, prev);
      } catch {
        // Ignore
      }
    };
    img.src = prev;
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (config.noErasing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [];
    setHasDrawing(false);
    setPieces([]);
    setSelectedUid(null);
    try {
      localStorage.removeItem(drawingKey);
      localStorage.removeItem(piecesKey);
    } catch {
      // Ignore
    }
  };

  // Ch 5: Drop organic random paint splashes onto the canvas
  const handleSplashPaint = (e: React.MouseEvent) => {
    e.stopPropagation();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const colors = ['#2563eb', '#eab308', '#dc2626', '#7c3aed', '#10b981', '#f97316'];
    ctx.globalCompositeOperation = 'source-over';

    for (let i = 0; i < 3; i++) {
      const cx = 110 + Math.random() * 340;
      const cy = 150 + Math.random() * 440;
      const r = 42 + Math.random() * 55;
      ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
      ctx.globalAlpha = 0.28 + Math.random() * 0.2;
      ctx.beginPath();
      ctx.ellipse(
        cx,
        cy,
        r,
        r * (0.6 + Math.random() * 0.6),
        Math.random() * Math.PI,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Add one playful crooked line
    ctx.strokeStyle = '#1c1917';
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const sx = 140 + Math.random() * 240;
    const sy = 200 + Math.random() * 300;
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 60, sy - 50, sx + 120, sy + 35);
    ctx.stroke();
    ctx.globalAlpha = 1;

    saveCanvasSnapshot();
  };

  // Add a drag-and-drop piece to the canvas
  const addPiece = useCallback(
    (id: string, label: string, xPercent?: number, yPercent?: number) => {
      const count = pieces.length;
      const newPiece: PlacedPiece = {
        uid: `${id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        id,
        label,
        x: xPercent ?? 32 + ((count * 13) % 36),
        y: yPercent ?? 30 + ((count * 11) % 34),
        rotation:
          chapterNumber === 1
            ? count % 2 === 0
              ? -90
              : 90
            : chapterNumber === 6 && gravityStep === 1
              ? 90
              : chapterNumber === 6 && gravityStep === 2
                ? 180
                : 0,
        scale: 1,
      };
      const next = [...pieces, newPiece];
      setPieces(next);
      setSelectedUid(newPiece.uid);
      savePieces(next);
    },
    [chapterNumber, gravityStep, pieces, savePieces]
  );

  // Drag placed piece directly on canvas
  const dragPieceRef = useRef<{
    uid: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const handlePiecePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    piece: PlacedPiece
  ) => {
    if (isFlipping) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedUid(piece.uid);
    dragPieceRef.current = {
      uid: piece.uid,
      startX: e.clientX,
      startY: e.clientY,
      origX: piece.x,
      origY: piece.y,
    };
  };

  const handlePiecePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragPieceRef.current;
    const zone = innerZoneRef.current;
    if (!drag || !zone) return;
    e.stopPropagation();
    const rect = zone.getBoundingClientRect();
    const dxPct = ((e.clientX - drag.startX) / rect.width) * 100;
    const dyPct = ((e.clientY - drag.startY) / rect.height) * 100;
    const nx = Math.max(8, Math.min(92, drag.origX + dxPct));
    const ny = Math.max(10, Math.min(88, drag.origY + dyPct));

    setPieces((prev) =>
      prev.map((p) => (p.uid === drag.uid ? {...p, x: nx, y: ny} : p))
    );
  };

  const handlePiecePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragPieceRef.current) return;
    e.stopPropagation();
    dragPieceRef.current = null;
    setPieces((prev) => {
      savePieces(prev);
      return prev;
    });
  };

  const updateSelectedPiece = (
    updater: (p: PlacedPiece) => PlacedPiece | null
  ) => {
    if (!selectedUid) return;
    const next = pieces
      .map((p) => (p.uid === selectedUid ? updater(p) : p))
      .filter((p): p is PlacedPiece => p !== null);
    setPieces(next);
    savePieces(next);
    if (!next.some((p) => p.uid === selectedUid)) {
      setSelectedUid(null);
    }
  };

  const whatIfQuestions = useMemo(
    () => [
      'What if the spoon could talk?',
      'What if all spoons were alive?',
      'What if spoons had their own country?',
      'What if humans were the pets of spoons?',
    ],
    []
  );

  const formattedTimer =
    timerSeconds !== null
      ? `${Math.floor(timerSeconds / 60)}:${String(timerSeconds % 60).padStart(
          2,
          '0'
        )}`
      : null;

  const isBlank = !hasDrawing && pieces.length === 0;
  const isCustomColor = !config.palette.includes(color);

  const brushOptions: {id: BrushMode; label: string}[] = [
    {id: 'watercolor', label: 'Wash'},
    {id: 'ink', label: 'Pen'},
    {id: 'crayon', label: 'Crayon'},
    {id: 'marker', label: 'Marker'},
    {id: 'spray', label: 'Spray'},
  ];

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#faf6ed]"
      onPointerDown={() => setSelectedUid(null)}
      onPointerUp={(e) => {
        if (draggingTrayId && innerZoneRef.current) {
          const rect = innerZoneRef.current.getBoundingClientRect();
          if (
            e.clientX >= rect.left &&
            e.clientX <= rect.right &&
            e.clientY >= rect.top &&
            e.clientY <= rect.bottom
          ) {
            const xPct = ((e.clientX - rect.left) / rect.width) * 100;
            const yPct = ((e.clientY - rect.top) / rect.height) * 100;
            addPiece(
              draggingTrayId.id,
              draggingTrayId.label,
              Math.max(12, Math.min(88, xPct)),
              Math.max(12, Math.min(84, yPct))
            );
          }
          setDraggingTrayId(null);
        }
      }}
    >
      {/* Original whimsical watercolor border */}
      <img
        src={frameImage}
        alt={title}
        draggable={false}
        className="pointer-events-none h-full w-full object-cover"
      />

      {/* Plain Interactive Creation Zone framed inside the watercolor border */}
      <div
        ref={innerZoneRef}
        data-no-swipe="true"
        className={`absolute inset-x-[13%] bottom-[13.5%] top-[18%] overflow-hidden rounded-2xl border transition-colors duration-500 ${
          config.nightSky
            ? 'border-indigo-300/30 bg-[#0f172a]/95 shadow-inner'
            : 'border-stone-400/45 bg-[#faf6ed]/94 shadow-[inset_0_1px_10px_rgba(68,52,38,0.08)]'
        }`}
      >
        {/* Night sky ambient stars for Ch 11 */}
        {config.nightSky && (
          <div className="pointer-events-none absolute inset-0">
            {[12, 27, 44, 63, 79, 19, 55, 86, 36, 68].map((left, idx) => (
              <span
                key={idx}
                className="absolute h-1 w-1 rounded-full bg-amber-100/75"
                style={{
                  left: `${left}%`,
                  top: `${8 + ((idx * 17) % 72)}%`,
                }}
              />
            ))}
          </div>
        )}

        {/* Helpful initial prompt on clean plain mat */}
        {isBlank && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <p
              className={`font-display text-base sm:text-lg italic ${
                config.nightSky ? 'text-amber-100/90' : 'text-stone-700/90'
              }`}
            >
              {title}
            </p>
            <p
              className={`mt-1 max-w-[230px] font-sans text-[11px] leading-snug ${
                config.nightSky ? 'text-amber-200/70' : 'text-stone-500'
              }`}
            >
              {config.hint}
            </p>
            {chapterNumber === 9 && (
              <p className="mt-2 rounded-full bg-amber-100/90 px-3 py-1 font-serif text-[11px] italic text-stone-800 shadow-sm">
                {whatIfQuestions[whatIfIdx]}
              </p>
            )}
          </div>
        )}

        {/* Rotatable sheet wrapper (for Ch 5 "turn page sideways" & Ch 1 flip) */}
        <motion.div
          animate={{rotate: sheetRotation}}
          transition={{type: 'spring', stiffness: 120, damping: 18}}
          className="relative h-full w-full"
        >
          {/* Freehand drawing canvas */}
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerUp}
            className="h-full w-full touch-none cursor-crosshair"
          />

          {/* Placed drag-and-drop story elements */}
          {pieces.map((piece) => {
            const isSelected = selectedUid === piece.uid;
            const gravityRot =
              chapterNumber === 6
                ? gravityStep === 1
                  ? 90
                  : gravityStep === 2
                    ? 180
                    : 0
                : 0;
            const totalRot = piece.rotation + gravityRot;

            return (
              <motion.div
                key={piece.uid}
                onPointerDown={(e) => handlePiecePointerDown(e, piece)}
                onPointerMove={handlePiecePointerMove}
                onPointerUp={handlePiecePointerUp}
                onPointerCancel={handlePiecePointerUp}
                animate={
                  chapterNumber === 3 && cloudsFloating
                    ? {
                        y: [0, -5, 0],
                        rotate: totalRot,
                        scale: piece.scale,
                      }
                    : {rotate: totalRot, scale: piece.scale}
                }
                transition={
                  chapterNumber === 3 && cloudsFloating
                    ? {
                        y: {duration: 3.6, repeat: Infinity, ease: 'easeInOut'},
                        rotate: {type: 'spring', stiffness: 160, damping: 18},
                      }
                    : {type: 'spring', stiffness: 160, damping: 18}
                }
                style={{
                  left: `${piece.x}%`,
                  top: `${piece.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`absolute z-10 h-16 w-16 touch-none cursor-grab active:cursor-grabbing select-none rounded-xl p-1 transition-shadow ${
                  isSelected
                    ? 'ring-2 ring-amber-600/80 bg-amber-100/20 shadow-md'
                    : 'hover:ring-1 hover:ring-stone-400/50'
                }`}
              >
                <StickerArt id={piece.id} />

                {/* Floating mini controls for selected placed piece */}
                {isSelected && (
                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => e.stopPropagation()}
                    className="absolute -top-8 left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border border-stone-300 bg-[#faf6ed] px-1 py-0.5 shadow-md"
                  >
                    <button
                      type="button"
                      aria-label="Rotate piece"
                      onClick={() =>
                        updateSelectedPiece((p) => ({
                          ...p,
                          rotation: (p.rotation + 45) % 360,
                        }))
                      }
                      className="rounded p-1 text-stone-700 hover:bg-stone-200"
                    >
                      <RotateCw className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Make bigger"
                      onClick={() =>
                        updateSelectedPiece((p) => ({
                          ...p,
                          scale: Math.min(1.9, p.scale + 0.2),
                        }))
                      }
                      className="rounded p-1 text-stone-700 hover:bg-stone-200"
                    >
                      <Maximize2 className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Make smaller"
                      onClick={() =>
                        updateSelectedPiece((p) => ({
                          ...p,
                          scale: Math.max(0.6, p.scale - 0.2),
                        }))
                      }
                      className="rounded p-1 text-stone-700 hover:bg-stone-200"
                    >
                      <Minimize2 className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Remove piece"
                      onClick={() => updateSelectedPiece(() => null)}
                      className="rounded p-1 text-rose-600 hover:bg-rose-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* Top Palette, Brushes, Sizes & Chapter Action Toolbar */}
      <div
        data-no-swipe="true"
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute inset-x-[6%] top-[2.6%] z-20 flex flex-col gap-1 rounded-xl border border-stone-300/90 bg-[#faf6ed]/96 px-2 py-1.5 shadow-sm backdrop-blur-sm"
      >
        {/* Row 1: 12 Pigments + Custom Color Wheel + Sizes */}
        <div className="flex flex-wrap items-center justify-center gap-1">
          {config.palette.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={`Select color ${swatch}`}
              onClick={() => {
                setColor(swatch);
                if (brushMode === 'eraser' || brushMode === 'rainbow') {
                  setBrushMode('watercolor');
                }
              }}
              className={`h-3.5 w-3.5 sm:h-4 sm:w-4 rounded-full border transition-transform ${
                color === swatch &&
                brushMode !== 'eraser' &&
                brushMode !== 'rainbow'
                  ? 'scale-125 border-stone-900 ring-1 ring-stone-900/35'
                  : 'border-stone-300 hover:scale-110'
              }`}
              style={{backgroundColor: swatch}}
            />
          ))}

          {/* Custom Color Wheel Picker */}
          <label
            title="Pick any custom color"
            className={`relative flex h-4 w-4 sm:h-[17px] sm:w-[17px] cursor-pointer items-center justify-center rounded-full border transition-transform hover:scale-110 ${
              isCustomColor && brushMode !== 'eraser' && brushMode !== 'rainbow'
                ? 'scale-125 border-stone-900 ring-1 ring-stone-900/35'
                : 'border-stone-400'
            }`}
            style={{
              background: isCustomColor
                ? color
                : 'conic-gradient(from 0deg, #ef4444, #eab308, #22c55e, #3b82f6, #a855f7, #ef4444)',
            }}
          >
            <Palette className="h-2.5 w-2.5 text-white drop-shadow" />
            <input
              type="color"
              aria-label="Custom color picker"
              value={color}
              onChange={(e) => {
                setColor(e.target.value);
                if (brushMode === 'eraser' || brushMode === 'rainbow') {
                  setBrushMode('watercolor');
                }
              }}
              className="sr-only"
            />
          </label>

          <span className="mx-0.5 h-3.5 w-px bg-stone-300" />

          {/* Brush Size Selector (S / M / L) */}
          {(['s', 'm', 'l'] as BrushSize[]).map((sz) => (
            <button
              key={sz}
              type="button"
              aria-label={`Brush size ${sz.toUpperCase()}`}
              onClick={() => setBrushSize(sz)}
              className={`flex h-4 w-4 items-center justify-center rounded transition-colors ${
                brushSize === sz
                  ? 'bg-stone-800 text-amber-50'
                  : 'text-stone-600 hover:bg-stone-200/80'
              }`}
            >
              <span
                className="rounded-full bg-current"
                style={{
                  width: sz === 's' ? 4 : sz === 'm' ? 7 : 10,
                  height: sz === 's' ? 4 : sz === 'm' ? 7 : 10,
                }}
              />
            </button>
          ))}
        </div>

        {/* Row 2: Drawing Tools + Chapter Special + Eraser/Undo/Clear */}
        <div className="flex flex-wrap items-center justify-center gap-0.5 sm:gap-1">
          {brushOptions.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => setBrushMode(tool.id)}
              className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                brushMode === tool.id
                  ? 'bg-stone-800 text-amber-50'
                  : 'text-stone-600 hover:bg-stone-200/70'
              }`}
            >
              {tool.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setBrushMode('rainbow')}
            className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
              brushMode === 'rainbow'
                ? 'bg-amber-700 text-amber-50'
                : 'text-stone-600 hover:bg-stone-200/70'
            }`}
          >
            <Sparkles className="h-2.5 w-2.5" />
            Wonder
          </button>

          <span className="mx-0.5 h-3.5 w-px bg-stone-300" />

          {/* Chapter-matched Special Action Buttons */}
          {config.specialTool === 'flip-world' && (
            <button
              type="button"
              onClick={() => setSheetRotation((r) => (r + 90) % 360)}
              className="inline-flex items-center gap-0.5 rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-medium text-purple-900 hover:bg-purple-200"
            >
              <FlipVertical2 className="h-2.5 w-2.5" />
              Turn
            </button>
          )}

          {config.specialTool === 'quiet-timer' && (
            <button
              type="button"
              onClick={() =>
                setTimerSeconds((s) => (s === null ? 600 : null))
              }
              className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-900 hover:bg-emerald-200"
            >
              <Clock className="h-2.5 w-2.5" />
              {formattedTimer ?? '10m'}
            </button>
          )}

          {config.specialTool === 'float-clouds' && (
            <button
              type="button"
              onClick={() => setCloudsFloating((f) => !f)}
              className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                cloudsFloating
                  ? 'bg-sky-100 text-sky-900'
                  : 'text-stone-600 hover:bg-stone-200/70'
              }`}
            >
              {cloudsFloating ? 'Float' : 'Still'}
            </button>
          )}

          {config.specialTool === 'sprint-30s' && (
            <button
              type="button"
              onClick={() => setTimerSeconds((s) => (s === null ? 30 : null))}
              className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900 hover:bg-amber-200"
            >
              <Clock className="h-2.5 w-2.5" />
              {formattedTimer ?? '30s'}
            </button>
          )}

          {config.specialTool === 'splash-turn' && (
            <>
              <button
                type="button"
                onClick={handleSplashPaint}
                className="inline-flex items-center gap-0.5 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-medium text-blue-900 hover:bg-blue-200"
              >
                <Droplets className="h-2.5 w-2.5" />
                Splash
              </button>
              <button
                type="button"
                onClick={() => setSheetRotation((r) => (r + 90) % 360)}
                className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900 hover:bg-amber-200"
              >
                <RotateCw className="h-2.5 w-2.5" />
                90°
              </button>
            </>
          )}

          {config.specialTool === 'shift-gravity' && (
            <button
              type="button"
              onClick={() =>
                setGravityStep((g) => ((g + 1) % 3) as 0 | 1 | 2)
              }
              className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-medium text-sky-900 hover:bg-sky-200"
            >
              Gravity {gravityStep === 0 ? '↓' : gravityStep === 1 ? '→' : '↑'}
            </button>
          )}

          {config.specialTool === 'wobble-info' && (
            <button
              type="button"
              onClick={() => setWobbleOn((w) => !w)}
              className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                wobbleOn
                  ? 'bg-orange-100 text-orange-900'
                  : 'text-stone-600'
              }`}
            >
              <Hand className="h-2.5 w-2.5" />
              {wobbleOn ? 'Wobble' : 'Steady'}
            </button>
          )}

          {config.specialTool === 'sense-tags' && (
            <div className="flex items-center gap-0.5">
              {['See', 'Hear', 'Feel', 'New'].map((sense) => {
                const active = sensesChecked.includes(sense);
                return (
                  <button
                    key={sense}
                    type="button"
                    onClick={() =>
                      setSensesChecked((prev) =>
                        prev.includes(sense)
                          ? prev.filter((s) => s !== sense)
                          : [...prev, sense]
                      )
                    }
                    className={`rounded px-1 py-0.5 text-[9px] font-medium ${
                      active
                        ? 'bg-emerald-700 text-white'
                        : 'bg-stone-200/70 text-stone-600'
                    }`}
                  >
                    {sense}
                  </button>
                );
              })}
            </div>
          )}

          {config.specialTool === 'what-if' && (
            <button
              type="button"
              onClick={() =>
                setWhatIfIdx((i) => (i + 1) % whatIfQuestions.length)
              }
              className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900 hover:bg-amber-200"
            >
              What if?
            </button>
          )}

          {config.calmMinimal && (
            <button
              type="button"
              onClick={() => setShowCalmPieces((s) => !s)}
              className="rounded bg-stone-200/80 px-1.5 py-0.5 text-[10px] font-medium text-stone-700 hover:bg-stone-300/80"
            >
              {showCalmPieces ? 'Empty' : 'Shapes'}
            </button>
          )}

          {!config.noErasing && (
            <>
              <button
                type="button"
                aria-label="Eraser"
                onClick={() => setBrushMode('eraser')}
                className={`rounded p-1 ${
                  brushMode === 'eraser'
                    ? 'bg-stone-800 text-amber-50'
                    : 'text-stone-600 hover:bg-stone-200/70'
                }`}
              >
                <Eraser className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Undo stroke"
                onClick={handleUndo}
                className="rounded p-1 text-stone-600 hover:bg-stone-200/70"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label="Clear page"
                onClick={handleClear}
                className="rounded p-1 text-stone-600 hover:bg-rose-100 hover:text-rose-700"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bottom Drag-and-Drop Pieces Tray (Zero visible scrollbar; scrollable via arrows, wheel, or swipe) */}
      {showCalmPieces && config.pieces.length > 0 && (
        <div
          data-no-swipe="true"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute inset-x-[6%] bottom-[2.4%] z-20 flex items-center gap-1 rounded-xl border border-stone-300/90 bg-[#faf6ed]/96 px-1 py-1 shadow-md backdrop-blur-sm"
        >
          <button
            type="button"
            aria-label="Scroll items left"
            onClick={() =>
              trayRef.current?.scrollBy({left: -140, behavior: 'smooth'})
            }
            className="flex h-7 w-6 shrink-0 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-200/80 hover:text-stone-900"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div
            ref={trayRef}
            onWheel={(e) => {
              if (trayRef.current && Math.abs(e.deltaY) > 0) {
                e.preventDefault();
                trayRef.current.scrollLeft += e.deltaY;
              }
            }}
            className="no-scrollbar flex flex-1 items-center justify-start gap-1.5 overflow-x-auto py-0.5"
          >
            {config.pieces.map((item) => (
              <button
                key={item.id}
                type="button"
                title={`Drag or tap to add ${item.label}`}
                onPointerDown={() =>
                  setDraggingTrayId({id: item.id, label: item.label})
                }
                onClick={() => {
                  setDraggingTrayId(null);
                  addPiece(item.id, item.label);
                }}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-stone-200/90 bg-white/95 px-2 py-1 text-[10px] font-medium text-stone-700 transition-transform hover:scale-[1.03] hover:border-amber-600/50 active:scale-95"
              >
                <span className="h-5 w-5 shrink-0">
                  <StickerArt id={item.id} />
                </span>
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label="Scroll items right"
            onClick={() =>
              trayRef.current?.scrollBy({left: 140, behavior: 'smooth'})
            }
            className="flex h-7 w-6 shrink-0 items-center justify-center rounded-lg text-stone-600 hover:bg-stone-200/80 hover:text-stone-900"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}

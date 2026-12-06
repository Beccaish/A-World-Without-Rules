export function StickerArt({id}: {id: string}) {
  switch (id) {
    case 'sideways-tree':
      return (
        <svg viewBox="0 0 80 64" className="h-full w-full">
          <path
            d="M12 34 Q28 36 44 32 M12 34 L4 24 M12 34 L3 36 M12 34 L6 46"
            stroke="#6b4c35"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="52" cy="24" r="14" fill="#8b5cf6" fillOpacity="0.72" />
          <circle cx="62" cy="34" r="13" fill="#7c3aed" fillOpacity="0.65" />
          <circle cx="48" cy="40" r="12" fill="#a78bfa" fillOpacity="0.72" />
        </svg>
      );
    case 'purple-canopy':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="24" cy="30" r="16" fill="#9333ea" fillOpacity="0.65" />
          <circle cx="40" cy="28" r="15" fill="#a855f7" fillOpacity="0.65" />
          <circle cx="32" cy="40" r="14" fill="#7e22ce" fillOpacity="0.6" />
        </svg>
      );
    case 'cloud-roots':
      return (
        <svg viewBox="0 0 72 56" className="h-full w-full">
          <path
            d="M18 32H54C60 32 64 27 64 22C64 17 59 14 54 15C51 9 43 7 37 11C31 7 22 10 20 17C13 17 10 22 10 27C10 30 13 32 18 32Z"
            fill="#e0f2fe"
            stroke="#7dd3fc"
            strokeWidth="2"
          />
          <path
            d="M26 32 Q22 44 16 50 M36 32 Q36 46 39 52 M46 32 Q50 43 56 49"
            stroke="#78533a"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case 'house-17':
      return (
        <svg viewBox="0 0 72 72" className="h-full w-full">
          <polygon points="36,8 8,30 64,30" fill="#c96d3b" stroke="#5c2d16" strokeWidth="2" />
          <rect x="14" y="30" width="44" height="34" rx="2" fill="#fef3c7" stroke="#78533a" strokeWidth="2" />
          <rect x="31" y="48" width="10" height="16" fill="#92400e" />
          {[18, 26, 34, 42, 50].map((x) =>
            [33, 40].map((y) => (
              <rect key={`${x}-${y}`} x={x} y={y} width="4" height="4" fill="#60a5fa" stroke="#334155" strokeWidth="0.8" />
            ))
          )}
          {[18, 25, 44, 50].map((x) => (
            <rect key={`b-${x}`} x={x} y={49} width="4" height="4" fill="#60a5fa" stroke="#334155" strokeWidth="0.8" />
          ))}
        </svg>
      );
    case 'winged-dog':
      return (
        <svg viewBox="0 0 72 64" className="h-full w-full">
          <path d="M24 24 C14 8, 34 6, 36 22" fill="#e0f2fe" stroke="#64748b" strokeWidth="2" />
          <ellipse cx="34" cy="36" rx="16" ry="10" fill="#d97706" fillOpacity="0.85" />
          <circle cx="52" cy="28" r="8" fill="#d97706" fillOpacity="0.9" />
          <ellipse cx="48" cy="26" rx="3" ry="6" fill="#92400e" />
          <line x1="24" y1="44" x2="22" y2="56" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="34" y1="45" x2="34" y2="56" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="44" y1="44" x2="46" y2="56" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'moon-stairs':
      return (
        <svg viewBox="0 0 64 72" className="h-full w-full">
          <circle cx="44" cy="18" r="12" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
          <path d="M12 62 L12 52 L22 52 L22 42 L32 42 L32 32 L42 32" stroke="#57534e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'leaf-specimen':
    case 'garden-leaf':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path
            d="M12 50 C14 22, 34 10, 54 12 C52 34, 38 52, 12 50 Z"
            fill="#65a30d"
            fillOpacity="0.72"
            stroke="#365314"
            strokeWidth="2"
          />
          <path d="M12 50 Q32 32 52 14 M26 36 L20 26 M36 28 L46 32" stroke="#365314" strokeWidth="1.5" fill="none" />
          <circle cx="38" cy="36" r="2.2" fill="#78350f" />
        </svg>
      );
    case 'spiral-shell':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="32" cy="32" r="20" fill="#fde68a" stroke="#92400e" strokeWidth="2" />
          <path d="M32 32 m-2 0 a 4 4 0 1 0 8 0 a 8 8 0 1 0 -16 0 a 13 13 0 1 0 24 0" fill="none" stroke="#92400e" strokeWidth="2" />
        </svg>
      );
    case 'river-stone':
      return (
        <svg viewBox="0 0 64 52" className="h-full w-full">
          <path d="M10 34 C8 18, 24 10, 42 14 C56 17, 58 34, 46 40 C32 45, 12 42, 10 34 Z" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          <path d="M20 26 Q32 22 44 28" stroke="#cbd5e1" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'wildflower':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <line x1="32" y1="34" x2="32" y2="58" stroke="#4d7c0f" strokeWidth="3" strokeLinecap="round" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="32"
              cy="17"
              rx="6"
              ry="10"
              fill="#f472b6"
              fillOpacity="0.8"
              transform={`rotate(${deg} 32 28)`}
            />
          ))}
          <circle cx="32" cy="28" r="6" fill="#facc15" />
        </svg>
      );
    case 'magnifier':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="28" cy="26" r="16" fill="#e0f2fe" fillOpacity="0.45" stroke="#78350f" strokeWidth="3.5" />
          <line x1="39" y1="38" x2="54" y2="54" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
        </svg>
      );
    case 'cloud-island':
      return (
        <svg viewBox="0 0 80 56" className="h-full w-full">
          <path
            d="M16 40H64C71 40 75 34 75 28C75 22 69 18 63 19C60 11 50 8 42 12C35 7 24 10 21 19C13 19 8 25 8 31C8 36 11 40 16 40Z"
            fill="#f8fafc"
            stroke="#94a3b8"
            strokeWidth="2"
          />
          <path d="M22 22 C28 14, 52 14, 58 22" fill="#86efac" fillOpacity="0.7" />
        </svg>
      );
    case 'floating-house':
    case 'cloud-house':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="32,12 14,28 50,28" fill="#e11d48" fillOpacity="0.8" />
          <rect x="18" y="28" width="28" height="20" fill="#fef3c7" stroke="#57534e" strokeWidth="1.8" />
          <circle cx="32" cy="36" r="4" fill="#60a5fa" />
          <path d="M12 50 Q22 44 32 48 Q42 44 52 50 Q42 56 32 54 Q22 56 12 50 Z" fill="#e0f2fe" stroke="#93c5fd" strokeWidth="1.5" />
        </svg>
      );
    case 'silver-bird':
      return (
        <svg viewBox="0 0 72 48" className="h-full w-full">
          <path
            d="M8 26 C20 12, 32 16, 36 22 C40 16, 52 12, 64 26 C52 22, 42 26, 36 32 C30 26, 20 22, 8 26 Z"
            fill="#e2e8f0"
            stroke="#64748b"
            strokeWidth="2"
          />
        </svg>
      );
    case 'cloud-person':
      return (
        <svg viewBox="0 0 56 64" className="h-full w-full">
          <circle cx="28" cy="18" r="8" fill="#fef08a" stroke="#57534e" strokeWidth="1.8" />
          <path d="M18 46 C18 30, 38 30, 38 46 Z" fill="#93c5fd" stroke="#475569" strokeWidth="1.8" />
          <path d="M36 34 L50 20" stroke="#57534e" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'sky-bridge':
      return (
        <svg viewBox="0 0 80 44" className="h-full w-full">
          <path d="M8 28 Q40 10 72 28" stroke="#78533a" strokeWidth="3" fill="none" />
          <path d="M8 22 Q40 4 72 22" stroke="#a8a29e" strokeWidth="1.5" fill="none" strokeDasharray="4 4" />
        </svg>
      );
    case 'rain-drop':
      return (
        <svg viewBox="0 0 56 56" className="h-full w-full">
          <path d="M28 10 C38 24, 42 36, 28 46 C14 36, 18 24, 28 10 Z" fill="#60a5fa" fillOpacity="0.75" stroke="#1d4ed8" strokeWidth="1.5" />
        </svg>
      );
    case 'brass-gear':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="32" cy="32" r="16" fill="#f59e0b" fillOpacity="0.82" stroke="#78350f" strokeWidth="2.5" strokeDasharray="7 5" />
          <circle cx="32" cy="32" r="6" fill="#faf6ed" stroke="#78350f" strokeWidth="2" />
        </svg>
      );
    case 'propeller-wing':
      return (
        <svg viewBox="0 0 72 48" className="h-full w-full">
          <path d="M10 32 C22 10, 50 10, 62 24 C46 32, 24 34, 10 32 Z" fill="#bae6fd" stroke="#0369a1" strokeWidth="2" />
          <line x1="20" y1="26" x2="50" y2="22" stroke="#0369a1" strokeWidth="1.5" />
        </svg>
      );
    case 'soup-kettle':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <rect x="14" y="22" width="36" height="28" rx="8" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
          <path d="M16 22 Q32 14 48 22" fill="#f97316" fillOpacity="0.8" />
          <path d="M24 14 Q26 8 24 4 M36 14 Q38 8 36 4" stroke="#cbd5e1" strokeWidth="2" fill="none" />
        </svg>
      );
    case 'do-not-press':
      return (
        <svg viewBox="0 0 72 52" className="h-full w-full">
          <rect x="8" y="10" width="56" height="32" rx="10" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.5" />
          <text x="36" y="29" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold" fontFamily="sans-serif">
            NO PRESS
          </text>
        </svg>
      );
    case 'rolling-wheel':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="32" cy="32" r="20" fill="none" stroke="#475569" strokeWidth="5" />
          <line x1="12" y1="32" x2="52" y2="32" stroke="#64748b" strokeWidth="2" />
          <line x1="32" y1="12" x2="32" y2="52" stroke="#64748b" strokeWidth="2" />
        </svg>
      );
    case 'flying-teapot':
      return (
        <svg viewBox="0 0 68 60" className="h-full w-full">
          <ellipse cx="34" cy="36" rx="16" ry="12" fill="#93c5fd" stroke="#1e3a8a" strokeWidth="2" />
          <path d="M50 34 L62 24" stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round" />
          <path d="M18 32 C10 30, 10 42, 18 40" fill="none" stroke="#1e3a8a" strokeWidth="2.5" />
          <line x1="34" y1="14" x2="34" y2="24" stroke="#78350f" strokeWidth="2.5" />
          <ellipse cx="34" cy="14" rx="14" ry="3" fill="#f59e0b" />
        </svg>
      );
    case 'bubble-cluster':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="24" cy="38" r="12" fill="#a5f3fc" fillOpacity="0.45" stroke="#0891b2" strokeWidth="1.5" />
          <circle cx="42" cy="26" r="10" fill="#fbcfe8" fillOpacity="0.45" stroke="#db2777" strokeWidth="1.5" />
          <circle cx="26" cy="18" r="6" fill="#fef08a" fillOpacity="0.55" stroke="#ca8a04" strokeWidth="1.2" />
        </svg>
      );
    case 'enormous-eyes':
      return (
        <svg viewBox="0 0 72 44" className="h-full w-full">
          <circle cx="24" cy="22" r="12" fill="#fff" stroke="#1c1917" strokeWidth="2.5" />
          <circle cx="48" cy="22" r="12" fill="#fff" stroke="#1c1917" strokeWidth="2.5" />
          <circle cx="26" cy="22" r="5" fill="#1c1917" />
          <circle cx="50" cy="22" r="5" fill="#1c1917" />
        </svg>
      );
    case 'creature-wings':
      return (
        <svg viewBox="0 0 80 48" className="h-full w-full">
          <path d="M36 28 C20 6, 4 14, 10 32 C20 34, 30 32, 36 28 Z" fill="#a78bfa" fillOpacity="0.75" stroke="#5b21b6" strokeWidth="1.8" />
          <path d="M44 28 C60 6, 76 14, 70 32 C60 34, 50 32, 44 28 Z" fill="#a78bfa" fillOpacity="0.75" stroke="#5b21b6" strokeWidth="1.8" />
        </svg>
      );
    case 'creature-tail':
      return (
        <svg viewBox="0 0 72 48" className="h-full w-full">
          <path d="M10 34 Q28 42 42 24 Q52 12 62 20" stroke="#ea580c" strokeWidth="6" strokeLinecap="round" fill="none" />
          <polygon points="64,14 58,28 70,24" fill="#ea580c" />
        </svg>
      );
    case 'happy-smile':
      return (
        <svg viewBox="0 0 64 40" className="h-full w-full">
          <path d="M12 16 Q32 36 52 16" stroke="#1c1917" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'horns':
      return (
        <svg viewBox="0 0 64 44" className="h-full w-full">
          <path d="M22 36 Q10 20 18 8 Q24 20 28 36 Z" fill="#fde047" stroke="#854d0e" strokeWidth="1.8" />
          <path d="M42 36 Q54 20 46 8 Q40 20 36 36 Z" fill="#fde047" stroke="#854d0e" strokeWidth="1.8" />
        </svg>
      );
    case 'walking-fish':
      return (
        <svg viewBox="0 0 72 56" className="h-full w-full">
          <ellipse cx="36" cy="26" rx="18" ry="11" fill="#fb923c" stroke="#9a3412" strokeWidth="2" />
          <polygon points="18,26 8,16 8,36" fill="#fb923c" stroke="#9a3412" strokeWidth="2" />
          <circle cx="46" cy="24" r="2.5" fill="#1c1917" />
          <path d="M30 36 L28 48 L34 48 M42 36 L44 48 L50 48" stroke="#9a3412" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'sideways-house':
      return (
        <svg viewBox="0 0 72 64" className="h-full w-full">
          <g transform="rotate(90 36 32)">
            <polygon points="36,10 14,28 58,28" fill="#0284c7" />
            <rect x="18" y="28" width="36" height="24" fill="#fef3c7" stroke="#334155" strokeWidth="2" />
            <rect x="31" y="38" width="10" height="14" fill="#92400e" />
          </g>
        </svg>
      );
    case 'cereal-bowl':
      return (
        <svg viewBox="0 0 64 56" className="h-full w-full">
          <path d="M12 28 H52 C52 44, 42 48, 32 48 C22 48, 12 44, 12 28 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
          <circle cx="22" cy="18" r="3.5" fill="#fbbf24" />
          <circle cx="34" cy="12" r="3.5" fill="#fbbf24" />
          <circle cx="44" cy="20" r="3.5" fill="#fbbf24" />
        </svg>
      );
    case 'toothbrush':
      return (
        <svg viewBox="0 0 72 36" className="h-full w-full">
          <rect x="8" y="18" width="54" height="7" rx="3" fill="#ec4899" />
          <rect x="44" y="10" width="16" height="8" rx="1.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" />
        </svg>
      );
    case 'underground-lamp':
      return (
        <svg viewBox="0 0 56 64" className="h-full w-full">
          <line x1="28" y1="6" x2="28" y2="20" stroke="#57534e" strokeWidth="2.5" />
          <circle cx="28" cy="34" r="14" fill="#fef08a" stroke="#ca8a04" strokeWidth="2" />
        </svg>
      );
    case 'wobbly-flower':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path d="M32 34 Q24 44 34 58" stroke="#16a34a" strokeWidth="3" fill="none" />
          <path d="M32 12 C42 6, 52 22, 38 28 C52 34, 34 46, 26 32 C12 36, 14 14, 32 12 Z" fill="#fb7185" fillOpacity="0.7" stroke="#be123c" strokeWidth="2" />
        </svg>
      );
    case 'wobbly-star':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <polygon points="30,8 40,24 58,22 44,38 50,56 32,44 16,54 20,36 8,24 24,22" fill="#facc15" fillOpacity="0.8" stroke="#a16207" strokeWidth="2" />
        </svg>
      );
    case 'squiggle-door':
      return (
        <svg viewBox="0 0 56 64" className="h-full w-full">
          <path d="M14 56 Q10 24 28 12 Q46 22 42 56 Z" fill="#a855f7" fillOpacity="0.35" stroke="#581c87" strokeWidth="2.5" />
          <circle cx="34" cy="36" r="3" fill="#eab308" />
        </svg>
      );
    case 'emerald-beetle':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <ellipse cx="32" cy="34" rx="14" ry="18" fill="#10b981" stroke="#065f46" strokeWidth="2" />
          <line x1="32" y1="20" x2="32" y2="52" stroke="#065f46" strokeWidth="1.5" />
          <path d="M18 26 L8 20 M16 36 L6 36 M18 44 L10 50 M46 26 L56 20 M48 36 L58 36 M46 44 L54 50" stroke="#065f46" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'spider-web':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <g stroke="#64748b" strokeWidth="1.3" fill="none">
            <line x1="32" y1="32" x2="8" y2="8" />
            <line x1="32" y1="32" x2="56" y2="8" />
            <line x1="32" y1="32" x2="56" y2="56" />
            <line x1="32" y1="32" x2="8" y2="56" />
            <circle cx="32" cy="32" r="9" />
            <circle cx="32" cy="32" r="18" />
            <circle cx="32" cy="32" r="26" />
          </g>
        </svg>
      );
    case 'toadstool':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <rect x="26" y="34" width="12" height="20" rx="4" fill="#fef3c7" stroke="#92400e" strokeWidth="1.8" />
          <path d="M12 34 C12 14, 52 14, 52 34 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1.8" />
          <circle cx="24" cy="24" r="3.5" fill="#fff" />
          <circle cx="38" cy="26" r="3" fill="#fff" />
        </svg>
      );
    case 'songbird':
      return (
        <svg viewBox="0 0 64 56" className="h-full w-full">
          <ellipse cx="32" cy="32" rx="15" ry="11" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
          <circle cx="44" cy="24" r="7" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
          <polygon points="50,22 58,25 50,27" fill="#f59e0b" />
          <circle cx="46" cy="22" r="1.5" fill="#1c1917" />
        </svg>
      );
    case 'curled-fern':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path d="M22 54 Q18 28 36 18 Q48 12 46 24 Q44 32 34 28" stroke="#15803d" strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'spoon-king':
      return (
        <svg viewBox="0 0 56 76" className="h-full w-full">
          <polygon points="18,16 22,6 28,14 34,6 38,16" fill="#facc15" stroke="#854d0e" strokeWidth="1.5" />
          <ellipse cx="28" cy="28" rx="11" ry="14" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
          <rect x="25" y="42" width="6" height="28" rx="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1.8" />
          <circle cx="24" cy="26" r="1.6" fill="#1c1917" />
          <circle cx="32" cy="26" r="1.6" fill="#1c1917" />
          <path d="M24 32 Q28 35 32 32" stroke="#1c1917" strokeWidth="1.5" fill="none" />
        </svg>
      );
    case 'whisper-spoon':
      return (
        <svg viewBox="0 0 56 72" className="h-full w-full">
          <ellipse cx="28" cy="24" rx="10" ry="13" fill="#f1f5f9" stroke="#64748b" strokeWidth="2" />
          <rect x="25.5" y="37" width="5" height="28" rx="2.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
          <circle cx="25" cy="22" r="1.5" fill="#1c1917" />
          <circle cx="31" cy="22" r="1.5" fill="#1c1917" />
        </svg>
      );
    case 'walking-shoe':
      return (
        <svg viewBox="0 0 68 56" className="h-full w-full">
          <path d="M12 38 L18 18 L32 22 L42 32 L58 34 C60 40, 56 44, 48 44 L12 44 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          <line x1="22" y1="44" x2="20" y2="52" stroke="#1c1917" strokeWidth="2.5" />
          <line x1="42" y1="44" x2="44" y2="52" stroke="#1c1917" strokeWidth="2.5" />
        </svg>
      );
    case 'living-chair':
      return (
        <svg viewBox="0 0 64 68" className="h-full w-full">
          <rect x="18" y="12" width="28" height="24" rx="4" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          <rect x="16" y="36" width="32" height="7" rx="2" fill="#b45309" stroke="#78350f" strokeWidth="2" />
          <line x1="20" y1="43" x2="18" y2="60" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="44" y1="43" x2="46" y2="60" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="27" cy="23" r="2" fill="#fff" />
          <circle cx="37" cy="23" r="2" fill="#fff" />
        </svg>
      );
    case 'rocket-pencil':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <g transform="rotate(-35 32 32)">
            <rect x="26" y="18" width="12" height="30" fill="#facc15" stroke="#854d0e" strokeWidth="1.8" />
            <polygon points="26,18 32,6 38,18" fill="#fed7aa" stroke="#854d0e" strokeWidth="1.8" />
            <path d="M28 48 L32 58 L36 48 Z" fill="#ef4444" />
          </g>
        </svg>
      );
    case 'what-if-bubble':
      return (
        <svg viewBox="0 0 76 52" className="h-full w-full">
          <rect x="6" y="6" width="64" height="32" rx="14" fill="#fff" stroke="#475569" strokeWidth="2" />
          <polygon points="22,38 16,48 30,38" fill="#fff" stroke="#475569" strokeWidth="2" />
          <text x="38" y="26" textAnchor="middle" fill="#1e293b" fontSize="11" fontWeight="bold" fontFamily="serif">
            What if?
          </text>
        </svg>
      );
    case 'star-window':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <rect x="16" y="14" width="32" height="36" rx="16" fill="#fef08a" stroke="#f59e0b" strokeWidth="2" />
          <circle cx="28" cy="28" r="5" fill="#93c5fd" />
          <circle cx="38" cy="36" r="3" fill="#f472b6" />
        </svg>
      );
    case 'sky-fire':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path d="M32 10 C42 24, 48 38, 32 52 C16 38, 22 24, 32 10 Z" fill="#fb923c" />
          <path d="M32 24 C38 32, 40 42, 32 50 C24 42, 26 32, 32 24 Z" fill="#fef08a" />
        </svg>
      );
    case 'ocean-whale':
      return (
        <svg viewBox="0 0 80 48" className="h-full w-full">
          <path
            d="M10 26 C22 10, 48 10, 64 20 C70 24, 74 16, 76 12 C74 22, 68 26, 62 28 C68 32, 72 36, 70 40 C62 36, 56 30, 48 30 C32 34, 16 34, 10 26 Z"
            fill="#bae6fd"
            stroke="#fef08a"
            strokeWidth="1.8"
          />
        </svg>
      );
    case 'sky-hole':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="32" cy="32" r="18" fill="#6366f1" fillOpacity="0.65" stroke="#fef08a" strokeWidth="2" strokeDasharray="5 3" />
          <circle cx="32" cy="32" r="8" fill="#fef08a" />
        </svg>
      );
    case 'crescent-moon':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path d="M40 12 A20 20 0 1 0 52 44 A15 15 0 1 1 40 12 Z" fill="#fef08a" />
        </svg>
      );
    case 'tiny-sun':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="32" cy="32" r="13" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
            <line
              key={d}
              x1="32"
              y1="10"
              x2="32"
              y2="16"
              stroke="#eab308"
              strokeWidth="2.5"
              strokeLinecap="round"
              transform={`rotate(${d} 32 32)`}
            />
          ))}
        </svg>
      );
    case 'rainbow-arc':
      return (
        <svg viewBox="0 0 72 48" className="h-full w-full">
          <path d="M10 38 A26 26 0 0 1 62 38" fill="none" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
          <path d="M15 38 A21 21 0 0 1 57 38" fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
          <path d="M20 38 A16 16 0 0 1 52 38" fill="none" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'little-heart':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path
            d="M32 52 C14 40, 10 26, 18 18 C24 12, 32 18, 32 24 C32 18, 40 12, 46 18 C54 26, 50 40, 32 52 Z"
            fill="#f43f5e"
            fillOpacity="0.82"
            stroke="#9f1239"
            strokeWidth="2"
          />
        </svg>
      );
    case 'tiny-butterfly':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <ellipse cx="22" cy="26" rx="12" ry="14" fill="#c084fc" fillOpacity="0.8" stroke="#6b21a8" strokeWidth="1.5" />
          <ellipse cx="42" cy="26" rx="12" ry="14" fill="#c084fc" fillOpacity="0.8" stroke="#6b21a8" strokeWidth="1.5" />
          <ellipse cx="24" cy="40" rx="9" ry="10" fill="#f472b6" fillOpacity="0.8" stroke="#9d174d" strokeWidth="1.5" />
          <ellipse cx="40" cy="40" rx="9" ry="10" fill="#f472b6" fillOpacity="0.8" stroke="#9d174d" strokeWidth="1.5" />
          <line x1="32" y1="18" x2="32" y2="48" stroke="#292524" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'curly-swirl':
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path d="M32 32 m-2 0 a 4 4 0 1 0 8 0 a 9 9 0 1 0 -18 0 a 15 15 0 1 0 28 0" fill="none" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'tall-tree':
      return (
        <svg viewBox="0 0 64 72" className="h-full w-full">
          <rect x="27" y="40" width="10" height="24" rx="2" fill="#78350f" />
          <circle cx="32" cy="28" r="18" fill="#4ade80" fillOpacity="0.82" stroke="#15803d" strokeWidth="2" />
          <circle cx="22" cy="34" r="11" fill="#22c55e" fillOpacity="0.8" />
          <circle cx="42" cy="34" r="11" fill="#22c55e" fillOpacity="0.8" />
        </svg>
      );
    case 'little-door':
      return (
        <svg viewBox="0 0 56 64" className="h-full w-full">
          <path d="M14 56 V26 C14 14, 42 14, 42 26 V56 Z" fill="#b45309" stroke="#451a03" strokeWidth="2" />
          <circle cx="35" cy="38" r="3" fill="#fef08a" />
        </svg>
      );
    case 'happy-cloud':
      return (
        <svg viewBox="0 0 72 48" className="h-full w-full">
          <path
            d="M18 36H54C60 36 64 31 64 26C64 21 59 17 54 18C51 11 43 9 37 13C31 9 22 12 20 19C13 19 10 24 10 29C10 33 13 36 18 36Z"
            fill="#f8fafc"
            stroke="#64748b"
            strokeWidth="2"
          />
          <circle cx="30" cy="24" r="1.5" fill="#1e293b" />
          <circle cx="42" cy="24" r="1.5" fill="#1e293b" />
          <path d="M32 28 Q36 31 40 28" stroke="#1e293b" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'glow-star':
    default:
      return (
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path d="M32 8 L37 25 L54 32 L37 39 L32 56 L27 39 L10 32 L27 25 Z" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.5" />
        </svg>
      );
  }
}

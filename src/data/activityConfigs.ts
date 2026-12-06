export interface ActivityPieceDef {
  id: string;
  label: string;
}

export interface ActivityConfig {
  chapterNumber: number;
  hint: string;
  palette: string[];
  pieces: ActivityPieceDef[];
  defaultWobble?: boolean;
  noErasing?: boolean;
  calmMinimal?: boolean;
  nightSky?: boolean;
  specialTool?:
    | 'flip-world'
    | 'quiet-timer'
    | 'float-clouds'
    | 'sprint-30s'
    | 'splash-turn'
    | 'shift-gravity'
    | 'wobble-info'
    | 'sense-tags'
    | 'what-if'
    | 'empty-breath'
    | 'constellation';
}

export const STUDIO_PALETTE: string[] = [
  '#2c221e', // Charcoal Ink
  '#7c4d9e', // Plum Purple
  '#2563eb', // Cobalt Blue
  '#0ea5e9', // Sky Blue
  '#0d9488', // Deep Teal
  '#16a34a', // Leaf Green
  '#84cc16', // Spring Moss
  '#eab308', // Marigold Gold
  '#f97316', // Tangerine
  '#dc2626', // Poppy Red
  '#ec4899', // Rose Pink
  '#854d0e', // Tree Bark Brown
];

export const ACTIVITY_CONFIGS: Record<number, ActivityConfig> = {
  1: {
    chapterNumber: 1,
    hint: 'Drag wrong-way pieces or draw something delightfully wrong',
    palette: STUDIO_PALETTE,
    specialTool: 'flip-world',
    pieces: [
      {id: 'sideways-tree', label: 'Sideways Tree'},
      {id: 'purple-canopy', label: 'Purple Leaves'},
      {id: 'cloud-roots', label: 'Cloud Roots'},
      {id: 'house-17', label: '17-Window House'},
      {id: 'winged-dog', label: 'Winged Dog'},
      {id: 'moon-stairs', label: 'Moon Stairs'},
      {id: 'little-door', label: 'Trunk Door'},
      {id: 'rainbow-arc', label: 'Upside Rainbow'},
      {id: 'happy-cloud', label: 'Happy Cloud'},
      {id: 'tiny-sun', label: 'Tiny Sun'},
    ],
  },
  2: {
    chapterNumber: 2,
    hint: 'Place an object to study closely, then sketch every tiny detail',
    palette: STUDIO_PALETTE,
    specialTool: 'quiet-timer',
    pieces: [
      {id: 'leaf-specimen', label: 'Green Leaf'},
      {id: 'spiral-shell', label: 'Spiral Shell'},
      {id: 'river-stone', label: 'River Stone'},
      {id: 'wildflower', label: 'Wildflower'},
      {id: 'magnifier', label: 'Magnifier'},
      {id: 'emerald-beetle', label: 'Tiny Beetle'},
      {id: 'curled-fern', label: 'Curled Fern'},
      {id: 'toadstool', label: 'Toadstool'},
      {id: 'tiny-butterfly', label: 'Butterfly'},
    ],
  },
  3: {
    chapterNumber: 3,
    hint: 'Build a floating civilization above the clouds & paint sky rivers',
    palette: STUDIO_PALETTE,
    specialTool: 'float-clouds',
    pieces: [
      {id: 'cloud-island', label: 'Cloud Island'},
      {id: 'floating-house', label: 'Sky House'},
      {id: 'silver-bird', label: 'Silver Bird'},
      {id: 'cloud-person', label: 'Sky Waver'},
      {id: 'sky-bridge', label: 'Mist Bridge'},
      {id: 'rain-drop', label: 'Sky Rain'},
      {id: 'happy-cloud', label: 'Fluffy Cloud'},
      {id: 'rainbow-arc', label: 'Sky Rainbow'},
      {id: 'tiny-sun', label: 'Warm Sun'},
      {id: 'glow-star', label: 'Sky Spark'},
    ],
  },
  4: {
    chapterNumber: 4,
    hint: 'Drag wacky contraption parts & wire your impossible machine',
    palette: STUDIO_PALETTE,
    specialTool: 'sprint-30s',
    pieces: [
      {id: 'brass-gear', label: 'Brass Gear'},
      {id: 'propeller-wing', label: 'Wing'},
      {id: 'soup-kettle', label: 'Soup Engine'},
      {id: 'do-not-press', label: 'DO NOT PRESS'},
      {id: 'rolling-wheel', label: 'Wheel'},
      {id: 'flying-teapot', label: 'Flying Teapot'},
      {id: 'bubble-cluster', label: 'Bubbles'},
      {id: 'rocket-pencil', label: 'Rocket'},
      {id: 'curly-swirl', label: 'Spring Coil'},
      {id: 'glow-star', label: 'Spark'},
    ],
  },
  5: {
    chapterNumber: 5,
    hint: 'Splash random paint, turn the page sideways & find what is hiding',
    palette: STUDIO_PALETTE,
    specialTool: 'splash-turn',
    pieces: [
      {id: 'enormous-eyes', label: 'Big Eyes'},
      {id: 'creature-wings', label: 'Wings'},
      {id: 'creature-tail', label: 'Tail'},
      {id: 'happy-smile', label: 'Smile'},
      {id: 'horns', label: 'Little Horns'},
      {id: 'little-heart', label: 'Heart'},
      {id: 'curly-swirl', label: 'Swirl'},
      {id: 'glow-star', label: 'Star'},
      {id: 'tiny-butterfly', label: 'Butterfly'},
    ],
  },
  6: {
    chapterNumber: 6,
    hint: 'Shift gravity and arrange a world with different rules',
    palette: STUDIO_PALETTE,
    specialTool: 'shift-gravity',
    pieces: [
      {id: 'walking-fish', label: 'Walking Fish'},
      {id: 'sideways-house', label: 'Sideways House'},
      {id: 'cereal-bowl', label: 'Floating Cereal'},
      {id: 'toothbrush', label: 'Flying Brush'},
      {id: 'underground-lamp', label: 'Tunnel Lamp'},
      {id: 'tall-tree', label: 'Tilted Tree'},
      {id: 'happy-cloud', label: 'Low Cloud'},
      {id: 'little-door', label: 'Wall Door'},
      {id: 'walking-shoe', label: 'Sky Shoe'},
    ],
  },
  7: {
    chapterNumber: 7,
    hint: 'Other-hand wobble is on — no erasing, just follow where lines go',
    palette: STUDIO_PALETTE,
    defaultWobble: true,
    noErasing: true,
    specialTool: 'wobble-info',
    pieces: [
      {id: 'wobbly-flower', label: 'Wobbly Flower'},
      {id: 'wobbly-star', label: 'Wonky Star'},
      {id: 'squiggle-door', label: 'Doorway'},
      {id: 'enormous-eyes', label: 'Silly Eyes'},
      {id: 'curly-swirl', label: 'Squiggle'},
      {id: 'little-heart', label: 'Heart'},
      {id: 'happy-smile', label: 'Smile'},
      {id: 'tiny-butterfly', label: 'Butterfly'},
    ],
  },
  8: {
    chapterNumber: 8,
    hint: 'Place & sketch tiny garden wonders you noticed in silence',
    palette: STUDIO_PALETTE,
    specialTool: 'sense-tags',
    pieces: [
      {id: 'emerald-beetle', label: 'Beetle'},
      {id: 'spider-web', label: 'Spiderweb'},
      {id: 'toadstool', label: 'Mushroom'},
      {id: 'songbird', label: 'Songbird'},
      {id: 'curled-fern', label: 'Fern'},
      {id: 'garden-leaf', label: 'Leaf'},
      {id: 'wildflower', label: 'Flower'},
      {id: 'tiny-butterfly', label: 'Butterfly'},
      {id: 'tall-tree', label: 'Old Tree'},
      {id: 'tiny-sun', label: 'Sunbeam'},
    ],
  },
  9: {
    chapterNumber: 9,
    hint: 'Stage your secret object kingdom & keep asking "What if?"',
    palette: STUDIO_PALETTE,
    specialTool: 'what-if',
    pieces: [
      {id: 'spoon-king', label: 'Spoon King'},
      {id: 'whisper-spoon', label: 'Whisper Spoon'},
      {id: 'walking-shoe', label: 'Walking Shoe'},
      {id: 'living-chair', label: 'Living Chair'},
      {id: 'rocket-pencil', label: 'Rocket Pencil'},
      {id: 'what-if-bubble', label: '"What If?"'},
      {id: 'little-door', label: 'Secret Door'},
      {id: 'enormous-eyes', label: 'Watching Eyes'},
      {id: 'house-17', label: 'Castle'},
    ],
  },
  10: {
    chapterNumber: 10,
    hint: 'Sit quietly with the empty page until a line feels ready',
    palette: STUDIO_PALETTE,
    calmMinimal: true,
    specialTool: 'empty-breath',
    pieces: [
      {id: 'cloud-house', label: 'Cloud House'},
      {id: 'enormous-eyes', label: 'Little Eyes'},
      {id: 'creature-wings', label: 'Wings'},
      {id: 'little-door', label: 'Threshold Door'},
      {id: 'curly-swirl', label: 'First Line'},
      {id: 'glow-star', label: 'Idea Spark'},
      {id: 'tiny-butterfly', label: 'Butterfly'},
      {id: 'little-heart', label: 'Heart'},
    ],
  },
  11: {
    chapterNumber: 11,
    hint: 'Imagine what the night sky might be — before anyone named stars',
    palette: [
      '#fef08a',
      '#fde047',
      '#93c5fd',
      '#60a5fa',
      '#f9a8d4',
      '#c084fc',
      '#a7f3d0',
      '#34d399',
      '#fed7aa',
      '#fb923c',
      '#f87171',
      '#ffffff',
    ],
    nightSky: true,
    specialTool: 'constellation',
    pieces: [
      {id: 'star-window', label: 'World Window'},
      {id: 'sky-fire', label: 'Tiny Sky Fire'},
      {id: 'ocean-whale', label: 'Sky Whale'},
      {id: 'sky-hole', label: 'Universe Hole'},
      {id: 'crescent-moon', label: 'Moon Boat'},
      {id: 'glow-star', label: 'Star Spark'},
      {id: 'cloud-house', label: 'Sky Castle'},
      {id: 'rainbow-arc', label: 'Nebula Arc'},
      {id: 'tiny-butterfly', label: 'Star Moth'},
    ],
  },
};

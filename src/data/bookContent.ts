export type PageKind =
  | 'cover'
  | 'belongs-to'
  | 'dedication'
  | 'note-parents'
  | 'before-begin'
  | 'story'
  | 'illustration'
  | 'activity'
  | 'sketch-canvas'
  | 'back-cover';

export type SceneThemeKey =
  | 'cover'
  | 'belongs-to'
  | 'dedication'
  | 'wrong-way'
  | 'leaf-noticed'
  | 'cloud-city'
  | 'impossible-machine'
  | 'hiding-picture'
  | 'upside-down'
  | 'wobbly-drawing'
  | 'secret-garden'
  | 'spoon-kingdom'
  | 'empty-page'
  | 'first-night'
  | 'back-cover';

export interface StoryLine {
  text: string;
  isDialogue?: boolean;
  paragraphBreak?: boolean;
  cue?: string;
}

export interface BookPage {
  id: string;
  pageNumber: number;
  kind: PageKind;
  chapterNumber?: number;
  kicker?: string;
  title?: string;
  subtitle?: string;
  image?: string;
  sceneTheme?: SceneThemeKey;
  lines?: StoryLine[];
  activityBullets?: string[];
  narrationText?: string;
}

export interface BookSpread {
  id: string;
  label: string;
  chapterNumber?: number;
  left: BookPage | null;
  right: BookPage | null;
}

function buildNarration(title: string | undefined, lines: StoryLine[]): string {
  const parts: string[] = [];
  if (title) {
    parts.push(`${title}.`);
  }
  let currentParagraph: string[] = [];
  for (const line of lines) {
    if (line.paragraphBreak && currentParagraph.length > 0) {
      parts.push(currentParagraph.join(' '));
      currentParagraph = [];
    }
    currentParagraph.push(line.text);
  }
  if (currentParagraph.length > 0) {
    parts.push(currentParagraph.join(' '));
  }
  return parts.join('\n\n');
}

const dedicationLines: StoryLine[] = [
  {
    text: 'For my daughter, who sees the world through magical experiences, with a big heart filled with love and care.',
  },
  {
    text: 'You are my inspiration and a true North.',
    paragraphBreak: true,
  },
  {
    text: 'All my love, Mommy.',
    paragraphBreak: true,
    cue: 'heart-glow',
  },
];

const noteForParentsLines: StoryLine[] = [
  {
    text: "This book is an invitation to give your child's imagination some room to breathe.",
  },
  {
    text: 'Children are naturally curious, creative and willing to imagine possibilities that don’t always follow the rules of the world around them.',
  },
  {
    text: 'As they grow, they learn facts, patterns, expectations and the “right” ways to do things, which are valuable, but can sometimes make them afraid of being wrong.',
  },
  {
    text: 'These activities are designed to create a small space where there are no wrong answers, no perfect drawings and no rules that have to be followed.',
    paragraphBreak: true,
  },
  {
    text: 'Let your child experiment, make strange things, change their mind and surprise themselves.',
  },
  {
    text: 'Most importantly, resist the urge to correct their imagination.',
  },
  {
    text: 'There is no need for the activity to produce something impressive—the real goal is to practise wondering, noticing, inventing and thinking independently.',
  },
];

const beforeBeginLines: StoryLine[] = [
  {
    text: "For the next 11 adventures, we’re going to practise something very important: wondering.",
  },
  {text: 'You don’t have to be right.', paragraphBreak: true},
  {text: 'You don’t have to make something beautiful.'},
  {text: 'You don’t have to know the answer.'},
  {text: 'You can make something strange.', cue: 'wonder-spark'},
  {text: 'You can change your mind.'},
  {text: 'You can even break the rules.', cue: 'rule-break'},
  {
    text: 'Because sometimes the best ideas begin with unstructure imagination.',
    paragraphBreak: true,
    cue: 'wonder-glow',
  },
];

const ch1Lines: StoryLine[] = [
  {text: 'Mia opened her sketchbook and drew a tree.'},
  {text: 'Then she stopped.', paragraphBreak: true},
  {text: '“Trees don’t grow like that,” she thought.', isDialogue: true},
  {text: 'But today was different.', paragraphBreak: true},
  {text: 'She turned the tree sideways.', cue: 'turn-sideways'},
  {text: 'Then she put its roots in the clouds.', cue: 'roots-clouds'},
  {
    text: 'She gave the tree purple leaves, a door in its trunk and a tiny staircase leading to the moon.',
    cue: 'moon-stairs',
  },
  {text: 'Mia looked at her drawing.', paragraphBreak: true},
  {text: 'For a moment, she wondered if she had done it wrong.'},
  {text: 'Then the little tree whispered,', paragraphBreak: true},
  {
    text: '“Who said I had to grow the ordinary way?”',
    isDialogue: true,
    cue: 'tree-whisper',
  },
  {text: 'And Mia smiled.', paragraphBreak: true, cue: 'smile-bloom'},
];

const ch1ActivityLines: StoryLine[] = [
  {text: 'Give yourself paper and whatever drawing materials you enjoy.'},
  {
    text: 'For this activity, the normal rules don’t apply. Draw something familiar—but deliberately make everything wrong.',
    paragraphBreak: true,
  },
  {
    text: 'A tree can grow sideways. The sky can be underneath the ground. A house can have seventeen windows. A dog can have three legs and wings.',
    paragraphBreak: true,
  },
  {text: 'There is only one rule:', paragraphBreak: true},
  {text: 'There are no wrong drawings.'},
  {
    text: 'Don’t look at examples or copy what someone else has drawn. Let yourself decide what to create.',
    paragraphBreak: true,
  },
];

const ch2Lines: StoryLine[] = [
  {text: 'Lenny found a little green leaf on the table.'},
  {text: '“At first, it’s just a leaf,” he said.', isDialogue: true},
  {text: 'He looked again.', paragraphBreak: true, cue: 'zoom-inspect'},
  {text: 'There were tiny lines running through it.', cue: 'leaf-veins'},
  {text: 'Then he noticed a tiny brown spot.', cue: 'leaf-spots'},
  {text: 'Then another.'},
  {text: 'He noticed that one side was darker than the other.'},
  {text: 'He noticed a tiny tear near the edge.'},
  {
    text: 'The longer she looked, the more the leaf seemed to change.',
    paragraphBreak: true,
    cue: 'leaf-transform',
  },
  {text: 'Lenny suddenly realised something.', paragraphBreak: true},
  {text: 'The leaf hadn’t become more interesting.'},
  {text: 'He had simply started noticing it.', cue: 'wonder-glow'},
];

const ch2ActivityLines: StoryLine[] = [
  {
    text: 'Place one ordinary object in front of you, a leaf, stone, flower, shell or toy.',
  },
  {text: 'Look at it silently for ten minutes.'},
  {
    text: 'Then draw what you actually see, rather than what you think the object is supposed to look like.',
    paragraphBreak: true,
  },
  {
    text: 'Notice tiny details, shadows, textures, unusual shapes and things you didn’t notice at first.',
    paragraphBreak: true,
  },
];

const ch3Lines: StoryLine[] = [
  {text: 'No one knew that a city existed above the clouds.'},
  {text: 'Its streets were made from mist.', cue: 'cloud-mist'},
  {text: 'Its houses floated.', cue: 'houses-float'},
  {text: 'Its rivers flowed through the sky.'},
  {
    text: 'The people who lived there travelled by riding enormous birds made of silver clouds.',
    cue: 'silver-birds',
  },
  {
    text: 'One afternoon, a little girl named Emily looked up.',
    paragraphBreak: true,
  },
  {text: 'She noticed something moving inside a cloud.'},
  {text: 'She blinked.'},
  {text: 'The people above the clouds noticed her too.', paragraphBreak: true},
  {text: 'And one of them waved.', cue: 'cloud-wave'},
  {text: 'Emily waved back.', cue: 'cloud-wave'},
  {
    text: 'From that day on, whenever someone said, “It’s only a cloud,” Emily knew better.',
    paragraphBreak: true,
  },
];

const ch3ActivityLines: StoryLine[] = [
  {text: 'Go outside and lie somewhere comfortable.'},
  {text: 'Look at the clouds.'},
  {
    text: 'Don’t ask, “What animal does that cloud look like?”',
    paragraphBreak: true,
  },
  {
    text: 'Instead, ask yourself: “What if this is actually another world?”',
  },
  {
    text: 'Invent the civilization living inside the clouds.',
    paragraphBreak: true,
  },
  {text: 'There are no scientific rules in this world.', paragraphBreak: true},
];

const ch4Lines: StoryLine[] = [
  {
    text: 'Sarah invented a machine that could turn boring days into exciting ones.',
  },
  {
    text: 'It had six wheels, three wings, a soup-powered engine and a button labelled “DO NOT PRESS.”',
    cue: 'gear-spin',
  },
  {text: 'Naturally, Sarah pressed it.', paragraphBreak: true, cue: 'press-button'},
  {text: 'The machine exploded into bubbles.', cue: 'bubble-burst'},
  {text: 'Every boring thing in the town suddenly became interesting.'},
  {text: 'The bins started singing.', paragraphBreak: true, cue: 'music-notes'},
  {text: 'The pavement began dancing.', cue: 'music-notes'},
  {text: 'The clouds changed shape every few seconds.', cue: 'bubble-burst'},
  {text: 'Sarah stared at her machine.', paragraphBreak: true},
  {
    text: '“I don’t think it’s working properly.”',
    isDialogue: true,
  },
  {text: 'The machine beeped.', paragraphBreak: true},
  {
    text: '“Perhaps,” it said, “your idea of properly is the problem.”',
    isDialogue: true,
    cue: 'bubble-burst',
  },
];

const ch4ActivityLines: StoryLine[] = [
  {text: 'Give yourself 30 seconds to invent a machine that doesn’t exist.'},
  {text: 'Don’t research one.'},
  {text: 'Draw it or build a model.'},
  {text: 'Then ask yourself:', paragraphBreak: true},
  {text: 'The stranger the machine, the better.', paragraphBreak: true},
];

const ch5Lines: StoryLine[] = [
  {text: 'David put a blob of blue paint on his paper.', cue: 'paint-blue'},
  {text: 'Then yellow.', cue: 'paint-yellow'},
  {text: 'Then red.', cue: 'paint-red'},
  {text: 'He made a crooked line.'},
  {
    text: '“This doesn’t look like anything,” he said.',
    paragraphBreak: true,
    isDialogue: true,
  },
  {
    text: 'But when he turned the page sideways, he saw two enormous eyes.',
    cue: 'creature-eyes',
  },
  {text: 'He added a tail.', cue: 'creature-wings'},
  {text: 'Then some wings.', cue: 'creature-wings'},
  {
    text: 'Suddenly there was a creature staring back at him.',
    paragraphBreak: true,
    cue: 'creature-appear',
  },
  {text: '“Where did you come from?” David asked.', isDialogue: true},
  {text: 'The creature smiled.', paragraphBreak: true},
  {
    text: '“I was here the whole time. You just hadn’t found me yet.”',
    isDialogue: true,
    cue: 'creature-appear',
  },
];

const ch5ActivityLines: StoryLine[] = [
  {text: 'Give yourself paper and paint.'},
  {text: 'Don’t decide what you’re painting.'},
  {text: 'Make random marks, shapes and colours.'},
  {text: 'Afterwards, look at your finished painting.', paragraphBreak: true},
  {text: 'Can you find a creature hiding inside it?'},
  {
    text: 'You don’t have to find anything. Sometimes an abstract painting can simply remain abstract.',
    paragraphBreak: true,
  },
];

const ch6Lines: StoryLine[] = [
  {
    text: 'One morning, Thabo woke up and discovered that gravity had moved.',
    cue: 'gravity-shift',
  },
  {text: 'His blanket floated sideways.', cue: 'gravity-shift'},
  {text: 'His toothbrush flew across the bathroom.', cue: 'items-float'},
  {text: 'His cereal climbed out of the bowl and stuck to the wall.'},
  {
    text: 'Outside, people were walking along the sides of buildings.',
    paragraphBreak: true,
    cue: 'gravity-sideways',
  },
  {text: 'At first everyone panicked.', paragraphBreak: true},
  {text: 'Then someone laughed.', cue: 'laugh-spark'},
  {text: 'Children started climbing sideways.'},
  {text: 'Architects began designing sideways houses.'},
  {text: 'And by lunchtime, Thabo had a new thought.', paragraphBreak: true},
  {text: 'Maybe the world hadn’t broken.'},
  {
    text: 'Maybe it had simply changed the rules.',
    cue: 'gravity-sideways',
  },
];

const ch6ActivityLines: StoryLine[] = [
  {
    text: 'Imagine a world where one important rule of reality is completely different.',
  },
  {text: 'Then explore the consequences.', paragraphBreak: true},
  {
    text: 'The goal isn’t just to invent something strange—it’s to think through a completely different possibility.',
    paragraphBreak: true,
  },
];

const ch7Lines: StoryLine[] = [
  {text: 'Sam picked up her pencil with the wrong hand.'},
  {text: 'The line went left.', cue: 'wobble-left'},
  {text: 'Then right.', cue: 'wobble-right'},
  {text: 'Then somewhere completely unexpected.', cue: 'wobble-loop'},
  {text: '“This is terrible!” Sam laughed.', paragraphBreak: true, isDialogue: true},
  {text: 'But then she looked closer.'},
  {
    text: 'Her strange drawing didn’t look like the thing she had planned to draw.',
  },
  {text: 'It looked like something new.', cue: 'wobble-bloom'},
  {text: 'Sam smiled.', paragraphBreak: true},
  {text: 'Maybe making mistakes wasn’t always about getting something wrong.'},
  {
    text: 'Maybe sometimes a mistake was simply a door to somewhere you hadn’t thought of going.',
    cue: 'wobble-bloom',
  },
];

const ch7ActivityLines: StoryLine[] = [
  {
    text: 'Draw a familiar object using the hand you don’t normally draw with.',
  },
  {text: 'No erasing.', paragraphBreak: true},
  {text: 'No starting again.'},
  {text: 'No worrying about whether it looks good.'},
  {
    text: 'The purpose isn’t to create a beautiful picture. It’s to experience what happens when the usual way of doing something is removed.',
    paragraphBreak: true,
  },
];

const ch8Lines: StoryLine[] = [
  {text: 'Nora walked through the garden without saying a word.'},
  {text: 'At first, she thought there was nothing unusual.'},
  {text: 'Then she heard a tiny buzzing sound.', paragraphBreak: true, cue: 'garden-buzz'},
  {text: 'She saw a beetle hiding beneath a leaf.', cue: 'beetle-glow'},
  {text: 'She noticed a spiderweb shining in the sunlight.', cue: 'web-shimmer'},
  {text: 'She felt the rough bark of a tree.'},
  {text: 'She heard birds she had never noticed before.'},
  {text: 'The garden hadn’t changed.', paragraphBreak: true},
  {text: 'Nora had.'},
  {
    text: 'And suddenly the ordinary garden felt like a secret world that had been waiting for her to pay attention.',
    cue: 'garden-magic',
  },
];

const ch8ActivityLines: StoryLine[] = [
  {text: 'Take a quiet walk.'},
  {text: 'For the first few minutes, don’t talk.'},
  {text: 'Notice:', paragraphBreak: true},
  {
    text: 'When you return, draw the most interesting thing you discovered.',
    paragraphBreak: true,
  },
];

const ch9Lines: StoryLine[] = [
  {text: 'Oliver picked up his spoon.'},
  {text: '“Good morning,” said the spoon.', isDialogue: true, cue: 'spoon-talk'},
  {text: 'Oliver froze.', paragraphBreak: true},
  {text: '“Did you just talk?”', isDialogue: true},
  {
    text: '“Of course,” said the spoon. “We’re all very worried.”',
    isDialogue: true,
    cue: 'spoon-talk',
  },
  {text: '“About what?”', isDialogue: true},
  {
    text: '“The humans are beginning to suspect we’re alive.”',
    isDialogue: true,
    cue: 'spoons-peek',
  },
  {text: 'Oliver looked around the kitchen.', paragraphBreak: true, cue: 'spoons-peek'},
  {text: 'Every spoon was staring at him.', cue: 'spoons-peek'},
  {text: 'One of them whispered,', paragraphBreak: true},
  {text: '“He knows.”', isDialogue: true, cue: 'spoon-whisper'},
  {text: 'Oliver slowly put his cereal bowl down.', paragraphBreak: true},
  {text: 'He suddenly wondered how long the spoons had been watching him.'},
];

const ch9ActivityLines: StoryLine[] = [
  {text: 'Choose an ordinary object.'},
  {text: 'A spoon. A shoe. A chair. A pencil.'},
  {text: 'Then begin asking: “What if?”', paragraphBreak: true},
  {
    text: 'Keep going until the ideas become completely ridiculous. Don’t worry about making the story logical.',
    paragraphBreak: true,
  },
];

const ch10Lines: StoryLine[] = [
  {text: 'The page was completely empty.'},
  {text: 'Lily stared at it.'},
  {text: '“I don’t know what to make.”', isDialogue: true},
  {text: 'The page didn’t answer.', paragraphBreak: true},
  {text: 'So Lily waited.'},
  {text: 'She drew one line.', paragraphBreak: true, cue: 'draw-line-one'},
  {text: 'Then another.', cue: 'draw-line-two'},
  {text: 'A strange little shape appeared.', cue: 'shape-appear'},
  {text: 'She added eyes.', cue: 'shape-eyes'},
  {text: 'Then wings.'},
  {text: 'Then a tiny house floating on a cloud.', cue: 'cloud-house'},
  {text: 'Soon the empty page wasn’t empty anymore.', paragraphBreak: true, cue: 'doorway-magic'},
  {text: 'Lily looked at everything she had created.', paragraphBreak: true},
  {text: 'Nobody had shown it to her.'},
  {text: 'Nobody had told her what it should be.'},
  {text: 'It had come from somewhere inside her.', cue: 'doorway-magic'},
];

const ch10ActivityLines: StoryLine[] = [
  {
    text: 'Give yourself 30–60 minutes without screens, reference pictures, books or internet searches.',
  },
  {
    text: 'Use simple materials—paper, pencils, blocks, clay or anything you like.',
  },
  {
    text: 'Then say: “Make something you’ve never seen before.”',
    paragraphBreak: true,
  },
  {
    text: 'If you think, “I don’t know what to make,” don’t immediately look for an idea. Give yourself time to sit with the empty space. Eventually, something usually appears.',
    paragraphBreak: true,
  },
];

const ch11Lines: StoryLine[] = [
  {text: 'Long ago, a little girl walked outside after sunset.'},
  {text: 'She looked up.'},
  {text: 'Thousands of tiny lights covered the darkness.', cue: 'stars-ignite'},
  {text: 'She had never seen anything like them.', paragraphBreak: true},
  {text: 'Nobody had told her what stars were.'},
  {text: 'So she wondered.', paragraphBreak: true, cue: 'wonder-cosmos'},
  {text: 'Perhaps they were windows into other worlds.', cue: 'cosmos-windows'},
  {text: 'Perhaps they were tiny fires.'},
  {
    text: 'Perhaps they were creatures swimming through an enormous black ocean.',
    cue: 'sky-whale',
  },
  {
    text: 'Perhaps they were holes in the sky, with another universe shining through.',
    cue: 'cosmos-windows',
  },
  {text: 'She didn’t know.', paragraphBreak: true},
  {
    text: 'And for a little while, not knowing was the most wonderful thing in the world.',
    cue: 'wonder-cosmos',
  },
];

const ch11ActivityLines: StoryLine[] = [
  {text: 'Go outside at night and look at the sky.'},
  {
    text: 'For a few minutes, don’t explain constellations, planets or astronomy.',
  },
  {
    text: 'Ask yourself: “Imagine you are the first human who has ever looked up at this sky. You don’t know what stars are. What do you think they might be?”',
    paragraphBreak: true,
  },
  {
    text: 'Let your explanation be completely fantastical. Afterwards, if you want to learn the scientific explanation, look it up together.',
    paragraphBreak: true,
  },
];

export const BOOK_SPREADS: BookSpread[] = [
  {
    id: 'spread-cover',
    label: 'Front Cover',
    left: null,
    right: {
      id: 'page-cover',
      pageNumber: 1,
      kind: 'cover',
      title: 'A World Without Rules',
      subtitle: 'Adventures for Curious Minds',
      image: `${import.meta.env.BASE_URL}assets/book/page_1.jpg`,
      sceneTheme: 'cover',
      narrationText:
        'A World Without Rules. Adventures for Curious Minds. By R. M. Isherwood.',
    },
  },
  {
    id: 'spread-front-matter-1',
    label: 'Dedication',
    left: {
      id: 'page-belongs-to',
      pageNumber: 3,
      kind: 'belongs-to',
      title: 'This Book Belongs To',
      image: `${import.meta.env.BASE_URL}assets/book/page_3.jpg`,
      sceneTheme: 'belongs-to',
      narrationText: 'This book belongs to a curious mind.',
    },
    right: {
      id: 'page-dedication',
      pageNumber: 5,
      kind: 'dedication',
      title: 'For Imogene',
      image: `${import.meta.env.BASE_URL}assets/book/page_5.jpg`,
      sceneTheme: 'dedication',
      lines: dedicationLines,
      narrationText: buildNarration('For Imogene', dedicationLines),
    },
  },
  {
    id: 'spread-front-matter-2',
    label: 'Note & Introduction',
    left: {
      id: 'page-note-parents',
      pageNumber: 6,
      kind: 'note-parents',
      title: 'A Note for Parents',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
      lines: noteForParentsLines,
      narrationText: buildNarration('A Note for Parents', noteForParentsLines),
    },
    right: {
      id: 'page-before-begin',
      pageNumber: 7,
      kind: 'before-begin',
      kicker: 'Before We Begin',
      title: 'There Are No Wrong Answers',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
      lines: beforeBeginLines,
      narrationText: buildNarration(
        'Before We Begin. There Are No Wrong Answers',
        beforeBeginLines
      ),
    },
  },
  // Chapter 1
  {
    id: 'spread-ch1-story',
    label: '1 · The Wrong-Way Drawing',
    chapterNumber: 1,
    left: {
      id: 'page-ch1-story',
      pageNumber: 9,
      kind: 'story',
      chapterNumber: 1,
      kicker: 'Adventure I',
      title: 'The Wrong-Way Drawing',
      lines: ch1Lines,
      narrationText: buildNarration('The Wrong-Way Drawing', ch1Lines),
    },
    right: {
      id: 'page-ch1-art',
      pageNumber: 10,
      kind: 'illustration',
      chapterNumber: 1,
      title: 'The Wrong-Way Drawing',
      image: `${import.meta.env.BASE_URL}assets/book/page_10.jpg`,
      sceneTheme: 'wrong-way',
    },
  },
  {
    id: 'spread-ch1-activity',
    label: '1 · Activity & Sketch',
    chapterNumber: 1,
    left: {
      id: 'page-ch1-activity',
      pageNumber: 11,
      kind: 'activity',
      chapterNumber: 1,
      kicker: 'Adventure I · Activity',
      title: 'Activity',
      lines: ch1ActivityLines,
      narrationText: buildNarration('Activity', ch1ActivityLines),
    },
    right: {
      id: 'page-ch1-sketch',
      pageNumber: 12,
      kind: 'sketch-canvas',
      chapterNumber: 1,
      title: 'Your Wrong-Way Drawing',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
    },
  },
  // Chapter 2
  {
    id: 'spread-ch2-story',
    label: '2 · The Leaf Nobody Noticed',
    chapterNumber: 2,
    left: {
      id: 'page-ch2-story',
      pageNumber: 13,
      kind: 'story',
      chapterNumber: 2,
      kicker: 'Adventure II',
      title: 'The Leaf Nobody Noticed',
      lines: ch2Lines,
      narrationText: buildNarration('The Leaf Nobody Noticed', ch2Lines),
    },
    right: {
      id: 'page-ch2-art',
      pageNumber: 14,
      kind: 'illustration',
      chapterNumber: 2,
      title: 'The Leaf Nobody Noticed',
      image: `${import.meta.env.BASE_URL}assets/book/page_14.jpg`,
      sceneTheme: 'leaf-noticed',
    },
  },
  {
    id: 'spread-ch2-activity',
    label: '2 · Activity & Sketch',
    chapterNumber: 2,
    left: {
      id: 'page-ch2-activity',
      pageNumber: 15,
      kind: 'activity',
      chapterNumber: 2,
      kicker: 'Adventure II · Activity',
      title: 'Activity',
      lines: ch2ActivityLines,
      narrationText: buildNarration('Activity', ch2ActivityLines),
    },
    right: {
      id: 'page-ch2-sketch',
      pageNumber: 16,
      kind: 'sketch-canvas',
      chapterNumber: 2,
      title: 'What You Actually See',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
    },
  },
  // Chapter 3
  {
    id: 'spread-ch3-story',
    label: '3 · Cloud Civilization',
    chapterNumber: 3,
    left: {
      id: 'page-ch3-story',
      pageNumber: 17,
      kind: 'story',
      chapterNumber: 3,
      kicker: 'Adventure III',
      title: 'Cloud Civilization',
      lines: ch3Lines,
      narrationText: buildNarration('Cloud Civilization', ch3Lines),
    },
    right: {
      id: 'page-ch3-art',
      pageNumber: 18,
      kind: 'illustration',
      chapterNumber: 3,
      title: 'Cloud Civilization',
      image: `${import.meta.env.BASE_URL}assets/book/page_18.jpg`,
      sceneTheme: 'cloud-city',
    },
  },
  {
    id: 'spread-ch3-activity',
    label: '3 · Activity & Sketch',
    chapterNumber: 3,
    left: {
      id: 'page-ch3-activity',
      pageNumber: 19,
      kind: 'activity',
      chapterNumber: 3,
      kicker: 'Adventure III · Activity',
      title: 'Activity',
      lines: ch3ActivityLines,
      activityBullets: [
        'Who lives there?',
        'What do their houses look like?',
        'How do they travel?',
        'What do they eat?',
        'What happens when it rains?',
      ],
      narrationText:
        buildNarration('Activity', ch3ActivityLines) +
        '\n\nWho lives there? What do their houses look like? How do they travel? What do they eat? What happens when it rains?',
    },
    right: {
      id: 'page-ch3-sketch',
      pageNumber: 20,
      kind: 'sketch-canvas',
      chapterNumber: 3,
      title: 'Your Cloud World',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
    },
  },
  // Chapter 4
  {
    id: 'spread-ch4-story',
    label: '4 · The Impossible Machine',
    chapterNumber: 4,
    left: {
      id: 'page-ch4-story',
      pageNumber: 21,
      kind: 'story',
      chapterNumber: 4,
      kicker: 'Adventure IV',
      title: 'The Impossible Machine',
      lines: ch4Lines,
      narrationText: buildNarration('The Impossible Machine', ch4Lines),
    },
    right: {
      id: 'page-ch4-art',
      pageNumber: 22,
      kind: 'illustration',
      chapterNumber: 4,
      title: 'The Impossible Machine',
      image: `${import.meta.env.BASE_URL}assets/book/page_22.jpg`,
      sceneTheme: 'impossible-machine',
    },
  },
  {
    id: 'spread-ch4-activity',
    label: '4 · Activity & Sketch',
    chapterNumber: 4,
    left: {
      id: 'page-ch4-activity',
      pageNumber: 23,
      kind: 'activity',
      chapterNumber: 4,
      kicker: 'Adventure IV · Activity',
      title: 'Activity',
      lines: ch4ActivityLines,
      activityBullets: [
        'What does it do?',
        'Who uses it?',
        'What problem does it solve?',
        'What ridiculous problem does it accidentally cause?',
      ],
      narrationText:
        buildNarration('Activity', ch4ActivityLines) +
        '\n\nWhat does it do? Who uses it? What problem does it solve? What ridiculous problem does it accidentally cause?',
    },
    right: {
      id: 'page-ch4-sketch',
      pageNumber: 24,
      kind: 'sketch-canvas',
      chapterNumber: 4,
      title: 'Your Impossible Machine',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
    },
  },
  // Chapter 5
  {
    id: 'spread-ch5-story',
    label: '5 · The Picture That Was Hiding',
    chapterNumber: 5,
    left: {
      id: 'page-ch5-story',
      pageNumber: 25,
      kind: 'story',
      chapterNumber: 5,
      kicker: 'Adventure V',
      title: 'The Picture That Was Hiding',
      lines: ch5Lines,
      narrationText: buildNarration('The Picture That Was Hiding', ch5Lines),
    },
    right: {
      id: 'page-ch5-art',
      pageNumber: 26,
      kind: 'illustration',
      chapterNumber: 5,
      title: 'The Picture That Was Hiding',
      image: `${import.meta.env.BASE_URL}assets/book/page_26.jpg`,
      sceneTheme: 'hiding-picture',
    },
  },
  {
    id: 'spread-ch5-activity',
    label: '5 · Activity & Sketch',
    chapterNumber: 5,
    left: {
      id: 'page-ch5-activity',
      pageNumber: 27,
      kind: 'activity',
      chapterNumber: 5,
      kicker: 'Adventure V · Activity',
      title: 'Activity',
      lines: ch5ActivityLines,
      activityBullets: ['A landscape?', 'A face?', 'A strange planet?'],
      narrationText:
        buildNarration('Activity', ch5ActivityLines) +
        '\n\nA landscape? A face? A strange planet?',
    },
    right: {
      id: 'page-ch5-sketch',
      pageNumber: 28,
      kind: 'sketch-canvas',
      chapterNumber: 5,
      title: 'Paint & Find What Is Hiding',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
    },
  },
  // Chapter 6
  {
    id: 'spread-ch6-story',
    label: '6 · The Upside-Down World',
    chapterNumber: 6,
    left: {
      id: 'page-ch6-story',
      pageNumber: 29,
      kind: 'story',
      chapterNumber: 6,
      kicker: 'Adventure VI',
      title: 'The Upside-Down World',
      lines: ch6Lines,
      narrationText: buildNarration('The Upside-Down World', ch6Lines),
    },
    right: {
      id: 'page-ch6-art',
      pageNumber: 30,
      kind: 'illustration',
      chapterNumber: 6,
      title: 'The Upside-Down World',
      image: `${import.meta.env.BASE_URL}assets/book/page_30.jpg`,
      sceneTheme: 'upside-down',
    },
  },
  {
    id: 'spread-ch6-activity',
    label: '6 · Activity & Sketch',
    chapterNumber: 6,
    left: {
      id: 'page-ch6-activity',
      pageNumber: 31,
      kind: 'activity',
      chapterNumber: 6,
      kicker: 'Adventure VI · Activity',
      title: 'Activity',
      lines: ch6ActivityLines,
      activityBullets: [
        'Gravity could pull sideways.',
        'Fish could walk.',
        'People could live underground.',
        'Night could happen during the day.',
        'If gravity pulled sideways, how would houses be built? How would people sleep? How would cars work?',
      ],
      narrationText:
        buildNarration('Activity', ch6ActivityLines) +
        '\n\nGravity could pull sideways. Fish could walk. People could live underground. Night could happen during the day. If gravity pulled sideways, how would houses be built? How would people sleep? How would cars work?',
    },
    right: {
      id: 'page-ch6-sketch',
      pageNumber: 32,
      kind: 'sketch-canvas',
      chapterNumber: 6,
      title: 'Your Upside-Down World',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
    },
  },
  // Chapter 7
  {
    id: 'spread-ch7-story',
    label: '7 · The Wobbly Drawing',
    chapterNumber: 7,
    left: {
      id: 'page-ch7-story',
      pageNumber: 33,
      kind: 'story',
      chapterNumber: 7,
      kicker: 'Adventure VII',
      title: 'The Wobbly Drawing',
      lines: ch7Lines,
      narrationText: buildNarration('The Wobbly Drawing', ch7Lines),
    },
    right: {
      id: 'page-ch7-art',
      pageNumber: 34,
      kind: 'illustration',
      chapterNumber: 7,
      title: 'The Wobbly Drawing',
      image: `${import.meta.env.BASE_URL}assets/book/page_34.jpg`,
      sceneTheme: 'wobbly-drawing',
    },
  },
  {
    id: 'spread-ch7-activity',
    label: '7 · Activity & Sketch',
    chapterNumber: 7,
    left: {
      id: 'page-ch7-activity',
      pageNumber: 35,
      kind: 'activity',
      chapterNumber: 7,
      kicker: 'Adventure VII · Activity',
      title: 'Activity',
      lines: ch7ActivityLines,
      narrationText: buildNarration('Activity', ch7ActivityLines),
    },
    right: {
      id: 'page-ch7-sketch',
      pageNumber: 36,
      kind: 'sketch-canvas',
      chapterNumber: 7,
      title: 'Draw With Your Other Hand',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
    },
  },
  // Chapter 8
  {
    id: 'spread-ch8-story',
    label: '8 · The Secret Garden',
    chapterNumber: 8,
    left: {
      id: 'page-ch8-story',
      pageNumber: 37,
      kind: 'story',
      chapterNumber: 8,
      kicker: 'Adventure VIII',
      title: 'The Secret Garden',
      lines: ch8Lines,
      narrationText: buildNarration('The Secret Garden', ch8Lines),
    },
    right: {
      id: 'page-ch8-art',
      pageNumber: 38,
      kind: 'illustration',
      chapterNumber: 8,
      title: 'The Secret Garden',
      image: `${import.meta.env.BASE_URL}assets/book/page_38.jpg`,
      sceneTheme: 'secret-garden',
    },
  },
  {
    id: 'spread-ch8-activity',
    label: '8 · Activity & Sketch',
    chapterNumber: 8,
    left: {
      id: 'page-ch8-activity',
      pageNumber: 39,
      kind: 'activity',
      chapterNumber: 8,
      kicker: 'Adventure VIII · Activity',
      title: 'Activity',
      lines: ch8ActivityLines,
      activityBullets: [
        '5 things you see.',
        '5 things you hear.',
        '5 things you feel.',
        '5 things you normally wouldn’t notice.',
      ],
      narrationText:
        buildNarration('Activity', ch8ActivityLines) +
        '\n\nNotice 5 things you see, 5 things you hear, 5 things you feel, and 5 things you normally wouldn’t notice.',
    },
    right: {
      id: 'page-ch8-sketch',
      pageNumber: 40,
      kind: 'sketch-canvas',
      chapterNumber: 8,
      title: 'Your Secret Discovery',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
    },
  },
  // Chapter 9
  {
    id: 'spread-ch9-story',
    label: '9 · The Spoon Kingdom',
    chapterNumber: 9,
    left: {
      id: 'page-ch9-story',
      pageNumber: 41,
      kind: 'story',
      chapterNumber: 9,
      kicker: 'Adventure IX',
      title: 'The Spoon Kingdom',
      lines: ch9Lines,
      narrationText: buildNarration('The Spoon Kingdom', ch9Lines),
    },
    right: {
      id: 'page-ch9-art',
      pageNumber: 42,
      kind: 'illustration',
      chapterNumber: 9,
      title: 'The Spoon Kingdom',
      image: `${import.meta.env.BASE_URL}assets/book/page_42.jpg`,
      sceneTheme: 'spoon-kingdom',
    },
  },
  {
    id: 'spread-ch9-activity',
    label: '9 · Activity & Sketch',
    chapterNumber: 9,
    left: {
      id: 'page-ch9-activity',
      pageNumber: 43,
      kind: 'activity',
      chapterNumber: 9,
      kicker: 'Adventure IX · Activity',
      title: 'Activity',
      lines: ch9ActivityLines,
      activityBullets: [
        'What if the spoon could talk?',
        'What if all spoons were alive?',
        'What if spoons had their own country?',
        'What if humans were actually the pets of spoons?',
      ],
      narrationText:
        buildNarration('Activity', ch9ActivityLines) +
        '\n\nWhat if the spoon could talk? What if all spoons were alive? What if spoons had their own country? What if humans were actually the pets of spoons?',
    },
    right: {
      id: 'page-ch9-sketch',
      pageNumber: 44,
      kind: 'sketch-canvas',
      chapterNumber: 9,
      title: 'The Secret Kingdom',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
    },
  },
  // Chapter 10
  {
    id: 'spread-ch10-story',
    label: '10 · The Empty Page',
    chapterNumber: 10,
    left: {
      id: 'page-ch10-story',
      pageNumber: 45,
      kind: 'story',
      chapterNumber: 10,
      kicker: 'Adventure X',
      title: 'The Empty Page',
      lines: ch10Lines,
      narrationText: buildNarration('The Empty Page', ch10Lines),
    },
    right: {
      id: 'page-ch10-art',
      pageNumber: 46,
      kind: 'illustration',
      chapterNumber: 10,
      title: 'The Empty Page',
      image: `${import.meta.env.BASE_URL}assets/book/page_46.jpg`,
      sceneTheme: 'empty-page',
    },
  },
  {
    id: 'spread-ch10-activity',
    label: '10 · Activity & Sketch',
    chapterNumber: 10,
    left: {
      id: 'page-ch10-activity',
      pageNumber: 47,
      kind: 'activity',
      chapterNumber: 10,
      kicker: 'Adventure X · Activity',
      title: 'Activity',
      lines: ch10ActivityLines,
      narrationText: buildNarration('Activity', ch10ActivityLines),
    },
    right: {
      id: 'page-ch10-sketch',
      pageNumber: 48,
      kind: 'sketch-canvas',
      chapterNumber: 10,
      title: 'Sit With the Empty Space',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
    },
  },
  // Chapter 11
  {
    id: 'spread-ch11-story',
    label: '11 · The First Night',
    chapterNumber: 11,
    left: {
      id: 'page-ch11-story',
      pageNumber: 49,
      kind: 'story',
      chapterNumber: 11,
      kicker: 'Adventure XI',
      title: 'The First Night',
      lines: ch11Lines,
      narrationText: buildNarration('The First Night', ch11Lines),
    },
    right: {
      id: 'page-ch11-art',
      pageNumber: 50,
      kind: 'illustration',
      chapterNumber: 11,
      title: 'The First Night',
      image: `${import.meta.env.BASE_URL}assets/book/page_50.jpg`,
      sceneTheme: 'first-night',
    },
  },
  {
    id: 'spread-ch11-activity',
    label: '11 · Activity & Sketch',
    chapterNumber: 11,
    left: {
      id: 'page-ch11-activity',
      pageNumber: 51,
      kind: 'activity',
      chapterNumber: 11,
      kicker: 'Adventure XI · Activity',
      title: 'Activity',
      lines: ch11ActivityLines,
      narrationText: buildNarration('Activity', ch11ActivityLines),
    },
    right: {
      id: 'page-ch11-sketch',
      pageNumber: 52,
      kind: 'sketch-canvas',
      chapterNumber: 11,
      title: 'Your Night Sky',
      image: `${import.meta.env.BASE_URL}assets/book/page_12.jpg`,
    },
  },
  // Back Cover
  {
    id: 'spread-back-cover',
    label: 'Back Cover',
    left: {
      id: 'page-back-cover',
      pageNumber: 53,
      kind: 'back-cover',
      title: 'Keep Wondering',
      image: `${import.meta.env.BASE_URL}assets/book/page_53.jpg`,
      sceneTheme: 'back-cover',
      narrationText:
        'And remember, whenever you look at the world, there are always more possibilities waiting to be noticed.',
    },
    right: null,
  },
];

export const CHAPTER_INDEX = [
  {spreadIndex: 0, title: 'Cover', sub: 'A World Without Rules'},
  {spreadIndex: 1, title: 'Dedication', sub: 'For Imogene'},
  {spreadIndex: 2, title: 'Before We Begin', sub: 'Note & Introduction'},
  {spreadIndex: 3, title: '1. The Wrong-Way Drawing', sub: 'Mia & the sideways tree'},
  {spreadIndex: 5, title: '2. The Leaf Nobody Noticed', sub: 'Lenny looks closer'},
  {spreadIndex: 7, title: '3. Cloud Civilization', sub: 'Emily’s sky city'},
  {spreadIndex: 9, title: '4. The Impossible Machine', sub: 'Sarah’s bubble button'},
  {spreadIndex: 11, title: '5. The Picture That Was Hiding', sub: 'David’s creature'},
  {spreadIndex: 13, title: '6. The Upside-Down World', sub: 'Thabo’s sideways gravity'},
  {spreadIndex: 15, title: '7. The Wobbly Drawing', sub: 'Sam’s other hand'},
  {spreadIndex: 17, title: '8. The Secret Garden', sub: 'Nora pays attention'},
  {spreadIndex: 19, title: '9. The Spoon Kingdom', sub: 'Oliver’s kitchen secret'},
  {spreadIndex: 21, title: '10. The Empty Page', sub: 'Lily waits and draws'},
  {spreadIndex: 23, title: '11. The First Night', sub: 'Wondering at the stars'},
  {spreadIndex: 25, title: 'Back Cover', sub: 'End of the book'},
];

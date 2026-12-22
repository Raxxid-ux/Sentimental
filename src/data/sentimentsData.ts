export type NoteType = 'image' | 'text';

export type GiftThemeId =
  | 'eve_midnight'
  | 'meadow_sage'
  | 'aurora_velvet'
  | 'cosmic_starlight';

export interface GiftThemeConfig {
  id: GiftThemeId;
  name: string;
  tagline: string;
  stageBg: string;
  stageGradient: string;
  cardBg: string;
  cardText: string;
  headingColor: string;
  accentGold: string;
  accentSoft: string;
  snowColor: string;
}

export interface MusicTrackOption {
  id: string;
  youtubeId: string;
  title: string;
  artist: string;
  description: string;
}

export const MUSIC_TRACK_OPTIONS: MusicTrackOption[] = [
  {
    id: 'last_of_her_kind',
    youtubeId: 'jdqcB_lKS1A',
    title: 'The Last of Her Kind',
    artist: 'Peter Gundry',
    description: 'Soft solo violin and romantic strings',
  },
  {
    id: 'last_of_her_kind_topic',
    youtubeId: 'h7-A-EBcdKU',
    title: 'The Last of Her Kind Studio Recording',
    artist: 'Peter Gundry',
    description: 'Album master recording',
  },
  {
    id: 'goetia_gundry',
    youtubeId: '4n7H7A3eK7c',
    title: 'The Vampire Masquerade',
    artist: 'Peter Gundry',
    description: 'Evening waltz with warm strings',
  },
  {
    id: 'experience_violin',
    youtubeId: 'hNapt772c2k',
    title: 'Experience Violin and Piano',
    artist: 'Ludovico Einaudi',
    description: 'Gentle chamber strings',
  },
  {
    id: 'clair_de_lune_strings',
    youtubeId: 'CvFH_6DNRCY',
    title: 'Clair de Lune Strings',
    artist: 'Claude Debussy',
    description: 'Quiet evening melody',
  },
];

export const GIFT_THEMES: Record<GiftThemeId, GiftThemeConfig> = {
  eve_midnight: {
    id: 'eve_midnight',
    name: 'Midnight Rose',
    tagline: 'Warm ivory paper on deep burgundy evening light',
    stageBg: '#28141D',
    stageGradient:
      'radial-gradient(circle at 50% 18%, rgba(74, 23, 40, 0.78) 0%, rgba(40, 20, 29, 0.95) 58%, #16080E 100%)',
    cardBg: '#F6F0E8',
    cardText: '#2B2022',
    headingColor: '#4A1728',
    accentGold: '#C49A59',
    accentSoft: '#DDA6AE',
    snowColor: '246, 240, 232',
  },
  meadow_sage: {
    id: 'meadow_sage',
    name: 'Meadow Sage',
    tagline: 'Soft linen paper with calm forest green',
    stageBg: '#16231E',
    stageGradient:
      'radial-gradient(circle at 50% 18%, rgba(42, 74, 60, 0.75) 0%, rgba(22, 35, 30, 0.95) 60%, #0D1612 100%)',
    cardBg: '#F7F5EE',
    cardText: '#1F2924',
    headingColor: '#234233',
    accentGold: '#B89B5E',
    accentSoft: '#A3C1AD',
    snowColor: '240, 247, 242',
  },
  aurora_velvet: {
    id: 'aurora_velvet',
    name: 'Aurora Velvet',
    tagline: 'Candlelit plum with warm cream paper',
    stageBg: '#23162B',
    stageGradient:
      'radial-gradient(circle at 50% 18%, rgba(88, 44, 94, 0.72) 0%, rgba(35, 22, 43, 0.95) 60%, #120B18 100%)',
    cardBg: '#F8F2EA',
    cardText: '#281F2B',
    headingColor: '#482352',
    accentGold: '#CFA361',
    accentSoft: '#D8B4E2',
    snowColor: '248, 242, 234',
  },
  cosmic_starlight: {
    id: 'cosmic_starlight',
    name: 'Cosmic Starlight',
    tagline: 'Deep night sky with soft gold details',
    stageBg: '#111827',
    stageGradient:
      'radial-gradient(circle at 50% 18%, rgba(30, 58, 95, 0.72) 0%, rgba(17, 24, 39, 0.96) 60%, #090D16 100%)',
    cardBg: '#F5F3EF',
    cardText: '#1E2430',
    headingColor: '#1E3A5F',
    accentGold: '#C9A66B',
    accentSoft: '#93C5FD',
    snowColor: '241, 245, 249',
  },
};

export type ArtPlateId =
  | 'perspective_window'
  | 'autumn_bookshop'
  | 'midnight_rain_lamp'
  | 'botanical_shadow'
  | 'ceramic_tea_steam'
  | 'coastal_twilight'
  | 'vinyl_warmth';

export interface SentimentNote {
  id: string;
  index: number;
  type: NoteType;
  heading: string;
  message: string;
  artPlate?: ArtPlateId;
  customImageUrl?: string;
  imageCaption?: string;
  memoryDate?: string;
  echoQuote: string;
}

export interface FinalLetter {
  salutation: string;
  subtitle: string;
  paragraphs: string[];
  signOff: string;
  senderName: string;
  postscript?: string;
  writtenDate: string;
}

export interface GiftPackage {
  id: string;
  pageName: string;
  recipientName: string;
  greetingTitle: string;
  introText: string;
  sealInitial: string;
  passcode: string; // User password for access and admin management
  passcodeHash: string; // Encrypted password hash
  themeId: GiftThemeId;
  preferredYoutubeId?: string;
  preferredMusicTitle?: string;
  showBackgroundQuotes: boolean;
  receiverQuotes: string[];
  notes: SentimentNote[];
  letter: FinalLetter;
  createdAt: string;
}

export const INITIAL_LIN_GIFT: GiftPackage = {
  id: 'gift_lin_2026',
  pageName: 'lin',
  recipientName: 'Lin',
  greetingTitle: 'For Lin',
  introText:
    'Thirteen quiet notes and a personal letter, gathered to remind you of the warmth, perspective, and grace you bring into the world.',
  sealInitial: 'L',
  passcode: '1225',
  passcodeHash: 'enc_v1_492a7b0f',
  themeId: 'eve_midnight',
  preferredYoutubeId: 'jdqcB_lKS1A',
  preferredMusicTitle: 'The Last of Her Kind by Peter Gundry',
  showBackgroundQuotes: true,
  receiverQuotes: [
    '“Even the smallest afternoon light feels different when we slow down to notice it.”',
    '“People do not always need solutions, sometimes they just need someone to sit with them in the rain.”',
    '“I always keep old train tickets and pressed leaves between the pages of my favorite books.”',
    '“Kindness is quietest when it expects nothing in return.”',
    '“Every city feels a little less lonely once you find its quietest coffee corner.”',
    '“We grow the most in the seasons we thought we would not survive.”',
  ],
  createdAt: '2026-01-01T00:00:00.000Z',
  notes: [
    {
      id: 'note-1',
      index: 1,
      type: 'image',
      heading: 'Your Perspective',
      message:
        'I love how you see things differently. The way you find depth in small moments always amazes me.',
      artPlate: 'perspective_window',
      imageCaption: 'Late afternoon light across quiet architecture',
      memoryDate: 'Autumn',
      echoQuote: 'The way you find depth in small moments',
    },
    {
      id: 'note-2',
      index: 2,
      type: 'text',
      heading: 'Your Unhurried Presence',
      message:
        'In a world that constantly demands urgency, being around you feels like stepping into a quiet room where time softens.\n\nYou never rush someone through what they are feeling, and that rarity never goes unnoticed.',
      echoQuote: 'Stepping into a quiet room where time softens',
    },
    {
      id: 'note-3',
      index: 3,
      type: 'image',
      heading: 'Your Curiosity',
      message:
        'Whether it is a forgotten bookshop corner, a gentle melody, or a question nobody else thought to ask, your curiosity turns ordinary afternoons into discoveries.',
      artPlate: 'autumn_bookshop',
      imageCaption: 'Old pages and warm lamplight',
      memoryDate: 'November',
      echoQuote: 'Turning ordinary afternoons into discoveries',
    },
    {
      id: 'note-4',
      index: 4,
      type: 'text',
      heading: 'Your Quiet Resilience',
      message:
        'You carry heavy seasons with a grace that rarely asks for applause.\n\nEven on the days when you feel uncertain of your own footing, you still choose honesty, patience, and care over easy shortcuts.',
      echoQuote: 'Carrying heavy seasons with quiet grace',
    },
    {
      id: 'note-5',
      index: 5,
      type: 'image',
      heading: 'Your Sense of Wonder',
      message:
        'You notice the silver edge of rain under streetlamps and the warmth of a shared cup of tea. You remind everyone around you how to pay attention to beauty.',
      artPlate: 'midnight_rain_lamp',
      imageCaption: 'Rain reflections on evening stones',
      memoryDate: 'Winter',
      echoQuote: 'Reminding everyone how to pay attention to beauty',
    },
    {
      id: 'note-6',
      index: 6,
      type: 'text',
      heading: 'Your Kindness',
      message:
        "You have this quiet kindness that makes people feel safe.\n\nIt's in the way you listen, the way you care, and how you always try to understand, even when it's not easy.",
      echoQuote: 'Quiet kindness that makes people feel safe',
    },
    {
      id: 'note-7',
      index: 7,
      type: 'image',
      heading: 'Your Thoughtfulness',
      message:
        'You remember the small details people mention in passing, like a favorite flower, a song from childhood, or an upcoming day they are nervous about.',
      artPlate: 'botanical_shadow',
      imageCaption: 'Pressed stems on warm cotton paper',
      memoryDate: 'Spring',
      echoQuote: 'Remembering the small details mentioned in passing',
    },
    {
      id: 'note-8',
      index: 8,
      type: 'text',
      heading: 'Your Laughter',
      message:
        'When something genuinely catches you off guard and makes you laugh, the entire mood of the room shifts.\n\nIt is warm, genuine, and effortlessly comforting.',
      echoQuote: 'Warm, genuine, and effortlessly comforting',
    },
    {
      id: 'note-9',
      index: 9,
      type: 'image',
      heading: 'Your Comforting Rituals',
      message:
        'From pouring warm tea to creating spaces that feel gentle and welcoming, you have an instinct for turning simple routines into peace.',
      artPlate: 'ceramic_tea_steam',
      imageCaption: 'Warm cup in morning light',
      memoryDate: 'Sunday',
      echoQuote: 'Turning simple routines into peace',
    },
    {
      id: 'note-10',
      index: 10,
      type: 'text',
      heading: 'Your Honesty',
      message:
        'You never offer empty words when someone is hurting.\n\nWhen you speak, your words matter because they come from real care rather than performance.',
      echoQuote: 'Words that come from real care',
    },
    {
      id: 'note-11',
      index: 11,
      type: 'image',
      heading: 'Your Courage to Grow',
      message:
        'Starting over in unfamiliar places takes more bravery than you give yourself credit for. Look at how far you have traveled while keeping your heart soft.',
      artPlate: 'coastal_twilight',
      imageCaption: 'Evening horizon over calm water',
      memoryDate: 'Dusk',
      echoQuote: 'Keeping your heart soft across unfamiliar miles',
    },
    {
      id: 'note-12',
      index: 12,
      type: 'image',
      heading: 'Your Taste in Quiet Things',
      message:
        'Late night songs, handwritten notes, and conversations that stretch past midnight show how deeply you care about the people around you.',
      artPlate: 'vinyl_warmth',
      imageCaption: 'Warm evening music and quiet notes',
      memoryDate: 'Midnight',
      echoQuote: 'Caring deeply about the people around you',
    },
    {
      id: 'note-13',
      index: 13,
      type: 'text',
      heading: 'Simply Who You Are',
      message:
        'Before we reach the final letter, pause here for a breath.\n\nYou do not have to earn your worth by being tireless or flawless. You are deeply appreciated simply for who you already are.',
      echoQuote: 'Deeply appreciated simply for who you already are',
    },
  ],
  letter: {
    salutation: 'Dearest Lin,',
    subtitle: 'A Personal Letter for You',
    writtenDate: 'Winter 2026',
    paragraphs: [
      'When messages arrive as quick notifications between a hundred daily tasks, it is easy for the most important truths to go unspoken. I wanted to build a quiet place for you to see the person you are to the people who know you.',
      'Over the past months, I know there have been evenings when distance felt heavy, and moments when your own inner voice was harder on you than it needed to be. We are often the last to see our own light because we are busy carrying it through the dark.',
      'Every note you just read is a small reminder of something real: the way you notice beauty in overlooked corners, the patience with which you listen, and the quiet steadiness that makes others feel safe in your company.',
      'Whenever a day feels overwhelming, I hope you return to these pages and remember that you are seen, remembered, and deeply valued for your heart.',
    ],
    signOff: 'With warmth and gratitude,',
    senderName: 'Rashid',
    postscript:
      'P.S. Take all the time you need today. Knowing this brought a small moment of warmth is enough.',
  },
};

export const DESIGN_TOKENS_LIST = [
  {
    name: 'Deep Burgundy',
    variable: 'burgundy',
    hex: '#4A1728',
    role: 'Display headings and evening stage depth',
    contrastOnIvory: '10.4 : 1',
  },
  {
    name: 'Dark Wine',
    variable: 'dark wine',
    hex: '#28141D',
    role: 'Outer stage background',
    contrastOnIvory: '14.2 : 1',
  },
  {
    name: 'Warm Ivory',
    variable: 'warm ivory',
    hex: '#F6F0E8',
    role: 'Cotton paper card surface',
    contrastOnIvory: '1.0 : 1',
  },
  {
    name: 'Soft Rose',
    variable: 'soft rose',
    hex: '#DDA6AE',
    role: 'Soft rose accents and progress bar',
    contrastOnIvory: '7.1 : 1',
  },
  {
    name: 'Dusty Blush',
    variable: 'dusty blush',
    hex: '#EBCBC7',
    role: 'Photo mat framing and inner envelope lining',
    contrastOnIvory: 'Surface',
  },
  {
    name: 'Muted Gold',
    variable: 'muted gold',
    hex: '#C49A59',
    role: 'Wax seal, golden ring, and subtle borders',
    contrastOnIvory: '5.2 : 1',
  },
  {
    name: 'Text Primary',
    variable: 'text primary',
    hex: '#2B2022',
    role: 'Main body text on paper cards',
    contrastOnIvory: '13.1 : 1',
  },
  {
    name: 'Text Secondary',
    variable: 'text secondary',
    hex: '#65565A',
    role: 'Captions and card numbers',
    contrastOnIvory: '5.3 : 1',
  },
];

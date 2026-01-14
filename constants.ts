import { Difficulty, LevelConfig } from './types';

export const COLORS = {
  AKIJ_BLUE: '#203DA5', // Logo Blue
  AKIJ_RED: '#E31E24',  // Logo Red
  AKIJ_YELLOW: '#FFD700', // Gold for awards
  CEMENT_LIGHT: '#e5e7eb', // Fair face light
  CEMENT_DARK: '#374151', // Text color
};

/**
 * Using the provided Google Drive link.
 * ID: 1Pcb-4vOBZHBkdJkJXujqJTOcMqN4g_eh
 * We use images.weserv.nl as a reliable CDN/Proxy that handles CORS and resizing.
 * This fixes the issue where the image fails to load or shows as blank.
 */
const GOOGLE_DRIVE_ID = '1Pcb-4vOBZHBkdJkJXujqJTOcMqN4g_eh';
// Using weserv with the direct Google Drive ID. 
// REMOVED &h=675&fit=cover to allow natural aspect ratio (e.g. 16:8) without cropping the sides.
export const PUZZLE_IMAGE_URL = `https://images.weserv.nl/?url=https://drive.google.com/uc?id=${GOOGLE_DRIVE_ID}&output=jpg&w=1200`; 

export const LEVEL_CONFIGS: Record<Difficulty, LevelConfig> = {
  [Difficulty.LEVEL_1]: { gridSize: 3, showOutline: true, timeLimit: 60 }, // 3x3, 60s
  [Difficulty.LEVEL_2]: { gridSize: 4, showOutline: true, timeLimit: 120 }, // 4x4, 120s
  [Difficulty.LEVEL_3]: { gridSize: 5, showOutline: false, timeLimit: 300 }, // 5x5, 300s
};

export const TEXT = {
  bn: {
    title: 'লোহার শক্তি',
    subtitle: 'আকিজ সিমেন্ট',
    startBtn: 'খেলা শুরু করুন',
    instruction: 'টুকরোগুলি সঠিক জায়গায় বসিয়ে শক্তিময় ছবিটি পূর্ণ করুন',
    strengthPoints: 'স্ট্রেন্থ পয়েন্ট',
    moves: 'মুভ',
    time: 'সময়',
    level: 'লেভেল',
    successTitle: 'অভিনন্দন! আপনি সফল।',
    successMsg: 'আপনি প্রমান করেছেন আপনার ইস্পাত কঠিন মনোবল।',
    nextLevel: 'পরবর্তী লেভেল',
    share: 'শেয়ার করুন',
    rewards: 'আপনার অর্জন',
    locked: 'লক করা',
    badge1: 'কনক্রিট স্টার্টার',
    badge2: 'স্টিল গ্রিপ',
    badge3: 'মাস্টার বিল্ডার',
    // Leaderboard & Reg
    leaderboard: 'লিডারবোর্ড',
    rank: 'র‍্যাঙ্ক',
    score: 'স্কোর',
    name: 'নাম',
    mobile: 'মোবাইল',
    role: 'আপনার পরিচয়',
    submit: 'জমা দিন',
    registerTitle: 'প্রোফাইল তৈরি করুন',
    registerSub: 'পুরস্কার জিততে আপনার তথ্য দিন',
    dealer: 'ডিলার',
    retailer: 'রিটেইলার',
    engineer: 'ইঞ্জিনিয়ার',
    other: 'অন্যান্য',
    export: 'এক্সপোর্ট',
    scoreBreakdown: 'স্কোর ব্রেকডাউন',
    baseScore: 'লেভেল বোনাস',
    timeBonus: 'সময় বোনাস',
    moveBonus: 'মুভ বোনাস',
    totalScore: 'সর্বমোট স্কোর',
    topPerformers: 'সেরা পারফর্মাররা আকিজ সিমেন্টের পক্ষ থেকে বিশেষ পুরস্কার পাবেন।',
    // Modes
    modeClassic: 'ক্লাসিক মোড',
    modeJigsaw: 'জিগস মোড',
    modeSelect: 'মোড নির্বাচন করুন',
    // Game Over
    gameOverTitle: 'সময় শেষ!',
    gameOverMsg: 'দুঃখিত, নির্ধারিত সময় শেষ হয়ে গেছে। আবার চেষ্টা করুন।',
    tryAgain: 'আবার চেষ্টা করুন',
  },
  en: {
    title: 'Iron Strength',
    subtitle: 'AKIJ Cement',
    startBtn: 'Start Challenge',
    instruction: 'Arrange the pieces to reveal the Strength of Iron.',
    strengthPoints: 'Strength Points',
    moves: 'Moves',
    time: 'Time',
    level: 'Level',
    successTitle: 'Congratulations!',
    successMsg: 'You have proven your iron-strong will.',
    nextLevel: 'Next Level',
    share: 'Share',
    rewards: 'Your Rewards',
    locked: 'Locked',
    badge1: 'Concrete Starter',
    badge2: 'Steel Grip',
    badge3: 'Master Builder',
    // Leaderboard & Reg
    leaderboard: 'Leaderboard',
    rank: 'Rank',
    score: 'Score',
    name: 'Name',
    mobile: 'Mobile',
    role: 'Your Role',
    submit: 'Submit',
    registerTitle: 'Create Profile',
    registerSub: 'Enter details to win rewards',
    dealer: 'Dealer',
    retailer: 'Retailer',
    engineer: 'Engineer',
    other: 'Other',
    export: 'Export Data',
    scoreBreakdown: 'Score Breakdown',
    baseScore: 'Level Bonus',
    timeBonus: 'Time Bonus',
    moveBonus: 'Move Efficiency',
    totalScore: 'Total Score',
    topPerformers: 'Top performers will receive exclusive rewards from AKIJ Cement.',
    // Modes
    modeClassic: 'Classic Mode',
    modeJigsaw: 'Jigsaw Mode',
    modeSelect: 'Select Mode',
    // Game Over
    gameOverTitle: 'Time Up!',
    gameOverMsg: 'Sorry, you ran out of time. Prove your strength by trying again.',
    tryAgain: 'Try Again',
  }
};
export enum GameState {
  INTRO = 'INTRO',
  PLAYING = 'PLAYING',
  SUCCESS = 'SUCCESS',
  GAME_OVER = 'GAME_OVER',
  REWARDS = 'REWARDS',
  LEADERBOARD = 'LEADERBOARD',
  PROFILE = 'PROFILE',
}

export enum Difficulty {
  LEVEL_1 = 1, // 3x3
  LEVEL_2 = 2, // 4x4
  LEVEL_3 = 3, // 5x5
}

export enum GameMode {
  CLASSIC = 'CLASSIC', // Swap
  JIGSAW = 'JIGSAW',   // Drag & Drop
}

export interface PuzzlePiece {
  id: number; // The correct index (0 to N-1)
  currentPos: number; // The current grid index it occupies (Classic) or -1 (Tray in Jigsaw)
  isLocked: boolean; // True if in correct position
  rotation: number; // 0, 90, 180, 270 (For future ticket)
}

export interface UserProgress {
  totalSolves: number;
  highestLevel: number;
  points: number;
  badges: string[];
}

export interface LevelConfig {
  gridSize: number; // e.g., 4 for 4x4
  showOutline: boolean;
  timeLimit?: number; // seconds
}

// --- LEADERBOARD TYPES ---

export type PlayerRole = 'DEALER' | 'RETAILER' | 'ENGINEER' | 'OTHER';

export interface PlayerProfile {
  id: string;
  name: string;
  mobile: string; 
  role: PlayerRole;
  area?: string; // Dealer Code or Region
  avatar?: string; // Base64 encoded thumbnail
  createdAt: number;
}

export interface ScoreEntry {
  id: string;
  playerId: string;
  playerName: string;
  role: PlayerRole;
  score: number;
  level: Difficulty;
  timeTaken: number;
  moves: number;
  timestamp: number;
}

export interface LeaderboardEntry {
  playerId: string;
  name: string;
  role: PlayerRole;
  totalScore: number;
  rank: number;
  isCurrentUser: boolean;
  avatar?: string;
}
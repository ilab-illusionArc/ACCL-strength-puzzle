import { PlayerProfile, ScoreEntry, LeaderboardEntry, Difficulty, PlayerRole } from '../types';

// --- MOCK DATABASE KEY ---
const STORAGE_KEYS = {
  PROFILE: 'akij_user_profile',
  SCORES: 'akij_all_scores', // In a real app, this is on the server
};

// --- SCORING FORMULA ---
export const calculateScore = (
  level: Difficulty,
  timeTakenSeconds: number,
  moves: number,
  gridSize: number
): { total: number; breakdown: { base: number; time: number; moves: number } } => {
  
  const base = level === 1 ? 1000 : level === 2 ? 2500 : 5000;
  const targetTime = level === 1 ? 60 : level === 2 ? 120 : 300;
  const timeBonus = Math.max(0, Math.floor((targetTime - timeTakenSeconds) * 10));
  const penaltyPerMove = 5;
  const moveBonus = Math.max(0, 500 - (moves * penaltyPerMove));

  const total = base + timeBonus + moveBonus;

  return {
    total,
    breakdown: {
      base,
      time: timeBonus,
      moves: moveBonus
    }
  };
};

// --- PROFILE MANAGEMENT ---

export const getPlayerProfile = (): PlayerProfile | null => {
  const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
  return data ? JSON.parse(data) : null;
};

export const createPlayerProfile = (name: string, mobile: string, role: PlayerRole, area: string, avatar?: string): PlayerProfile => {
  const profile: PlayerProfile = {
    id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    name,
    mobile,
    role,
    area,
    avatar,
    createdAt: Date.now(),
  };
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  return profile;
};

export const updatePlayerAvatar = (avatar: string) => {
  const profile = getPlayerProfile();
  if (profile) {
    profile.avatar = avatar;
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  }
};

// --- LEADERBOARD MANAGEMENT (MOCK SERVER) ---

const getLocalScores = (): ScoreEntry[] => {
  const data = localStorage.getItem(STORAGE_KEYS.SCORES);
  return data ? JSON.parse(data) : [];
};

const saveLocalScores = (scores: ScoreEntry[]) => {
  localStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify(scores));
};

export const submitScore = (
  level: Difficulty,
  timeTaken: number,
  moves: number,
  gridSize: number
) => {
  const profile = getPlayerProfile();
  if (!profile) return null;

  const scoreData = calculateScore(level, timeTaken, moves, gridSize);
  
  const entry: ScoreEntry = {
    id: `score_${Date.now()}`,
    playerId: profile.id,
    playerName: profile.name,
    role: profile.role,
    score: scoreData.total,
    level,
    timeTaken,
    moves,
    timestamp: Date.now(),
  };

  const scores = getLocalScores();
  scores.push(entry);
  saveLocalScores(scores);

  return scoreData;
};

export const getLeaderboard = (filter: 'ALL' | 'WEEKLY' = 'ALL', roleFilter?: PlayerRole): LeaderboardEntry[] => {
  let scores = getLocalScores();
  
  // 1. Generate Fake Competitors if empty (For Demo purposes)
  if (scores.length < 5) {
    const fakeNames = ['Rahim Store', 'Karim Traders', 'Build Tech', 'Jamuna Enterprise', 'Civil Sol', 'Hasan Bros', 'City Builders'];
    const fakeRoles: PlayerRole[] = ['DEALER', 'RETAILER', 'ENGINEER'];
    
    const fakeScores: ScoreEntry[] = fakeNames.map((name, i) => ({
      id: `fake_${i}`,
      playerId: `fake_p_${i}`,
      playerName: name,
      role: fakeRoles[Math.floor(Math.random() * fakeRoles.length)],
      score: Math.floor(Math.random() * 5000) + 1000,
      level: 1,
      timeTaken: 120,
      moves: 50,
      timestamp: Date.now() - Math.floor(Math.random() * 10000000),
    }));
    scores = [...scores, ...fakeScores];
    saveLocalScores(scores); 
  }

  const currentUser = getPlayerProfile();

  // 2. Aggregate Scores per Player (Sum of all games)
  const playerMap = new Map<string, LeaderboardEntry>();

  scores.forEach(s => {
    // Filter logic
    if (filter === 'WEEKLY') {
      const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
      if (s.timestamp < oneWeekAgo) return;
    }
    if (roleFilter && s.role !== roleFilter) return;

    if (!playerMap.has(s.playerId)) {
      const isMe = currentUser ? s.playerId === currentUser.id : false;
      playerMap.set(s.playerId, {
        playerId: s.playerId,
        name: s.playerName,
        role: s.role,
        totalScore: 0,
        rank: 0,
        isCurrentUser: isMe,
        avatar: isMe ? currentUser?.avatar : undefined // Inject current user avatar
      });
    }
    const p = playerMap.get(s.playerId)!;
    p.totalScore += s.score;
  });

  // 3. Convert to array and Sort
  let leaderboard = Array.from(playerMap.values()).sort((a, b) => b.totalScore - a.totalScore);

  // 4. Assign Rank
  leaderboard = leaderboard.map((entry, index) => ({
    ...entry,
    rank: index + 1
  }));

  return leaderboard;
};

// --- PROFILE STATS ---
export const getPlayerStats = () => {
  const profile = getPlayerProfile();
  if (!profile) return null;

  const scores = getLocalScores();
  const myScores = scores.filter(s => s.playerId === profile.id);
  
  const totalScore = myScores.reduce((acc, curr) => acc + curr.score, 0);
  const bestTime = myScores.length > 0 ? Math.min(...myScores.map(s => s.timeTaken)) : 0;
  const totalSolves = myScores.length;
  const highestLevel = myScores.length > 0 ? Math.max(...myScores.map(s => s.level)) : 0;

  // Get current rank
  const leaderboard = getLeaderboard('ALL');
  const myRankEntry = leaderboard.find(e => e.playerId === profile.id);
  const rank = myRankEntry ? myRankEntry.rank : '-';

  return {
    profile,
    totalScore,
    bestTime,
    totalSolves,
    highestLevel,
    rank
  };
};

// --- ADMIN EXPORT ---
export const exportLeaderboardCSV = () => {
  const scores = getLocalScores();
  if (scores.length === 0) {
    alert("No data to export");
    return;
  }

  const header = ["ScoreID", "PlayerID", "Name", "Role", "Level", "Score", "Time(s)", "Moves", "Date"];
  const rows = scores.map(s => [
    s.id, s.playerId, s.playerName, s.role, s.level, s.score, s.timeTaken, s.moves, new Date(s.timestamp).toISOString()
  ]);

  const csvContent = "data:text/csv;charset=utf-8," 
    + [header.join(","), ...rows.map(e => e.join(","))].join("\n");

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `akij_leaderboard_export_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
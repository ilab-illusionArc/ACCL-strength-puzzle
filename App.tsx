import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { GameState, Difficulty, PuzzlePiece, UserProgress, PlayerRole, GameMode } from './types';
import { LEVEL_CONFIGS, TEXT, PUZZLE_IMAGE_URL } from './constants';
import { generatePieces, shufflePieces, isSolved } from './utils/puzzleUtils';
import { playSnapSound, playWinSound, playSwapSound, playFailureSound, toggleMusic, setMusicVolume } from './utils/audioUtils';
import { shareScreenShot } from './utils/shareUtils';
import { getPlayerProfile, createPlayerProfile, submitScore } from './utils/leaderboardService';
import { IntroScreen } from './components/IntroScreen';
import { PuzzleBoard } from './components/PuzzleBoard';
import { RewardsScreen } from './components/RewardsScreen';
import { LeaderboardScreen } from './components/LeaderboardScreen';
import { RegistrationModal } from './components/RegistrationModal';
import { ScoreModal } from './components/ScoreModal';
import { ProfileScreen } from './components/ProfileScreen';
import { GameHUD } from './components/GameHUD';
import { Button } from './components/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, BarChart2, Clock, RotateCcw } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.INTRO);
  const [previousGameState, setPreviousGameState] = useState<GameState>(GameState.INTRO);
  
  // Game Configuration
  const [level, setLevel] = useState<Difficulty>(Difficulty.LEVEL_1);
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.CLASSIC);
  const [pieces, setPieces] = useState<PuzzlePiece[]>([]);
  const [moves, setMoves] = useState(0);
  const [lang, setLang] = useState<'bn' | 'en'>('bn');
  
  // Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Audio & Timer
  const [volume, setVolume] = useState(0.07); 
  const [isMusicStarted, setIsMusicStarted] = useState(false);
  const [startTime, setStartTime] = useState<number>(0);
  
  // Modals & User Data
  const [showRegistration, setShowRegistration] = useState(false);
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [lastScoreData, setLastScoreData] = useState<{ total: number; breakdown: { base: number; time: number; moves: number } } | null>(null);
  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem('akij_strength_puzzle_progress');
    return saved ? JSON.parse(saved) : { totalSolves: 0, highestLevel: 1, points: 0, badges: [] };
  });

  const successScreenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('akij_strength_puzzle_progress', JSON.stringify(progress));
  }, [progress]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const checkRegistration = (): boolean => {
    const profile = getPlayerProfile();
    if (!profile) {
      setShowRegistration(true);
      return false;
    }
    return true;
  };

  const handleRegister = (name: string, mobile: string, role: PlayerRole, area: string, avatar?: string) => {
    createPlayerProfile(name, mobile, role, area, avatar);
    setShowRegistration(false);
    startGame(Difficulty.LEVEL_1, gameMode);
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    setMusicVolume(newVol);
    if (!isMusicStarted && newVol > 0) {
       toggleMusic(true);
       setIsMusicStarted(true);
    }
  };

  const t = TEXT[lang];

  // Navigation Helper
  const goToLeaderboard = () => {
    setPreviousGameState(gameState);
    setGameState(GameState.LEADERBOARD);
  };

  const goToProfile = () => {
    if (!checkRegistration()) return;
    setPreviousGameState(gameState);
    setGameState(GameState.PROFILE);
  };

  const handleBack = () => {
    setGameState(previousGameState);
  };

  const handleStartRequest = (mode: GameMode) => {
    setGameMode(mode);
    if (checkRegistration()) {
      startGame(Difficulty.LEVEL_1, mode);
    }
  };

  const startGame = (lvl: Difficulty, mode: GameMode) => {
    const config = LEVEL_CONFIGS[lvl];
    let newPieces = generatePieces(config.gridSize);
    
    // For Jigsaw, we shuffle visually in the Tray (handled by rendering logic)
    // but initially, no piece is locked.
    // For Classic, we shuffle positions.
    if (mode === GameMode.CLASSIC) {
       setPieces(shufflePieces(newPieces));
    } else {
       // Just randomize the array order so they appear random in tray
       setPieces(newPieces.sort(() => Math.random() - 0.5));
    }
    
    setMoves(0);
    setGameState(GameState.PLAYING);
    setLevel(lvl);
    setStartTime(Date.now()); 
    
    if (!isMusicStarted) {
      setIsMusicStarted(true);
      toggleMusic(true);
    }
  };

  // --- LOGIC: CLASSIC SWAP ---
  const handleSwap = (id1: number, id2: number) => {
    const p1Index = pieces.findIndex(p => p.id === id1);
    const p2Index = pieces.findIndex(p => p.id === id2);
    if (p1Index === -1 || p2Index === -1) return;

    const p1 = pieces[p1Index];
    const p2 = pieces[p2Index];

    if (p1.isLocked || p2.isLocked) return;

    const newPieces = [...pieces];
    const tempPos = p1.currentPos;
    newPieces[p1Index] = { ...p1, currentPos: p2.currentPos };
    newPieces[p2Index] = { ...p2, currentPos: tempPos };

    let newlyLocked = false;
    const updatedPieces = newPieces.map(p => {
      const isNowLocked = p.id === p.currentPos;
      if (isNowLocked && !p.isLocked) newlyLocked = true;
      return { ...p, isLocked: isNowLocked };
    });

    setPieces(updatedPieces);
    setMoves(m => m + 1);

    if (newlyLocked) {
      playSnapSound();
      confetti({ particleCount: 20, spread: 40, origin: { y: 0.5 }, colors: ['#fff'] });
    } else {
      playSwapSound();
    }

    if (isSolved(updatedPieces)) {
      handleWin(updatedPieces.length);
    }
  };

  // --- LOGIC: JIGSAW SNAP ---
  const handlePieceSnap = (pieceId: number) => {
    const newPieces = pieces.map(p => {
      if (p.id === pieceId) {
        return { ...p, isLocked: true };
      }
      return p;
    });

    setPieces(newPieces);
    playSnapSound();
    confetti({ particleCount: 20, spread: 40, origin: { y: 0.5 }, colors: ['#fff'] });

    // Check if all locked
    if (newPieces.every(p => p.isLocked)) {
      handleWin(newPieces.length);
    }
  };

  const handleWin = (totalPieces: number) => {
    playWinSound();
    
    const timeTaken = (Date.now() - startTime) / 1000;
    const config = LEVEL_CONFIGS[level];
    
    const scoreData = submitScore(level, timeTaken, moves, config.gridSize);
    
    if (scoreData) {
      setLastScoreData(scoreData);
      setProgress(prev => ({
        ...prev,
        totalSolves: prev.totalSolves + 1,
        points: prev.points + scoreData.total,
        highestLevel: Math.max(prev.highestLevel, level < 3 ? level + 1 : 3)
      }));
    }

    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#203DA5', '#E31E24', '#FFD700']
    });

    setTimeout(() => {
      if (scoreData) setShowScoreModal(true);
      setGameState(GameState.SUCCESS);
    }, 1000);
  };

  const handleGameOver = () => {
    playFailureSound();
    setGameState(GameState.GAME_OVER);
  };

  const handleTimeUp = () => {
    handleGameOver();
  };

  const nextLevel = () => {
    const next = level < 3 ? level + 1 : 1;
    startGame(next, gameMode);
  };

  const handleShareSuccess = () => {
    const shareText = lang === 'bn' 
      ? `আমি আকিজ সিমেন্টের এই গেমে অংশ নিয়েছি এবং সফল হয়েছি! 💪 #AkijCement #StrengthPuzzle`
      : `I proved my strength in the AKIJ Cement Puzzle! 💪 #AkijCement #StrengthPuzzle`;
    shareScreenShot(successScreenRef.current, t.successTitle, shareText);
  };

  return (
    <div className={`relative min-h-screen flex flex-col items-center justify-center overflow-hidden font-sans transition-colors duration-500 ${theme === 'dark' ? 'dark bg-slate-900 text-gray-100' : 'bg-[#e5e5e5] text-gray-800'}`}>
       
       <div className="absolute inset-0 cement-texture pointer-events-none z-0" />
       
       {gameState !== GameState.PLAYING && (
         <div className="absolute top-4 right-4 z-50 flex gap-2">
           <button onClick={() => setLang('bn')} className={`px-2 py-1 text-sm rounded ${lang === 'bn' ? 'bg-[#203DA5] text-white' : 'text-gray-500 bg-white/50 dark:bg-slate-700 dark:text-gray-300'}`}>বাং</button>
           <button onClick={() => setLang('en')} className={`px-2 py-1 text-sm rounded ${lang === 'en' ? 'bg-[#203DA5] text-white' : 'text-gray-500 bg-white/50 dark:bg-slate-700 dark:text-gray-300'}`}>EN</button>
         </div>
       )}

       <AnimatePresence>
         {showRegistration && (
           <RegistrationModal onRegister={handleRegister} lang={lang} />
         )}
         {showScoreModal && lastScoreData && (
           <ScoreModal 
              scoreData={lastScoreData} 
              onClose={() => setShowScoreModal(false)} 
              lang={lang} 
           />
         )}
       </AnimatePresence>

       <div className="z-10 w-full max-w-lg h-full flex flex-col">
         <AnimatePresence mode="wait">
           {gameState === GameState.INTRO && (
             <motion.div key="intro" exit={{ opacity: 0 }} className="h-full">
               <IntroScreen 
                 onStart={handleStartRequest} 
                 onShowRewards={() => setGameState(GameState.REWARDS)}
                 onShowLeaderboard={goToLeaderboard}
                 onShowProfile={goToProfile}
                 onToggleTheme={toggleTheme}
                 theme={theme}
                 lang={lang}
               />
             </motion.div>
           )}

           {gameState === GameState.PLAYING && (
             <motion.div 
                key="game" 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="flex flex-col items-center p-4 h-full"
             >
               <GameHUD 
                 moves={moves} 
                 level={level}
                 timeLimit={LEVEL_CONFIGS[level].timeLimit}
                 onRestart={() => startGame(level, gameMode)} 
                 onHome={() => setGameState(GameState.INTRO)}
                 onVolumeChange={handleVolumeChange}
                 onShowLeaderboard={goToLeaderboard}
                 onTimeUp={handleTimeUp}
                 currentVolume={volume}
                 lang={lang}
               />
               
               <div className="flex-1 flex flex-col justify-center w-full min-h-0">
                 <PuzzleBoard 
                   pieces={pieces} 
                   config={LEVEL_CONFIGS[level]} 
                   gameMode={gameMode}
                   onSwap={handleSwap}
                   onPieceSnap={handlePieceSnap}
                   onComplete={() => {}} 
                   isGameActive={!showScoreModal} 
                 />
                 <p className="mt-2 text-center text-gray-600 dark:text-gray-400 text-xs animate-pulse font-medium">
                   {gameMode === GameMode.CLASSIC ? t.instruction : (lang === 'bn' ? 'টুকরোটি টেনে সঠিক জায়গায় বসান' : 'Drag pieces to the correct spot')}
                 </p>
               </div>
             </motion.div>
           )}

           {gameState === GameState.GAME_OVER && (
             <motion.div 
               key="gameover"
               initial={{ scale: 0.9, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="flex flex-col items-center justify-center p-8 text-center h-full"
             >
               <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-6 shadow-inner">
                 <Clock className="text-[#E31E24] w-12 h-12" />
               </div>
               
               <h2 className="text-4xl font-bold text-[#E31E24] mb-4 font-brand uppercase">{t.gameOverTitle}</h2>
               <p className="text-xl text-gray-700 dark:text-gray-300 mb-8 max-w-xs mx-auto">{t.gameOverMsg}</p>
               
               <Button onClick={() => startGame(level, gameMode)} variant="primary" fullWidth className="mb-4">
                 <div className="flex items-center justify-center gap-2">
                    <RotateCcw size={18} />
                    {t.tryAgain}
                 </div>
               </Button>
               
               <Button onClick={() => setGameState(GameState.INTRO)} variant="outline" fullWidth>
                 Home
               </Button>
             </motion.div>
           )}

           {gameState === GameState.SUCCESS && (
             <motion.div 
               key="success"
               ref={successScreenRef}
               initial={{ scale: 0.8, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               className="flex flex-col items-center justify-center p-8 text-center h-full screenshot-target dark:bg-slate-900"
             >
               <h2 className="text-4xl font-bold text-[#203DA5] mb-4 font-brand">{t.successTitle}</h2>
               <p className="text-xl text-gray-700 dark:text-gray-300 mb-8">{t.successMsg}</p>
               
               <div className="w-full max-w-md aspect-video mb-8 border-4 border-[#203DA5] rounded-sm overflow-hidden shadow-2xl">
                 <img src={PUZZLE_IMAGE_URL} className="w-full h-full object-cover" alt="Success" />
               </div>

               <Button onClick={nextLevel} variant="primary" fullWidth className="mb-4">
                 {t.nextLevel}
               </Button>
               
               <Button onClick={handleShareSuccess} variant="secondary" fullWidth className="mb-4">
                 <div className="flex items-center justify-center gap-2">
                    <Share2 size={18} />
                    {t.share}
                 </div>
               </Button>
               
               <Button onClick={goToLeaderboard} variant="outline" fullWidth className="mb-4">
                 <div className="flex items-center justify-center gap-2">
                    <BarChart2 size={18} />
                    {t.leaderboard}
                 </div>
               </Button>

               <Button onClick={() => setGameState(GameState.INTRO)} variant="outline" fullWidth>
                 Home
               </Button>
             </motion.div>
           )}

           {gameState === GameState.REWARDS && (
             <motion.div key="rewards" className="h-full pt-10">
               <RewardsScreen progress={progress} onBack={() => setGameState(GameState.INTRO)} lang={lang} />
             </motion.div>
           )}

           {gameState === GameState.LEADERBOARD && (
             <motion.div key="leaderboard" className="h-full pt-10">
               <LeaderboardScreen onBack={handleBack} lang={lang} />
             </motion.div>
           )}
           
           {gameState === GameState.PROFILE && (
             <motion.div key="profile" className="h-full pt-10">
               <ProfileScreen onBack={handleBack} lang={lang} />
             </motion.div>
           )}
         </AnimatePresence>
       </div>
    </div>
  );
};

export default App;
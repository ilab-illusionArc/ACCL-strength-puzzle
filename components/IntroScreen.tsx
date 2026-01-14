import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from './Button';
import { TEXT, COLORS, PUZZLE_IMAGE_URL } from '../constants';
import { Play, Trophy, Share2, BarChart2, Moon, Sun, User, Grid3X3, Hand, ImageOff } from 'lucide-react';
import { shareContent } from '../utils/shareUtils';
import { GameMode } from '../types';

interface IntroScreenProps {
  onStart: (mode: GameMode) => void;
  onShowRewards: () => void;
  onShowLeaderboard: () => void;
  onShowProfile?: () => void;
  onToggleTheme: () => void;
  theme: 'light' | 'dark';
  lang: 'bn' | 'en';
}

export const IntroScreen: React.FC<IntroScreenProps> = ({ 
  onStart, 
  onShowRewards, 
  onShowLeaderboard, 
  onShowProfile,
  onToggleTheme,
  theme,
  lang 
}) => {
  const t = TEXT[lang];
  const [selectedMode, setSelectedMode] = useState<GameMode>(GameMode.CLASSIC);
  const [aspectRatio, setAspectRatio] = useState(16/9);

  useEffect(() => {
    if (!PUZZLE_IMAGE_URL) return;
    const img = new Image();
    img.src = PUZZLE_IMAGE_URL;
    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight) {
        setAspectRatio(img.naturalWidth / img.naturalHeight);
      }
    };
  }, []);

  const handleShare = () => {
    shareContent({
      title: t.title,
      text: lang === 'bn' 
        ? `আমি আকিজ সিমেন্টের এই গেমে অংশ নিচ্ছি! আপনিও যোগ দিন।`
        : `I'm playing the AKIJ Cement Strength Puzzle! Join me.`,
    });
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full p-6 text-center z-10 relative">
      
      {/* Theme Toggle - Absolute Position Top Left */}
      <div className="absolute top-4 left-4 z-50">
        <button 
          onClick={onToggleTheme} 
          className="p-2 rounded-full bg-white/50 dark:bg-slate-700/50 text-gray-600 dark:text-yellow-400 hover:bg-white dark:hover:bg-slate-700 transition-all shadow-sm"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-6"
      >
        <h2 className="text-[#E31E24] text-xl tracking-[0.2em] uppercase font-brand mb-2 font-bold drop-shadow-sm">{t.subtitle}</h2>
        <h1 className="text-5xl md:text-7xl font-bold text-[#203DA5] dark:text-[#5c7cfa] leading-tight drop-shadow-sm">
          {t.title}
        </h1>
      </motion.div>

      {/* Mode Selector */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-1 rounded-full flex gap-1 mb-6 shadow-md border border-gray-200 dark:border-slate-700"
      >
         <button
           onClick={() => setSelectedMode(GameMode.CLASSIC)}
           className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase transition-all ${
             selectedMode === GameMode.CLASSIC 
               ? 'bg-[#203DA5] text-white shadow-sm' 
               : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700 dark:text-gray-300'
           }`}
         >
           <Grid3X3 size={14} />
           {t.modeClassic}
         </button>
         <button
           onClick={() => setSelectedMode(GameMode.JIGSAW)}
           className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase transition-all ${
             selectedMode === GameMode.JIGSAW 
               ? 'bg-[#203DA5] text-white shadow-sm' 
               : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700 dark:text-gray-300'
           }`}
         >
           <Hand size={14} />
           {t.modeJigsaw}
         </button>
      </motion.div>

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="relative w-full max-w-md mb-8 border-4 border-[#203DA5] dark:border-[#5c7cfa] p-1 rounded-sm bg-white dark:bg-slate-800 shadow-xl"
        style={{ aspectRatio: aspectRatio }}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent z-10 pointer-events-none" />
        
        {PUZZLE_IMAGE_URL ? (
          <img 
            src={PUZZLE_IMAGE_URL} 
            alt="KV Preview" 
            className="w-full h-full object-cover grayscale contrast-125 hover:grayscale-0 transition-all duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-200 dark:bg-slate-700 text-gray-400 dark:text-slate-500">
            <ImageOff size={48} className="mb-2 opacity-50" />
            <span className="text-xs uppercase font-bold tracking-widest opacity-70">No Image Configured</span>
          </div>
        )}

        <div className="absolute bottom-4 left-0 right-0 text-white font-bold text-lg z-20 drop-shadow-md">
          {selectedMode === GameMode.CLASSIC ? 'CLASSIC MODE' : 'JIGSAW MODE'}
        </div>
      </motion.div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <Button onClick={() => onStart(selectedMode)} variant="primary" fullWidth>
          <div className="flex items-center justify-center gap-2">
            <Play size={20} />
            {t.startBtn}
          </div>
        </Button>
        
        <div className="flex gap-2">
           {/* Leaderboard Button */}
           <Button onClick={onShowLeaderboard} variant="secondary" className="flex-1">
             <div className="flex items-center justify-center gap-2">
               <BarChart2 size={18} />
               {t.leaderboard}
             </div>
          </Button>
          
          {/* Profile Button */}
          <Button onClick={onShowProfile} variant="outline" className="w-14 px-0 flex items-center justify-center">
             <User size={20} />
          </Button>
        </div>
        
        <div className="flex gap-4">
          <Button onClick={onShowRewards} variant="outline" className="flex-1">
             <div className="flex items-center justify-center gap-2">
               <Trophy size={18} />
               Rewards
             </div>
          </Button>
          <Button onClick={handleShare} variant="outline" className="flex-1">
             <div className="flex items-center justify-center gap-2">
               <Share2 size={18} />
               Share
             </div>
          </Button>
        </div>
      </div>
      
      <div className="mt-8 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-widest font-semibold">
        Powered by <span className="text-[#203DA5] dark:text-[#5c7cfa]">AKIJ CEMENT</span>
      </div>
    </div>
  );
};
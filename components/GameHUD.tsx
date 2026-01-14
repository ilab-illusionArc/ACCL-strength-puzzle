import React, { useState, useEffect } from 'react';
import { RotateCcw, Home, Volume2, Volume1, VolumeX, BarChart2, Clock } from 'lucide-react';
import { TEXT } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';

interface GameHUDProps {
  moves: number;
  level: number;
  timeLimit?: number; // Optional time limit for countdown
  onRestart: () => void;
  onHome: () => void;
  onVolumeChange: (volume: number) => void;
  onShowLeaderboard: () => void;
  onTimeUp?: () => void; // Callback when timer hits 0
  currentVolume: number;
  lang: 'bn' | 'en';
}

const TooltipButton: React.FC<{ 
  label: string; 
  onClick: () => void; 
  children: React.ReactNode; 
  className?: string; 
}> = ({ label, onClick, children, className }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <div className="relative flex flex-col items-center">
      <button 
        onClick={onClick} 
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={className}
      >
        {children}
      </button>
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 5 }}
            exit={{ opacity: 0 }}
            className="absolute top-full mt-1 bg-black/80 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap z-50 pointer-events-none"
          >
            {label}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const GameHUD: React.FC<GameHUDProps> = ({ 
  moves, 
  level,
  timeLimit,
  onRestart, 
  onHome, 
  onVolumeChange,
  onShowLeaderboard,
  onTimeUp,
  currentVolume, 
  lang 
}) => {
  const t = TEXT[lang];
  const [showSlider, setShowSlider] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timeLimit || 0);

  // Timer Logic
  useEffect(() => {
    if (timeLimit === undefined) return;
    
    setTimeLeft(timeLimit);
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          if (onTimeUp) onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [level, timeLimit]); // Reset when level changes

  const getVolumeIcon = () => {
    if (currentVolume === 0) return <VolumeX size={24} />;
    if (currentVolume < 0.5) return <Volume1 size={24} />;
    return <Volume2 size={24} />;
  };

  const btnClass = "p-2 text-gray-500 dark:text-gray-300 hover:text-[#203DA5] dark:hover:text-[#5c7cfa] transition-colors bg-white/50 dark:bg-slate-700/50 rounded-full shadow-sm backdrop-blur-sm";

  // Format time mm:ss
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full flex items-center justify-between mb-6 px-2 relative z-20">
      <div className="flex gap-2">
        <TooltipButton label="Home" onClick={onHome} className={btnClass}>
          <Home size={24} />
        </TooltipButton>
        
        <div className="relative">
          <TooltipButton label="Volume" onClick={() => setShowSlider(!showSlider)} className={btnClass}>
            {getVolumeIcon()}
          </TooltipButton>
          
          <AnimatePresence>
            {showSlider && (
              <motion.div 
                initial={{ opacity: 0, y: -10, scaleY: 0 }}
                animate={{ opacity: 1, y: 0, scaleY: 1 }}
                exit={{ opacity: 0, y: -10, scaleY: 0 }}
                className="absolute top-full left-0 mt-2 p-3 bg-white dark:bg-slate-800 rounded-sm shadow-lg border border-gray-200 dark:border-slate-700 origin-top z-50 flex flex-col gap-2 items-center w-32"
              >
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.01" 
                  value={currentVolume}
                  onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  className="w-full accent-[#203DA5] h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-xs font-bold text-gray-500 dark:text-gray-300">{Math.round(currentVolume * 100)}%</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex gap-4 md:gap-6">
        <div className="text-center">
            <span className="block text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-widest font-bold">{t.level}</span>
            <span className="text-2xl font-bold text-[#E31E24] font-brand">{level}</span>
        </div>
        
        {/* Countdown Timer Display */}
        {timeLimit !== undefined && (
          <div className="text-center min-w-[60px]">
              <span className="block text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-widest font-bold flex items-center justify-center gap-1">
                <Clock size={10} /> {t.time}
              </span>
              <span className={`text-2xl font-bold font-brand ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-gray-700 dark:text-gray-200'}`}>
                {formatTime(timeLeft)}
              </span>
          </div>
        )}

        <div className="text-center">
            <span className="block text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-widest font-bold">{t.moves}</span>
            <span className="text-2xl font-bold text-[#203DA5] dark:text-[#5c7cfa] font-brand">{moves}</span>
        </div>
      </div>

      <div className="flex gap-2">
        <TooltipButton label="Leaderboard" onClick={onShowLeaderboard} className={btnClass}>
           <BarChart2 size={24} />
        </TooltipButton>
        <TooltipButton label="Restart" onClick={onRestart} className={btnClass}>
          <RotateCcw size={24} />
        </TooltipButton>
      </div>
    </div>
  );
};
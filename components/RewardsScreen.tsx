import React from 'react';
import { UserProgress } from '../types';
import { TEXT, COLORS } from '../constants';
import { Button } from './Button';
import { ArrowLeft, Award, Lock, Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface RewardsScreenProps {
  progress: UserProgress;
  onBack: () => void;
  lang: 'bn' | 'en';
}

export const RewardsScreen: React.FC<RewardsScreenProps> = ({ progress, onBack, lang }) => {
  const t = TEXT[lang];

  const badges = [
    { id: 'badge1', name: t.badge1, icon: <Star size={24} />, required: 1 },
    { id: 'badge2', name: t.badge2, icon: <Award size={24} />, required: 5 },
    { id: 'badge3', name: t.badge3, icon: <Award size={24} className="text-[#FFD700]" />, required: 10 },
  ];

  return (
    <div className="flex flex-col h-full p-6 w-full max-w-md mx-auto">
      <div className="flex items-center mb-8">
        <button onClick={onBack} className="p-2 bg-white dark:bg-slate-700 shadow-md rounded-full hover:bg-gray-100 dark:hover:bg-slate-600 text-[#203DA5] dark:text-[#5c7cfa]">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-2xl font-bold text-[#203DA5] dark:text-[#5c7cfa] ml-4 font-brand uppercase tracking-wider">{t.rewards}</h2>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white dark:bg-slate-800 p-4 rounded-sm border-l-4 border-[#203DA5] shadow-sm">
          <div className="text-gray-500 dark:text-gray-400 text-xs uppercase mb-1 font-bold">{t.strengthPoints}</div>
          <div className="text-3xl font-bold text-[#203DA5] dark:text-[#5c7cfa]">{progress.points}</div>
        </div>
        <div className="bg-white dark:bg-slate-800 p-4 rounded-sm border-l-4 border-[#E31E24] shadow-sm">
          <div className="text-gray-500 dark:text-gray-400 text-xs uppercase mb-1 font-bold">Total Solves</div>
          <div className="text-3xl font-bold text-[#E31E24]">{progress.totalSolves}</div>
        </div>
      </div>

      <h3 className="text-[#203DA5] dark:text-[#5c7cfa] font-bold mb-4 uppercase tracking-widest text-sm">Badges Collection</h3>
      
      <div className="space-y-4 overflow-y-auto pb-4 custom-scrollbar">
        {badges.map((badge, idx) => {
          const isUnlocked = progress.totalSolves >= badge.required;
          return (
            <motion.div 
              key={badge.id}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              className={`flex items-center p-4 rounded-sm border ${
                isUnlocked 
                  ? 'bg-white dark:bg-slate-800 border-[#203DA5] shadow-sm' 
                  : 'bg-gray-100 dark:bg-slate-900 border-gray-300 dark:border-slate-700 opacity-60'
              }`}
            >
              <div className={`p-3 rounded-full mr-4 ${isUnlocked ? 'bg-[#203DA5]/10 dark:bg-blue-900/30 text-[#203DA5] dark:text-[#5c7cfa]' : 'bg-gray-200 dark:bg-slate-700 text-gray-400'}`}>
                {isUnlocked ? badge.icon : <Lock size={24} />}
              </div>
              <div>
                <div className={`font-bold ${isUnlocked ? 'text-[#1f2937] dark:text-gray-200' : 'text-gray-500 dark:text-gray-500'}`}>
                  {badge.name}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500">
                  {isUnlocked ? 'Unlocked' : `Solve ${badge.required} puzzles to unlock`}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
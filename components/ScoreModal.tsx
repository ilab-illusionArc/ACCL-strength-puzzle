import React from 'react';
import { motion } from 'framer-motion';
import { Button } from './Button';
import { TEXT } from '../constants';

interface ScoreModalProps {
  scoreData: { total: number; breakdown: { base: number; time: number; moves: number } };
  onClose: () => void;
  lang: 'bn' | 'en';
}

export const ScoreModal: React.FC<ScoreModalProps> = ({ scoreData, onClose, lang }) => {
  const t = TEXT[lang];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-sm bg-white rounded-sm shadow-2xl overflow-hidden"
      >
        <div className="bg-[#203DA5] p-6 text-center text-white">
          <h2 className="text-xl font-bold font-brand uppercase tracking-widest mb-1">{t.scoreBreakdown}</h2>
          <div className="text-5xl font-bold text-[#FFD700] drop-shadow-md">
            {scoreData.total}
          </div>
          <div className="text-xs text-white/60 uppercase mt-1">Total Points Earned</div>
        </div>

        <div className="p-6 space-y-3">
          <div className="flex justify-between items-center border-b border-gray-100 pb-2">
            <span className="text-gray-600 font-medium">{t.baseScore}</span>
            <span className="font-bold text-gray-800">+{scoreData.breakdown.base}</span>
          </div>
          <div className="flex justify-between items-center border-b border-gray-100 pb-2">
            <span className="text-gray-600 font-medium">{t.timeBonus}</span>
            <span className="font-bold text-[#E31E24]">+{scoreData.breakdown.time}</span>
          </div>
          <div className="flex justify-between items-center pb-2">
            <span className="text-gray-600 font-medium">{t.moveBonus}</span>
            <span className="font-bold text-green-600">+{scoreData.breakdown.moves}</span>
          </div>

          <Button onClick={onClose} variant="primary" fullWidth className="mt-4">
            Continue
          </Button>
        </div>
      </motion.div>
    </div>
  );
};
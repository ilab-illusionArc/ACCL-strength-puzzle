import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LeaderboardEntry, PlayerRole } from '../types';
import { TEXT } from '../constants';
import { getLeaderboard, exportLeaderboardCSV } from '../utils/leaderboardService';
import { ArrowLeft, Trophy, Crown, Download, RefreshCw, User } from 'lucide-react';

interface LeaderboardScreenProps {
  onBack: () => void;
  lang: 'bn' | 'en';
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ onBack, lang }) => {
  const t = TEXT[lang];
  const [timeFilter, setTimeFilter] = useState<'ALL' | 'WEEKLY'>('ALL');
  const [roleFilter, setRoleFilter] = useState<PlayerRole | undefined>(undefined);
  const [data, setData] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    // Simulate network delay for "real feel"
    setTimeout(() => {
      const result = getLeaderboard(timeFilter, roleFilter);
      setData(result);
      setLoading(false);
    }, 600);
  };

  useEffect(() => {
    fetchData();
  }, [timeFilter, roleFilter]);

  const currentUser = data.find(d => d.isCurrentUser);

  return (
    <div className="flex flex-col h-full bg-gray-100 dark:bg-slate-900 transition-colors duration-500">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 p-4 shadow-md z-10">
        <div className="flex items-center justify-between mb-4">
           <button onClick={onBack} className="p-2 -ml-2 text-gray-600 dark:text-gray-300 hover:text-[#203DA5]">
             <ArrowLeft size={24} />
           </button>
           <h2 className="text-xl font-bold text-[#203DA5] dark:text-[#5c7cfa] font-brand tracking-widest uppercase">{t.leaderboard}</h2>
           <button onClick={fetchData} className="p-2 -mr-2 text-gray-400 hover:text-[#203DA5]">
             <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
           </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-2 overflow-x-auto pb-2 no-scrollbar">
          <button 
            onClick={() => setTimeFilter('ALL')}
            className={`px-3 py-1 text-xs font-bold rounded-full whitespace-nowrap ${timeFilter === 'ALL' ? 'bg-[#203DA5] text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400'}`}
          >
            All Time
          </button>
          <button 
             onClick={() => setTimeFilter('WEEKLY')}
             className={`px-3 py-1 text-xs font-bold rounded-full whitespace-nowrap ${timeFilter === 'WEEKLY' ? 'bg-[#203DA5] text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400'}`}
          >
            This Week
          </button>
          <div className="w-[1px] h-6 bg-gray-300 dark:bg-slate-600 mx-1" />
           <button 
             onClick={() => setRoleFilter(undefined)}
             className={`px-3 py-1 text-xs font-bold rounded-full whitespace-nowrap ${!roleFilter ? 'bg-[#E31E24] text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400'}`}
          >
            All Roles
          </button>
          <button 
             onClick={() => setRoleFilter('DEALER')}
             className={`px-3 py-1 text-xs font-bold rounded-full whitespace-nowrap ${roleFilter === 'DEALER' ? 'bg-[#E31E24] text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-gray-400'}`}
          >
            Dealers
          </button>
        </div>
        
        <div className="text-[10px] text-center text-gray-500 dark:text-gray-400 font-medium">
          {t.topPerformers}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-400">
            <RefreshCw className="animate-spin mb-2" />
            <span className="text-xs">Loading Rankings...</span>
          </div>
        ) : (
          data.slice(0, 50).map((entry, index) => (
            <motion.div 
              key={entry.playerId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`relative flex items-center p-3 rounded-sm shadow-sm border-l-4 ${
                entry.isCurrentUser ? 'bg-blue-50 dark:bg-blue-900/20 border-[#203DA5]' : 'bg-white dark:bg-slate-800 border-transparent'
              }`}
            >
              <div className="w-8 flex-shrink-0 text-center flex flex-col items-center">
                 {entry.rank <= 3 ? (
                   <Crown size={20} className={
                     entry.rank === 1 ? 'text-[#FFD700] mb-1' : 
                     entry.rank === 2 ? 'text-gray-400 mb-1' : 
                     'text-amber-700 mb-1'
                   } fill="currentColor" />
                 ) : (
                   <span className="text-sm font-bold text-gray-400 mb-1">#{entry.rank}</span>
                 )}
              </div>
              
              {/* Avatar Thumbnail */}
              <div className={`w-10 h-10 rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden mx-2 border-2 ${
                  entry.rank === 1 ? 'border-[#FFD700] shadow-[0_0_10px_#FFD700]' : 
                  entry.rank <= 3 ? 'border-gray-300' : 'border-transparent'
                }`}>
                 {entry.avatar ? (
                   <img src={entry.avatar} alt={entry.name} className="w-full h-full object-cover" />
                 ) : (
                   <User className="w-full h-full p-2 text-gray-400" />
                 )}
              </div>

              <div className="flex-1 min-w-0">
                <div className={`font-bold truncate text-sm ${entry.isCurrentUser ? 'text-[#203DA5] dark:text-[#5c7cfa]' : 'text-gray-800 dark:text-gray-200'}`}>
                  {entry.name} {entry.isCurrentUser && '(You)'}
                </div>
                <div className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wider">{entry.role}</div>
              </div>

              <div className="text-right pl-2">
                <div className="font-bold text-[#E31E24] text-sm">{entry.totalScore.toLocaleString()}</div>
                <div className="text-[8px] text-gray-400 uppercase">pts</div>
              </div>
            </motion.div>
          ))
        )}
        
        <div className="pt-8 pb-4 flex justify-center opacity-30 hover:opacity-100 transition-opacity">
          <button onClick={exportLeaderboardCSV} className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400">
            <Download size={14} />
            {t.export}
          </button>
        </div>
      </div>

      {/* Sticky User Stat */}
      {currentUser && (
        <div className="bg-[#203DA5] text-white p-3 shadow-lg flex items-center justify-between z-20">
           <div className="flex items-center gap-3">
             <div className="bg-white/20 p-2 rounded-full">
               <Trophy size={16} />
             </div>
             <div>
               <div className="text-xs text-white/70 uppercase font-bold">{t.rank}</div>
               <div className="font-bold text-lg leading-none">#{currentUser.rank}</div>
             </div>
           </div>
           <div className="text-right">
             <div className="text-xs text-white/70 uppercase font-bold">{t.totalScore}</div>
             <div className="font-bold text-xl leading-none">{currentUser.totalScore.toLocaleString()}</div>
           </div>
        </div>
      )}
    </div>
  );
};
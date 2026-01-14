import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { PlayerProfile } from '../types';
import { TEXT } from '../constants';
import { getPlayerStats, updatePlayerAvatar } from '../utils/leaderboardService';
import { ArrowLeft, User, Trophy, Clock, Target, MapPin, Hash, Medal, Camera } from 'lucide-react';
import { compressImage } from '../utils/imageUtils';

interface ProfileScreenProps {
  onBack: () => void;
  lang: 'bn' | 'en';
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ onBack, lang }) => {
  const t = TEXT[lang];
  const [stats, setStats] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadStats = () => {
    const data = getPlayerStats();
    setStats(data);
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const compressed = await compressImage(e.target.files[0]);
        updatePlayerAvatar(compressed);
        loadStats(); // Reload to show new avatar
      } catch (err) {
        console.error("Avatar update failed", err);
      }
    }
  };

  if (!stats) return <div className="p-8 text-center text-white">Loading Profile...</div>;

  const { profile, totalScore, bestTime, totalSolves, rank } = stats;

  const maskedMobile = profile.mobile 
    ? profile.mobile.slice(0, 3) + '****' + profile.mobile.slice(-3)
    : 'N/A';

  return (
    <div className="flex flex-col h-full bg-gray-100 dark:bg-slate-900 transition-colors duration-500 overflow-y-auto custom-scrollbar">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 p-4 shadow-md z-10 sticky top-0">
        <div className="flex items-center">
          <button onClick={onBack} className="p-2 -ml-2 text-gray-600 dark:text-gray-300 hover:text-[#203DA5]">
            <ArrowLeft size={24} />
          </button>
          <h2 className="ml-2 text-xl font-bold text-[#203DA5] dark:text-[#5c7cfa] font-brand tracking-widest uppercase">My Profile</h2>
        </div>
      </div>

      <div className="p-4 space-y-6 max-w-md mx-auto w-full pb-10">
        
        {/* ID Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 rounded-sm shadow-lg overflow-hidden border-t-4 border-[#203DA5]"
        >
          <div className="p-6 relative">
            <div className="absolute top-4 right-4 text-gray-200 dark:text-slate-700">
               <User size={80} strokeWidth={1} />
            </div>
            
            <div className="relative z-10 flex flex-col md:flex-row gap-4 items-center md:items-start text-center md:text-left">
               
               {/* Avatar Circle */}
               <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                 <div className="w-24 h-24 rounded-full border-4 border-[#203DA5] dark:border-[#5c7cfa] overflow-hidden bg-gray-100 dark:bg-slate-700">
                    {profile.avatar ? (
                      <img src={profile.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-full h-full p-4 text-gray-400" />
                    )}
                 </div>
                 <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <Camera className="text-white" size={24} />
                 </div>
                 <input 
                   ref={fileInputRef} 
                   type="file" 
                   accept="image/*" 
                   className="hidden" 
                   onChange={handleAvatarChange} 
                 />
               </div>

               <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-1">{profile.name}</h3>
                  <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                      <span className="bg-[#203DA5] text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                        {profile.role}
                      </span>
                      {profile.area && (
                        <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 font-medium">
                          <MapPin size={12} /> {profile.area}
                        </span>
                      )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-2 text-left">
                    <div>
                      <div className="text-[10px] uppercase text-gray-400 font-bold mb-1">Player ID</div>
                      <div className="text-xs font-mono text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-slate-700 p-1 rounded inline-block">
                        {profile.id.split('_').pop()?.toUpperCase()}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase text-gray-400 font-bold mb-1">Mobile</div>
                      <div className="text-sm font-bold text-gray-700 dark:text-gray-300">
                        {maskedMobile}
                      </div>
                    </div>
                  </div>
               </div>
            </div>
            
            <p className="text-[10px] text-gray-400 text-center mt-4">
              Tap photo to update. Real photos help us identify winners.
            </p>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div 
             initial={{ opacity: 0, scale: 0.9 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.1 }}
             className="bg-gradient-to-br from-[#203DA5] to-[#1a2d75] p-4 rounded-sm shadow-md text-white relative overflow-hidden"
          >
             <Trophy className="absolute -bottom-4 -right-4 text-white/10 w-24 h-24" />
             <div className="relative z-10">
               <div className="text-xs text-white/70 uppercase font-bold mb-1">{t.score}</div>
               <div className="text-3xl font-bold font-brand">{totalScore.toLocaleString()}</div>
             </div>
          </motion.div>

          <motion.div 
             initial={{ opacity: 0, scale: 0.9 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.2 }}
             className="bg-white dark:bg-slate-800 p-4 rounded-sm shadow-md border-b-4 border-[#E31E24]"
          >
             <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-1 flex items-center gap-1">
               <Hash size={12} /> Rank
             </div>
             <div className="text-3xl font-bold text-gray-800 dark:text-white font-brand">
               {rank !== '-' ? `#${rank}` : '-'}
             </div>
          </motion.div>
          
          <motion.div 
             initial={{ opacity: 0, scale: 0.9 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.3 }}
             className="bg-white dark:bg-slate-800 p-4 rounded-sm shadow-md border-b-4 border-yellow-400"
          >
             <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-1 flex items-center gap-1">
               <Target size={12} /> Solves
             </div>
             <div className="text-3xl font-bold text-gray-800 dark:text-white font-brand">
               {totalSolves}
             </div>
          </motion.div>

          <motion.div 
             initial={{ opacity: 0, scale: 0.9 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.4 }}
             className="bg-white dark:bg-slate-800 p-4 rounded-sm shadow-md border-b-4 border-green-500"
          >
             <div className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-1 flex items-center gap-1">
               <Clock size={12} /> Best Time
             </div>
             <div className="text-3xl font-bold text-gray-800 dark:text-white font-brand">
               {bestTime > 0 ? `${bestTime}s` : '-'}
             </div>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-sm text-center border border-gray-200 dark:border-slate-700"
        >
          <div className="flex flex-col items-center gap-2">
            <Medal className="text-[#FFD700]" size={32} />
            <div className="text-sm font-bold text-gray-600 dark:text-gray-300">Campaign Status: <span className="text-green-600 dark:text-green-400">ACTIVE</span></div>
            <div className="text-[10px] text-gray-400">Keep playing to maintain your rank!</div>
          </div>
        </motion.div>

      </div>
    </div>
  );
};
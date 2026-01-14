import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from './Button';
import { TEXT, COLORS } from '../constants';
import { PlayerRole } from '../types';
import { User, Phone, Briefcase, MapPin, Camera, Upload } from 'lucide-react';
import { compressImage } from '../utils/imageUtils';

interface RegistrationModalProps {
  onRegister: (name: string, mobile: string, role: PlayerRole, area: string, avatar?: string) => void;
  lang: 'bn' | 'en';
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({ onRegister, lang }) => {
  const t = TEXT[lang];
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [area, setArea] = useState('');
  const [role, setRole] = useState<PlayerRole>('DEALER');
  const [avatar, setAvatar] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const compressed = await compressImage(e.target.files[0]);
        setAvatar(compressed);
      } catch (err) {
        console.error("Image upload failed", err);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.length < 3) {
      setError(lang === 'bn' ? 'দয়া করে আপনার নাম লিখুন' : 'Please enter valid name');
      return;
    }
    if (mobile.length < 10) {
      setError(lang === 'bn' ? 'সঠিক মোবাইল নম্বর দিন' : 'Enter valid mobile number');
      return;
    }
    onRegister(name, mobile, role, area, avatar);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-sm bg-white dark:bg-slate-800 rounded-sm shadow-2xl overflow-hidden border-t-4 border-[#203DA5] flex flex-col max-h-[90vh]"
      >
        <div className="bg-gray-50 dark:bg-slate-900 p-6 text-center border-b border-gray-100 dark:border-slate-700">
          <h2 className="text-2xl font-bold text-[#203DA5] dark:text-[#5c7cfa] font-brand uppercase">{t.registerTitle}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{t.registerSub}</p>
        </div>

        {/* Added <form> tag back to ensure submit type works */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          
          {/* Avatar Upload */}
          <div className="flex flex-col items-center mb-4">
            <div 
              className="relative w-20 h-20 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center overflow-hidden border-2 border-[#203DA5] cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => fileInputRef.current?.click()}
            >
              {avatar ? (
                <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <Camera className="text-gray-400" size={32} />
              )}
              <div className="absolute bottom-0 inset-x-0 bg-black/50 text-white text-[8px] text-center py-0.5">
                ADD PHOTO
              </div>
            </div>
            <input 
              ref={fileInputRef}
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handleImageUpload}
            />
            <span className="text-[10px] text-gray-400 mt-2 text-center">
              Optional: Upload real photo for identity
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">{t.name}</label>
            <div className="relative">
              <User className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-sm focus:border-[#203DA5] focus:ring-1 focus:ring-[#203DA5] outline-none transition-all"
                placeholder={lang === 'bn' ? 'আপনার নাম' : 'Your Name'}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">{t.mobile}</label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-sm focus:border-[#203DA5] focus:ring-1 focus:ring-[#203DA5] outline-none transition-all"
                placeholder="01XXXXXXXXX"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Area / Code</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-sm focus:border-[#203DA5] focus:ring-1 focus:ring-[#203DA5] outline-none transition-all"
                placeholder={lang === 'bn' ? 'এলাকা বা কোড' : 'Area or Code'}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">{t.role}</label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-3 text-gray-400" size={18} />
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as PlayerRole)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-900 dark:text-white rounded-sm focus:border-[#203DA5] focus:ring-1 focus:ring-[#203DA5] outline-none transition-all appearance-none"
              >
                <option value="DEALER">{t.dealer}</option>
                <option value="RETAILER">{t.retailer}</option>
                <option value="ENGINEER">{t.engineer}</option>
                <option value="OTHER">{t.other}</option>
              </select>
            </div>
          </div>

          {error && <p className="text-[#E31E24] text-xs font-bold text-center">{error}</p>}

          <Button type="submit" variant="primary" fullWidth className="mt-4">
            {t.submit}
          </Button>
        </form>
        
        <div className="bg-gray-50 dark:bg-slate-900 px-6 py-3 text-center text-[10px] text-gray-400 shrink-0">
          AKIJ CEMENT STRENGTH CHALLENGE
        </div>
      </motion.div>
    </div>
  );
};
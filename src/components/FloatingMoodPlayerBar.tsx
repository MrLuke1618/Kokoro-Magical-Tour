import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Music, 
  Sparkles, 
  ChevronUp, 
  ChevronDown,
  Clock,
  Sliders
} from 'lucide-react';
import { Language, ThemePalette } from '../types';
import { moodAudioEngine, MoodPreset } from '../utils/moodAudioEngine';

interface FloatingMoodPlayerBarProps {
  lang: Language;
  theme?: ThemePalette;
  onScrollToPlayer?: () => void;
}

export const FloatingMoodPlayerBar: React.FC<FloatingMoodPlayerBarProps> = ({
  lang,
  theme = 'golden',
  onScrollToPlayer
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeMood, setActiveMood] = useState<MoodPreset>(moodAudioEngine.getCurrentPreset());
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [remainingTime, setRemainingTime] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = moodAudioEngine.subscribe(() => {
      setIsPlaying(moodAudioEngine.getIsPlaying());
      setActiveMood(moodAudioEngine.getCurrentPreset());
    });
    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = moodAudioEngine.getSleepRemainingSeconds();
      if (remaining !== null && remaining > 0) {
        const mins = Math.floor(remaining / 60);
        const secs = remaining % 60;
        setRemainingTime(`${mins}:${secs < 10 ? '0' : ''}${secs}`);
      } else {
        setRemainingTime(null);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleTogglePlay = () => {
    moodAudioEngine.toggle();
  };

  const handleToggleMute = () => {
    if (isMuted) {
      moodAudioEngine.setLayerVolume('master', 0.85);
      setIsMuted(false);
    } else {
      moodAudioEngine.setLayerVolume('master', 0);
      setIsMuted(true);
    }
  };

  if (!isPlaying && !isExpanded) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)] sm:max-w-md">
      <motion.div
        initial={{ y: 20, opacity: 0, scale: 0.92 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.92 }}
        className="rounded-[20px] bg-[#2c221c]/95 backdrop-blur-md border border-[#d49b48]/40 shadow-2xl p-2.5 text-[#fdfbf7] flex items-center justify-between gap-3"
      >
        {/* Disc + Title */}
        <div 
          onClick={onScrollToPlayer}
          className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition-opacity min-w-0 pr-1"
        >
          {/* Mini Rotating Disc */}
          <div className="relative shrink-0">
            <div 
              className={`w-9 h-9 rounded-full bg-[#1e1b18] border border-[#d49b48]/70 flex items-center justify-center shadow-inner ${
                isPlaying ? 'animate-spin-slow' : ''
              }`}
            >
              <span className="text-xs">{activeMood.emoji}</span>
            </div>
            {isPlaying && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#2c221c] animate-pulse" />
            )}
          </div>

          {/* Titles */}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[#f5ecd8] truncate">
                {lang === 'vi' ? activeMood.nameVi : activeMood.nameEn}
              </span>
              {remainingTime && (
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#d49b48]/30 text-[#fcd34d] font-mono shrink-0">
                  {remainingTime}
                </span>
              )}
            </div>
            <span className="text-[10px] text-[#b8a594] truncate block">
              {lang === 'vi' ? activeMood.taglineVi : activeMood.taglineEn}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Mute Toggle */}
          <button
            onClick={handleToggleMute}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#e5be7a] flex items-center justify-center transition-colors cursor-pointer"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Main Play/Pause Button */}
          <button
            onClick={handleTogglePlay}
            className="w-8 h-8 rounded-full bg-[#d49b48] hover:bg-[#c28734] text-[#2c221c] flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer font-bold"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 text-[#2c221c]" />
            ) : (
              <Play className="w-4 h-4 text-[#2c221c] ml-0.5" />
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

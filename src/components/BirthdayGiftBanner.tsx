import React from 'react';
import { motion } from 'motion/react';
import { Gift, Sparkles, Heart, Flame, ArrowRight } from 'lucide-react';
import { Language, ThemePalette } from '../types';

interface BirthdayGiftBannerProps {
  onOpenGift: () => void;
  lang: Language;
  theme?: ThemePalette;
}

export const BirthdayGiftBanner: React.FC<BirthdayGiftBannerProps> = ({
  onOpenGift,
  lang,
  theme = 'golden'
}) => {
  const isGolden = theme === 'golden';

  return (
    <motion.div
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      onClick={onOpenGift}
      className={`parchment-card rounded-[24px] p-4 sm:p-5 border-2 border-[#d49b48] relative overflow-hidden cursor-pointer shadow-md transition-all group ${
        isGolden
          ? 'bg-gradient-to-r from-[#fff9f0] via-[#fdf4e2] to-[#fdedcf]'
          : 'bg-gradient-to-r from-[#2a2233] via-[#35273d] to-[#432f48] border-[#c084fc]/50'
      }`}
    >
      {/* Decorative Floating Sparkles in background */}
      <div className="absolute top-2 right-4 pointer-events-none opacity-40 group-hover:opacity-90 transition-opacity">
        <Sparkles className="w-10 h-10 text-[#d49b48] animate-pulse" />
      </div>
      <div className="absolute -bottom-4 -left-4 w-24 h-24 rounded-full bg-[#d49b48]/10 blur-xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
        {/* Left Icon & Text info */}
        <div className="flex items-center gap-3.5 w-full sm:w-auto">
          {/* Animated 3D Gift Box Icon with Glow Ring */}
          <div className="relative shrink-0">
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-[#99472e] to-[#d49b48] p-0.5 shadow-lg flex items-center justify-center group-hover:rotate-6 transition-transform">
              <div className="w-full h-full rounded-[14px] bg-[#3a2218] flex items-center justify-center text-2xl relative overflow-hidden">
                <span className="text-2xl animate-bounce">🎁</span>
                <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/10 to-transparent animate-pulse" />
              </div>
            </div>
            {/* Pulsing badge */}
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500 border border-white" />
            </span>
          </div>

          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#99472e]/15 text-[#99472e] dark:bg-[#c084fc]/20 dark:text-[#e9d5ff]">
                <Sparkles className="w-3 h-3 text-[#d49b48]" />
                <span>{lang === 'vi' ? 'Hộp Quà Hoàng Hôn Bí Mật' : 'Secret Sunset Surprise'}</span>
              </span>
              <span className="text-[11px] text-amber-700 font-semibold flex items-center gap-0.5">
                <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
                <span>{lang === 'vi' ? 'Dành riêng cho bạn' : 'Specially for you'}</span>
              </span>
            </div>

            <h4 className="font-serif-title font-bold text-base sm:text-lg text-[#3a2e28] dark:text-[#f8fafc] group-hover:text-[#99472e] transition-colors">
              {lang === 'vi' ? 'Bạn có một món quà sinh nhật bất ngờ đang chờ mở... ✨' : 'A secret birthday gift is waiting for you to unwrap... ✨'}
            </h4>

            <p className="text-xs text-[#736357] dark:text-[#cbd5e1] line-clamp-1">
              {lang === 'vi'
                ? 'Chạm nhẹ trên điện thoại để mở hộp ruy-băng và lắng nghe giai điệu bất ngờ!'
                : 'Tap on your phone to unwrap the ribbon and reveal your special melody!'}
            </p>
          </div>
        </div>

        {/* Right CTA Button */}
        <div className="w-full sm:w-auto shrink-0 flex items-center justify-end">
          <button className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#99472e] hover:bg-[#833821] group-hover:shadow-md text-[#fdfbf7] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer">
            <span>{lang === 'vi' ? 'Mở Quà Ngay' : 'Open Gift'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

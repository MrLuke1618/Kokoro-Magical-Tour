import React from 'react';
import { motion } from 'motion/react';
import { Gift, BookOpen, Sparkles, Flame, ArrowRight } from 'lucide-react';
import { Language, ThemePalette } from '../types';

interface SpecialMomentsHubProps {
  onOpenGift: () => void;
  onOpenMemoryBook: () => void;
  lang: Language;
  theme?: ThemePalette;
}

export const SpecialMomentsHub: React.FC<SpecialMomentsHubProps> = ({
  onOpenGift,
  onOpenMemoryBook,
  lang,
  theme = 'golden'
}) => {
  return (
    <div className="space-y-3">
      {/* Section Subtitle */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#c25e2e] animate-ping" />
          <h3 className="text-xs font-black uppercase tracking-widest text-[#c25e2e] dark:text-[#ff8c5a]">
            {lang === 'vi' ? '✨ Góc Kỷ Niệm & Quà Tặng Đặc Biệt' : '✨ Special Memories & Gifts Corner'}
          </h3>
        </div>
        <span className="text-[11px] font-bold text-[#524338] dark:text-[#94a3b8]">
          {lang === 'vi' ? 'Dành riêng cho bạn' : 'Specially curated'}
        </span>
      </div>

      {/* Grid of 2 Interactive Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        {/* CARD 1: MEMORY OF THE PAST (Flipbook) */}
        <motion.div
          id="btn-memory-of-the-past"
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={onOpenMemoryBook}
          className="relative rounded-[22px] p-4 sm:p-5 border-2 border-[#ded3c1] hover:border-[#c25e2e] dark:border-[#334155] dark:hover:border-[#c25e2e] bg-[#ffffff] dark:bg-[#1e293b] transition-all cursor-pointer shadow-sm hover:shadow-md overflow-hidden group"
        >
          {/* Card Content */}
          <div className="relative z-10 flex items-start gap-3.5">
            {/* 3D Book Icon */}
            <div className="relative shrink-0 mt-0.5">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#c25e2e] text-white p-0.5 shadow-md flex items-center justify-center group-hover:rotate-6 transition-transform duration-300">
                <div className="w-full h-full rounded-[14px] bg-[#c25e2e] flex items-center justify-center text-2xl relative overflow-hidden">
                  <span className="text-2xl animate-pulse">📖</span>
                </div>
              </div>
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c25e2e] opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#c25e2e] border-2 border-white dark:border-[#1e293b]" />
              </span>
            </div>

            {/* Info Text with High Contrast Typography */}
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#c25e2e] text-white">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>Memory Book</span>
                </span>
                <span className="text-[10px] font-bold text-[#524338] dark:text-[#94a3b8]">
                  {lang === 'vi' ? 'Lật trang tương tác' : 'Interactive Flip'}
                </span>
              </div>

              <h4 className="font-serif-title font-extrabold text-base sm:text-lg text-[#1a130e] dark:text-[#ffffff] group-hover:text-[#c25e2e] transition-colors leading-tight">
                {lang === 'vi' ? 'Ký Ức Ngày Qua • Memory Of The Past' : 'Memory Of The Past • Flipbook'}
              </h4>

              <p className="text-xs font-medium text-[#524338] dark:text-[#cbd5e1] line-clamp-2 leading-relaxed">
                {lang === 'vi'
                  ? 'Chạm để mở cuốn sách ảnh lật trang sống động lưu giữ trọn vẹn những ký ức hoàng hôn tuyệt đẹp.'
                  : 'Tap to open the interactive flipbook preserving cherished sunset moments.'}
              </p>

              {/* Action Button inside card */}
              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#c25e2e] dark:text-[#ff8c5a] flex items-center gap-1 group-hover:underline">
                  <span>{lang === 'vi' ? 'Lật Mở Ký Ức Ngay' : 'Open Flipbook Now'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#f7f4ed] dark:bg-[#0f172a] font-mono text-[#524338] dark:text-[#94a3b8]">
                  heyzine.com
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* CARD 2: SECRET BIRTHDAY GIFT (YouTube Sunset Video) */}
        <motion.div
          id="btn-secret-birthday-gift"
          whileHover={{ scale: 1.02, y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={onOpenGift}
          className="relative rounded-[22px] p-4 sm:p-5 border-2 border-[#ded3c1] hover:border-[#c25e2e] dark:border-[#334155] dark:hover:border-[#c25e2e] bg-[#ffffff] dark:bg-[#1e293b] transition-all cursor-pointer shadow-sm hover:shadow-md overflow-hidden group"
        >
          {/* Card Content */}
          <div className="relative z-10 flex items-start gap-3.5">
            {/* 3D Gift Box Icon */}
            <div className="relative shrink-0 mt-0.5">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-[#c25e2e] text-white p-0.5 shadow-md flex items-center justify-center group-hover:rotate-6 transition-transform duration-300">
                <div className="w-full h-full rounded-[14px] bg-[#c25e2e] flex items-center justify-center text-2xl relative overflow-hidden">
                  <span className="text-2xl animate-bounce">🎁</span>
                </div>
              </div>
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c25e2e] opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#c25e2e] border-2 border-white dark:border-[#1e293b]" />
              </span>
            </div>

            {/* Info Text with High Contrast Typography */}
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#c25e2e] text-white">
                  <Flame className="w-2.5 h-2.5" />
                  <span>Birthday Gift</span>
                </span>
                <span className="text-[10px] font-bold text-[#524338] dark:text-[#94a3b8]">
                  {lang === 'vi' ? 'Âm nhạc & Lời chúc' : 'Music & Wishes'}
                </span>
              </div>

              <h4 className="font-serif-title font-extrabold text-base sm:text-lg text-[#1a130e] dark:text-[#ffffff] group-hover:text-[#c25e2e] transition-colors leading-tight">
                {lang === 'vi' ? 'Hộp Quà Sinh Nhật Bí Mật • Surprise Gift' : 'Secret Birthday Gift • Sunset Wish'}
              </h4>

              <p className="text-xs font-medium text-[#524338] dark:text-[#cbd5e1] line-clamp-2 leading-relaxed">
                {lang === 'vi'
                  ? 'Chạm nhẹ trên điện thoại để mở hộp quà ruy-băng, thổi nến và lắng nghe giai điệu đặc biệt.'
                  : 'Tap to unwrap the ribbon gift box, blow candles and enjoy the special melody.'}
              </p>

              {/* Action Button inside card */}
              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#c25e2e] dark:text-[#ff8c5a] flex items-center gap-1 group-hover:underline">
                  <span>{lang === 'vi' ? 'Mở Hộp Quà Ngay' : 'Open Gift Box Now'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#f7f4ed] dark:bg-[#0f172a] font-mono text-[#524338] dark:text-[#94a3b8]">
                  YouTube Video
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

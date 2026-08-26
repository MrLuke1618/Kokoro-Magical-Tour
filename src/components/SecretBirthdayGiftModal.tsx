import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Gift, 
  Sparkles, 
  X, 
  Play, 
  Heart, 
  ExternalLink, 
  PartyPopper, 
  Cake, 
  Flame, 
  Music,
  Share2,
  Volume2
} from 'lucide-react';
import { Language, ThemePalette } from '../types';

interface SecretBirthdayGiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  theme?: ThemePalette;
}

export const SecretBirthdayGiftModal: React.FC<SecretBirthdayGiftModalProps> = ({
  isOpen,
  onClose,
  lang,
  theme = 'golden'
}) => {
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const youtubeVideoId = '4AnNNEzU83g';
  const youtubeUrl = `https://www.youtube.com/watch?v=${youtubeVideoId}`;
  const embedUrl = `https://www.youtube-nocookie.com/embed/${youtubeVideoId}?autoplay=1&rel=0&modestbranding=1`;

  const handleBlowCandle = () => {
    setCandlesBlown(true);
    setShowConfetti(true);
    setTimeout(() => {
      setShowConfetti(false);
    }, 4000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: lang === 'vi' ? 'Món quà sinh nhật hoàng hôn Hà Nội' : 'Hanoi Sunset Birthday Gift',
          text: lang === 'vi' ? 'Gửi tặng bạn một giai điệu hoàng hôn thật đặc biệt nhân ngày sinh nhật! 🎂✨' : 'A special sunset melody for your birthday! 🎂✨',
          url: youtubeUrl,
        });
      } catch {
        // Fallback to copy
      }
    } else {
      navigator.clipboard.writeText(youtubeUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#1e1510]/80 backdrop-blur-md"
        />

        {/* Floating Confetti Particle Effects */}
        {showConfetti && (
          <div className="fixed inset-0 pointer-events-none z-55 overflow-hidden">
            {Array.from({ length: 30 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  y: -20, 
                  x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 400),
                  rotate: 0,
                  scale: Math.random() * 0.8 + 0.6,
                  opacity: 1
                }}
                animate={{ 
                  y: typeof window !== 'undefined' ? window.innerHeight + 50 : 800,
                  rotate: Math.random() * 720 - 360,
                  opacity: [1, 1, 0]
                }}
                transition={{ 
                  duration: Math.random() * 2 + 2, 
                  ease: 'easeOut',
                  delay: Math.random() * 0.4
                }}
                className={`fixed w-2.5 h-2.5 rounded-full ${
                  ['bg-[#c25e2e]', 'bg-[#ff8c5a]', 'bg-[#ded3c1]', 'bg-[#a84e24]'][i % 4]
                }`}
              />
            ))}
          </div>
        )}

        {/* Main Modal Dialog */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-lg rounded-[28px] border-2 border-[#ded3c1] dark:border-[#334155] bg-[#ffffff] dark:bg-[#1e293b] p-5 sm:p-7 shadow-2xl z-55 my-auto max-h-[92vh] flex flex-col justify-between overflow-y-auto"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#f7f4ed] hover:bg-[#ede6d8] dark:bg-[#334155] dark:hover:bg-[#475569] text-[#1a130e] dark:text-[#f8fafc] flex items-center justify-center transition-colors cursor-pointer z-10"
            title={lang === 'vi' ? 'Đóng' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>

          {/* Birthday Header Animation */}
          <div className="text-center space-y-2 pt-2">
            <div className="inline-flex items-center justify-center">
              <span className="relative inline-block animate-bounce">
                <span className="text-4xl sm:text-5xl">🎂</span>
              </span>
            </div>

            <div className="space-y-1">
              <div className="inline-block px-3 py-1 rounded-full bg-[#c25e2e]/10 text-[#c25e2e] dark:text-[#ff8c5a] text-xs font-black uppercase tracking-wider">
                {lang === 'vi' ? '✨ Món Quà Sinh Nhật Bí Mật' : '✨ Secret Birthday Surprise'}
              </div>
              <h3 className="font-serif-title text-2xl sm:text-3xl font-extrabold text-[#1a130e] dark:text-[#f8fafc]">
                {lang === 'vi' ? 'Chúc Mừng Sinh Nhật!' : 'Happy Birthday to You!'}
              </h3>
            </div>

            <p className="text-xs sm:text-sm font-medium text-[#524338] dark:text-[#cbd5e1] max-w-md mx-auto leading-relaxed">
              {lang === 'vi' 
                ? 'Gửi tặng bạn một giai điệu hoàng hôn thật đặc biệt, chúc bạn một tuổi mới luôn ngập tràn niềm vui, bình yên và những khoảnh khắc êm đềm nhất giữa lòng Hà Nội!'
                : 'Sending you a special sunset melody, wishing you a wonderful new chapter filled with warmth, peaceful moments, and golden light in Hanoi!'}
            </p>
          </div>

          {/* Video Player Card */}
          <div className="mt-4 rounded-2xl overflow-hidden border border-[#ded3c1] dark:border-[#334155] bg-black shadow-lg relative group">
            <div className="relative w-full pb-[56.25%]">
              <iframe
                src={embedUrl}
                title="Secret Birthday Gift Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 w-full h-full border-0"
              />
            </div>
          </div>

          {/* Interactive Birthday Actions */}
          <div className="mt-4 space-y-3">
            {/* Candle Blow / Wish Button */}
            <div className="flex flex-col sm:flex-row items-center gap-2">
              <button
                onClick={handleBlowCandle}
                className={`w-full sm:flex-1 py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer active:scale-97 ${
                  candlesBlown
                    ? 'bg-[#524338] text-white'
                    : 'bg-[#c25e2e] text-white hover:bg-[#a84e24]'
                }`}
              >
                {candlesBlown ? (
                  <>
                    <PartyPopper className="w-4 h-4 text-white" />
                    <span>{lang === 'vi' ? 'Ước Nguyện Đã Được Gửi Đi! 🎉' : 'Birthday Wish Sent! 🎉'}</span>
                  </>
                ) : (
                  <>
                    <Flame className="w-4 h-4 text-white animate-pulse" />
                    <span>{lang === 'vi' ? 'Thổi Nến & Nhận Lời Chúc 🕯️' : 'Blow Candles & Make a Wish 🕯️'}</span>
                  </>
                )}
              </button>

              {/* Open in YouTube App */}
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto py-3 px-4 rounded-xl bg-[#ffffff] hover:bg-[#f7f4ed] dark:bg-[#334155] dark:hover:bg-[#475569] text-[#1a130e] dark:text-[#f8fafc] border border-[#ded3c1] dark:border-[#334155] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer active:scale-97 shrink-0"
              >
                <Play className="w-4 h-4 fill-current text-[#c25e2e]" />
                <span>{lang === 'vi' ? 'Mở Trên YouTube' : 'Watch on YouTube'}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>

            {/* Share / Copy button */}
            <div className="flex items-center justify-between text-xs text-[#524338] dark:text-[#94a3b8] px-1 pt-1">
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 hover:text-[#c25e2e] transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedLink ? (lang === 'vi' ? 'Đã sao chép liên kết!' : 'Copied link!') : (lang === 'vi' ? 'Chia sẻ món quà này' : 'Share this gift')}</span>
              </button>

              <span className="italic text-[11px] text-[#c25e2e] dark:text-[#ff8c5a]">
                {lang === 'vi' ? 'Tặng riêng cho bạn 🎁' : 'Made specially for you 🎁'}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

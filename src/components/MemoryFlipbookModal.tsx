import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  BookOpen, 
  Sparkles, 
  X, 
  ExternalLink, 
  Share2, 
  Heart, 
  Maximize2,
  Minimize2,
  RefreshCw,
  Compass,
  Bookmark
} from 'lucide-react';
import { Language, ThemePalette } from '../types';

interface MemoryFlipbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  theme?: ThemePalette;
}

export const MemoryFlipbookModal: React.FC<MemoryFlipbookModalProps> = ({
  isOpen,
  onClose,
  lang,
  theme = 'golden'
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const flipbookUrl = 'https://heyzine.com/flip-book/412f6c8bf5.html';

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: lang === 'vi' ? 'Ký Ức Ngày Qua • Memory Of The Past' : 'Memory Of The Past • Flipbook',
          text: lang === 'vi' ? 'Cùng lật mở những trang kỷ niệm và khoảnh khắc hoàng hôn tuyệt đẹp! ✨' : 'Explore beautiful sunset memories and past reflections! ✨',
          url: flipbookUrl,
        });
      } catch {
        // Fallback
      }
    } else {
      navigator.clipboard.writeText(flipbookUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0f0b08]/85 backdrop-blur-md"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 25 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 25 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className={`relative w-full ${
            isFullscreen ? 'max-w-7xl h-[95vh]' : 'max-w-4xl h-[86vh]'
          } rounded-[28px] border-2 border-[#ded3c1] dark:border-[#334155] bg-[#ffffff] dark:bg-[#1e293b] shadow-2xl z-55 flex flex-col overflow-hidden transition-all duration-300`}
        >
          {/* Header Bar */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-[#ded3c1] dark:border-[#334155] bg-[#ffffff] dark:bg-[#1e293b] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#c25e2e] text-white flex items-center justify-center shadow-xs shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#c25e2e]/10 text-[#c25e2e] dark:text-[#ff8c5a]">
                    ✨ {lang === 'vi' ? 'Sách Ảnh Kỷ Niệm' : 'Memory Flipbook'}
                  </span>
                  <span className="text-xs font-semibold text-[#524338] dark:text-[#94a3b8] hidden sm:inline">
                    • {lang === 'vi' ? 'Lật trang tương tác' : 'Interactive Turn'}
                  </span>
                </div>
                <h3 className="font-serif-title font-bold text-base sm:text-lg text-[#1a130e] dark:text-[#f8fafc] truncate">
                  {lang === 'vi' ? 'Ký Ức Ngày Qua • Memory Of The Past' : 'Memory Of The Past • Photo Flipbook'}
                </h3>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setIframeKey((k) => k + 1)}
                className="w-8 h-8 rounded-full bg-[#f7f4ed] hover:bg-[#ede6d8] dark:bg-[#334155] dark:hover:bg-[#475569] text-[#1a130e] dark:text-[#f8fafc] flex items-center justify-center transition-colors cursor-pointer"
                title={lang === 'vi' ? 'Tải lại sách' : 'Reload flipbook'}
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="w-8 h-8 rounded-full bg-[#f7f4ed] hover:bg-[#ede6d8] dark:bg-[#334155] dark:hover:bg-[#475569] text-[#1a130e] dark:text-[#f8fafc] flex items-center justify-center transition-colors cursor-pointer hidden sm:flex"
                title={isFullscreen ? (lang === 'vi' ? 'Thu nhỏ' : 'Exit fullscreen') : (lang === 'vi' ? 'Mở rộng' : 'Expand')}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <a
                href={flipbookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-[#c25e2e] hover:bg-[#a84e24] text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                title={lang === 'vi' ? 'Mở trang gốc trong tab mới' : 'Open in new tab'}
              >
                <span className="hidden sm:inline">{lang === 'vi' ? 'Mở Toàn Trang' : 'Full Screen'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[#f7f4ed] hover:bg-[#ede6d8] dark:bg-[#334155] dark:hover:bg-[#475569] text-[#1a130e] dark:text-[#f8fafc] flex items-center justify-center transition-colors cursor-pointer ml-1"
                title={lang === 'vi' ? 'Đóng' : 'Close'}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive Flipbook Iframe */}
          <div className="flex-1 bg-[#1a130e] relative w-full h-full min-h-[300px] overflow-hidden">
            <iframe
              key={iframeKey}
              src={flipbookUrl}
              title="Memory Of The Past Flipbook"
              allow="fullscreen"
              allowFullScreen
              className="w-full h-full border-0 absolute inset-0 bg-[#1a130e]"
            />
          </div>

          {/* Footer Bar with Tips & Share */}
          <div className="px-4 sm:px-6 py-2.5 bg-[#ffffff] dark:bg-[#1e293b] border-t border-[#ded3c1] dark:border-[#334155] flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0 text-xs">
            <div className="flex items-center gap-2 text-[#524338] dark:text-[#cbd5e1]">
              <Bookmark className="w-3.5 h-3.5 text-[#c25e2e]" />
              <span className="font-medium">
                {lang === 'vi' 
                  ? 'Gợi ý: Dùng ngón tay vuốt hoặc nhấp góc trang sách để lật từng trang ảnh kỷ niệm.' 
                  : 'Tip: Swipe or click page corners to turn pages smoothly.'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleShare}
                className="flex items-center gap-1 text-[#c25e2e] dark:text-[#ff8c5a] font-bold hover:underline cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedLink ? (lang === 'vi' ? 'Đã sao chép liên kết!' : 'Copied link!') : (lang === 'vi' ? 'Chia sẻ sách ảnh' : 'Share flipbook')}</span>
              </button>

              <span className="text-[#ded3c1] dark:text-[#334155]">•</span>

              <a
                href={flipbookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#524338] dark:text-[#cbd5e1] hover:text-[#c25e2e] font-semibold underline underline-offset-2"
              >
                heyzine.com
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

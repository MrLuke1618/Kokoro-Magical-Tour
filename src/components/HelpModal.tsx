import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  X, 
  HelpCircle, 
  Sunset, 
  MapPin, 
  Sparkles, 
  Sun, 
  Moon, 
  BookOpen, 
  Navigation as NavIcon, 
  ShieldCheck, 
  Camera,
  Music
} from 'lucide-react';
import { Language, ThemePalette } from '../types';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  theme?: ThemePalette;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, lang, theme = 'golden' }) => {
  const isGolden = theme === 'golden';

  const sections = [
    {
      icon: Sunset,
      color: isGolden 
        ? 'text-[#d49b48] bg-[#d49b48]/15 border-[#d49b48]/30' 
        : 'text-[#38bdf8] bg-[#38bdf8]/15 border-[#38bdf8]/30',
      titleVi: '1. Trung Tâm Vi Khí Hậu & Giờ Vàng Hoàng Hôn',
      titleEn: '1. Micro-Climate & Golden Hour Center',
      contentVi: 'Tự động tính toán khung giờ vàng rực rỡ nhất (Golden Hour), thời điểm mặt trời lặn, hướng gió hồ, độ ẩm và tình trạng mây thực tế dựa trên vị trí GPS hoặc khu vực Hồ Tây, Hà Nội.',
      contentEn: 'Automatically calculates the prime Golden Hour window, exact sunset minute, lake wind direction, humidity, and real-time cloud conditions based on your GPS or West Lake, Hanoi.'
    },
    {
      icon: Sparkles,
      color: isGolden 
        ? 'text-[#8a532a] bg-[#8a532a]/15 border-[#8a532a]/30' 
        : 'text-[#38bdf8] bg-[#38bdf8]/15 border-[#38bdf8]/30',
      titleVi: '2. Chiến Lược Hoàng Hôn AI Tìm Kiếm Thực Tế',
      titleEn: '2. Real-Time Search-Grounded AI Strategist',
      contentVi: 'Trí tuệ nhân tạo nối mạng thời gian thực tính toán giờ xuất phát lý tưởng, vị trí ngồi tránh chói mắt và góc chụp ráng chiều đẹp nhất kèm trích dẫn nguồn web trực tiếp.',
      contentEn: 'Live search-grounded AI computes your ideal departure time, glare-free seating position, and prime photo angles with real-time web citations.'
    },
    {
      icon: NavIcon,
      color: isGolden 
        ? 'text-[#5d6e58] bg-[#5d6e58]/15 border-[#5d6e58]/30' 
        : 'text-[#34d399] bg-[#34d399]/15 border-[#34d399]/30',
      titleVi: '3. Toạ Độ Ngắm Hoàng Hôn Xếp Theo Khoảng Cách',
      titleEn: '3. Distance-Ranked Sunset Vantage Points',
      contentVi: 'Sắp xếp các điểm ngắm hoàng hôn Hồ Tây đẹp nhất theo khoảng cách thực tế từ GPS của bạn, có ước lượng thời gian đi bộ / xe máy, chế độ Focus Mode và chỉ đường 1 chạm trên Google Maps.',
      contentEn: 'Ranks top West Lake sunset spots by live distance from your GPS, complete with walking/driving time estimates, distraction-free Focus Mode, and 1-tap Google Maps directions.'
    },
    {
      icon: Camera,
      color: isGolden 
        ? 'text-[#a66d1f] bg-[#d49b48]/15 border-[#d49b48]/30' 
        : 'text-[#38bdf8] bg-[#38bdf8]/15 border-[#38bdf8]/30',
      titleVi: '4. Toạ Độ Góc Ảnh & Chụp Lưu Vào Điện Thoại',
      titleEn: '4. Scenic Photo Carousel & Phone Camera',
      contentVi: 'Duyệt các góc chụp Hà Nội thơ mộng qua thẻ cuộn carousel với đầy đủ gợi ý bố cục, ánh sáng và bảng màu trang phục. Bạn có thể bật camera điện thoại để chụp ảnh có đóng dấu toạ độ và lưu thẳng về máy.',
      contentEn: 'Explore Hanoi photo spots via interactive carousel with composition tips, lighting windows, and outfit palettes. Open phone camera to snap watermarked photos and save directly to your gallery.'
    },
    {
      icon: Music,
      color: isGolden 
        ? 'text-[#8a532a] bg-[#8a532a]/15 border-[#8a532a]/30' 
        : 'text-[#818cf8] bg-[#818cf8]/15 border-[#818cf8]/30',
      titleVi: '5. Nghe Nhạc & Hòa Âm Sóng Nước Theo Tâm Trạng',
      titleEn: '5. Mood-Based Sunset Soundscape & Music',
      contentVi: 'Lựa chọn 6 chế độ tâm trạng hoàng hôn cài đặt sẵn (Hoàng Hôn Êm Đềm, Cà Phê Ven Hồ, Bình Yên Tĩnh Lặng, Chiều Mưa Tây Hồ, Rong Ruổi Phố Cổ, Đêm Trăng Khuya) với bộ trộn âm thanh vi khí hậu độc lập và hẹn giờ tắt tiện lợi.',
      contentEn: 'Choose from 6 pre-set dusk mood modes with procedural acoustic synthesis, individual ambient soundscape mixer (waves, rain, breeze, vinyl, chimes), and custom sleep timers.'
    },
    {
      icon: BookOpen,
      color: isGolden 
        ? 'text-[#99472e] bg-[#99472e]/15 border-[#99472e]/30' 
        : 'text-[#fb923c] bg-[#fb923c]/15 border-[#fb923c]/30',
      titleVi: '6. Sổ Tay Ký Họa & Ghi Chú Thực Địa',
      titleEn: '6. Field Journal & Palette Notes',
      contentVi: 'Lưu lại những góc bàn ưng ý, cảm xúc buổi chiều và ghi chú cá nhân dưới dạng sổ tay mộc mạc, tự động lưu an toàn trong bộ nhớ máy của bạn.',
      contentEn: 'Record your favorite lakeside spots, dusk thoughts, and field reflections in a tactile parchment journal, safely saved to your local device storage.'
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onClose}
          />

          {/* Modal Container */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className={`w-full max-w-3xl max-h-[90vh] overflow-y-auto parchment-card rounded-3xl p-5 sm:p-7 border-2 shadow-2xl relative space-y-6 z-10 ${
              isGolden 
                ? 'bg-[#faf6ee] border-[#d49b48]/50 text-[#3a2e28]' 
                : 'bg-[#121c32] border-[#38bdf8]/40 text-[#f1f5f9]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`flex items-start justify-between gap-4 border-b pb-4 ${
              isGolden ? 'border-[#ded2bc]' : 'border-[#243556]'
            }`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                  isGolden ? 'bg-[#d49b48]/20 text-[#8a532a]' : 'bg-[#38bdf8]/20 text-[#38bdf8]'
                }`}>
                  <HelpCircle className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-serif-title font-bold text-xl sm:text-2xl">
                    {lang === 'vi' ? 'Hướng Dẫn Đồng Hành Hoàng Hôn Hà Nội' : 'Hanoi Sunset Navigator Guide'}
                  </h2>
                  <p className={`text-xs sm:text-sm ${isGolden ? 'text-[#736357]' : 'text-[#94a3b8]'}`}>
                    {lang === 'vi' 
                      ? 'Trải nghiệm trọn vẹn người bạn đồng hành ngắm hoàng hôn Hồ Tây với vi khí hậu, AI và sổ tay thực địa' 
                      : 'Experience the dedicated West Lake sunset companion with microclimate, AI, and field notes'}
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  isGolden 
                    ? 'bg-[#ebe2d0] hover:bg-[#ded1bc] text-[#52443a]' 
                    : 'bg-[#1e2f4f] hover:bg-[#283e68] text-[#cbd5e1]'
                }`}
                title={lang === 'vi' ? 'Đóng' : 'Close'}
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Feature Sections Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sections.map((sec, idx) => {
                const IconComponent = sec.icon;
                return (
                  <div 
                    key={idx} 
                    className={`p-4 rounded-2xl border space-y-2 transition-all ${
                      isGolden 
                        ? 'bg-[#fdfbf7] border-[#e2d5be] shadow-2xs hover:border-[#d49b48]/60' 
                        : 'bg-[#182542] border-[#253961] shadow-2xs hover:border-[#38bdf8]/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${sec.color}`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <h4 className="font-serif-title font-bold text-sm sm:text-base">
                        {lang === 'vi' ? sec.titleVi : sec.titleEn}
                      </h4>
                    </div>
                    <p className={`text-xs leading-relaxed ${isGolden ? 'text-[#5c4a3e]' : 'text-[#94a3b8]'}`}>
                      {lang === 'vi' ? sec.contentVi : sec.contentEn}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Privacy & Safety Note */}
            <div className={`p-4 rounded-2xl border flex items-start gap-3 text-xs ${
              isGolden 
                ? 'bg-[#f3ede1] border-[#d8caa6] text-[#635345]' 
                : 'bg-[#16233d] border-[#293d66] text-[#94a3b8]'
            }`}>
              <ShieldCheck className={`w-4 h-4 mt-0.5 shrink-0 ${isGolden ? 'text-[#5d6e58]' : 'text-[#34d399]'}`} />
              <div className="space-y-1">
                <span className="font-bold">
                  {lang === 'vi' ? 'Quyền Riêng Tư & An Toàn Dữ Liệu' : 'Privacy & Device Safety'}
                </span>
                <p>
                  {lang === 'vi'
                    ? 'Ứng dụng chỉ sử dụng toạ độ GPS để tính toán khoảng cách và thời tiết vi khí hậu trên máy của bạn. Mọi ghi chú sổ tay đều được lưu trữ bảo mật cục bộ.'
                    : 'GPS coordinates are exclusively used on-device for distance and micro-climate calculations. All sketchbook notes are stored locally.'}
                </p>
              </div>
            </div>

            {/* Footer Close Button */}
            <div className="flex justify-end pt-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className={`px-5 py-2.5 rounded-xl font-semibold text-xs transition-all shadow-xs cursor-pointer ${
                  isGolden 
                    ? 'bg-[#3a2e28] hover:bg-[#52443a] text-[#fdfbf7]' 
                    : 'bg-[#38bdf8] hover:bg-[#0284c7] text-[#0f172a]'
                }`}
              >
                {lang === 'vi' ? 'Đã hiểu • Bắt đầu khám phá' : 'Got it • Start Exploring'}
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

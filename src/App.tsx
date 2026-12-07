/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Sunset,
  Coffee,
  Camera,
  BookOpen,
  Gift,
  Sun,
  Moon,
  HelpCircle,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Zap,
  LocateFixed,
  Navigation,
  Flame,
  Volume2,
  Globe,
  Utensils,
  Shirt,
  Heart,
  Music,
} from 'lucide-react';
import {
  Language,
  ThemePalette,
  SunsetSpot,
  FoodSpot,
  PhotoSpot,
} from './types';
import {
  SUNSET_SPOTS,
  FOOD_SPOTS,
  PHOTO_SPOTS,
  TASTE_MATCHES,
} from './data/mockData';
import { useLocationWeather } from './hooks/useLocationWeather';
import {
  sortSpotsByProximityAndPopularity,
  formatDistanceKm,
  estimateTravelMinutes,
} from './utils/geoDistance';
import { moodAudioEngine } from './utils/moodAudioEngine';
import { SketchbookWeatherIcon } from './components/SketchbookWeatherIcon';
import { HelpModal } from './components/HelpModal';
import { SecretBirthdayGiftModal } from './components/SecretBirthdayGiftModal';
import { MemoryFlipbookModal } from './components/MemoryFlipbookModal';
import { HoverGuideProvider, HoverGuideBar } from './components/HoverGuideContext';
import {
  KokoroStage,
  KokoroScene,
  KokoroMood,
  useKokoroSpeech,
} from './components/KokoroStage';

const THEME_STORAGE_KEY = 'hanoi_sunset_theme_pref';
const LANG_STORAGE_KEY = 'hanoi_sunset_lang_pref';

type HudMode = 'sunset' | 'cafe' | 'photo' | 'memory' | 'gift';

interface MemoryHighlight {
  id: string;
  chapterVi: string;
  chapterEn: string;
  titleVi: string;
  titleEn: string;
  quoteVi: string;
  quoteEn: string;
  emoji: string;
}

const MEMORY_HIGHLIGHTS: MemoryHighlight[] = [
  {
    id: 'mem-1',
    chapterVi: 'Chương 1 • Chiều Hồ Tây',
    chapterEn: 'Chapter 1 • West Lake Dusk',
    titleVi: 'Những Buổi Chiều Nhuộm Nắng Vàng',
    titleEn: 'Golden Hour Reflections by the Lake',
    quoteVi:
      'Mỗi khi hoàng hôn buông xuống mặt hồ, từng trang ký ức lại khẽ lật mở nhẹ nhàng như tiếng gió.',
    quoteEn:
      'Whenever golden light settles over West Lake, each memory page turns gently like an evening breeze.',
    emoji: '🌅',
  },
  {
    id: 'mem-2',
    chapterVi: 'Chương 2 • Góc Quán Quen',
    chapterEn: 'Chapter 2 • Cozy Balcony',
    titleVi: 'Tách Cà Phê Ấm & Tiếng Cười Giòn',
    titleEn: 'Warm Coconut Coffee & Shared Laughter',
    quoteVi:
      'Ban công nhỏ tầng hai nhìn ra mặt nước, nơi thời gian chậm lại để lưu giữ những câu chuyện dịu dàng.',
    quoteEn:
      'A quiet second floor balcony overlooking the water, where time slows down for gentle conversations.',
    emoji: '☕',
  },
  {
    id: 'mem-3',
    chapterVi: 'Chương 3 • Khung Hình Kỷ Niệm',
    chapterEn: 'Chapter 3 • Timeless Frames',
    titleVi: 'Sách Ảnh Ký Ức Tương Tác',
    titleEn: 'Interactive Memory Flipbook',
    quoteVi:
      'Nhấn mở Sách Kỷ Niệm để lật từng trang ảnh tương tác và lưu giữ khoảnh khắc đẹp nhất.',
    quoteEn:
      'Open the Memory Flipbook to turn through interactive pages and revisit your favorite sunset moments.',
    emoji: '📖',
  },
];

interface GiftHighlight {
  id: string;
  tagVi: string;
  tagEn: string;
  titleVi: string;
  titleEn: string;
  noteVi: string;
  noteEn: string;
  emoji: string;
}

const GIFT_HIGHLIGHTS: GiftHighlight[] = [
  {
    id: 'gift-1',
    tagVi: 'Bất Ngờ Sinh Nhật',
    tagEn: 'Birthday Surprise',
    titleVi: 'Giai Điệu Hoàng Hôn Dành Riêng Cho Bạn',
    titleEn: 'A Special Sunset Melody Just For You',
    noteVi:
      'Mở hộp quà bí mật để thổi nến sinh nhật, ngắm pháo hoa rực rỡ và lắng nghe bản nhạc kỷ niệm.',
    noteEn:
      'Open the secret gift box to blow out birthday candles, trigger confetti, and play the dedicated melody.',
    emoji: '🎂',
  },
  {
    id: 'gift-2',
    tagVi: 'Lời Chúc Hà Nội',
    tagEn: 'Hanoi Wish',
    titleVi: 'Chúc Một Tuổi Mới Rực Rỡ Như Giờ Vàng',
    titleEn: 'May Your New Year Shine Like Golden Hour',
    noteVi:
      'Mong mọi chuyến dạo chơi chiều Hà Nội đều bình yên, ấm áp và tràn ngập những góc ảnh thơ mộng.',
    noteEn:
      'Wishing you peaceful Hanoi evening strolls, warm coffee moments, and unforgettable golden skies.',
    emoji: '🎁',
  },
];

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'vi' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    return 'vi';
  });

  const [theme, setTheme] = useState<ThemePalette>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'golden' || saved === 'twilight') return saved;
    } catch {
      // ignore
    }
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18 ? 'golden' : 'twilight';
  });

  const [mode, setMode] = useState<HudMode>('sunset');
  const [carouselIndex, setCarouselIndex] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modals
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [isMemoryBookOpen, setIsMemoryBookOpen] = useState(false);

  // Sub-filters & AI States
  const [selectedCafeMood, setSelectedCafeMood] = useState<string>('sunset');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');

  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuccessPulse, setAiSuccessPulse] = useState(false);

  const [dynamicAiPlan, setDynamicAiPlan] = useState<string>(
    'West Lake catches prime golden light between 5:40 PM and 6:05 PM near Quang Ba. Choose a shoreline seat to avoid direct lens glare.',
  );
  const [dynamicAiPlanVi, setDynamicAiPlanVi] = useState<string>(
    'Hồ Tây chiều nay đón ráng vàng đẹp nhất từ 17:40 đến 18:05 tại ngã ba Quảng Bá. Hãy chọn ghế sát mép nước để tránh ánh nắng gắt.',
  );
  const [sunsetSources, setSunsetSources] = useState<{ title: string; uri: string }[]>([]);
  const [isSunsetGrounded, setIsSunsetGrounded] = useState(false);

  const [dynamicAiTaste, setDynamicAiTaste] = useState<string>(
    'Lightly sweetened coconut coffee on a second floor balcony along Trich Sai pairs wonderfully with the cool lake breeze.',
  );
  const [dynamicAiTasteVi, setDynamicAiTasteVi] = useState<string>(
    'Cà phê cốt dừa ít ngọt tại ban công tầng 2 đường Trích Sài cân bằng hoàn hảo với làn gió hồ mát lạnh lúc chạng vạng.',
  );
  const [tasteSources, setTasteSources] = useState<{ title: string; uri: string }[]>([]);

  const [dynamicAiPhoto, setDynamicAiPhoto] = useState<string>(
    'The mossy steps at Tran Quoc Pagoda around 5:35 PM offer warm 45 degree golden light. Pair with an ivory linen outfit for crisp contrast.',
  );
  const [dynamicAiPhotoVi, setDynamicAiPhotoVi] = useState<string>(
    'Bậc thềm Chùa Trấn Quốc lúc 17:35 đón ánh sáng vàng xiên 45 độ rất đẹp. Phối đầm linen kem hoặc áo dài mộc để khung hình trong trẻo.',
  );
  const [photoSources, setPhotoSources] = useState<{ title: string; uri: string }[]>([]);

  // Live Weather & GPS
  const { weather, requestUserLocation, refreshWeather } = useLocationWeather(lang);

  // Ambient Soundscape State
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(() => moodAudioEngine.getIsPlaying());
  useEffect(() => {
    const unsub = moodAudioEngine.subscribe(() => {
      setIsMusicPlaying(moodAudioEngine.getIsPlaying());
    });
    return () => unsub();
  }, []);

  // Kokoro Speech + 2-line Karaoke Subtitles
  const { karaoke, speakBalancedText, stopSpeaking } = useKokoroSpeech();

  // Sync language & theme
  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Fullscreen listener
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Portfolio [F10] Exit Listener (Single Exit Control per Studio Constitution)
  useEffect(() => {
    const isEmbedded = typeof window !== 'undefined' && window.parent !== window;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F10' && isEmbedded) {
        e.preventDefault();
        e.stopPropagation();
        window.parent.postMessage({ type: 'PORTFOLIO_EXIT_GAME' }, '*');
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Sorted Data Lists
  const sortedSunsetSpots = useMemo(
    () => sortSpotsByProximityAndPopularity(SUNSET_SPOTS, weather.latitude, weather.longitude, 0.65),
    [weather.latitude, weather.longitude],
  );

  const sortedFoodSpots = useMemo(
    () => sortSpotsByProximityAndPopularity(FOOD_SPOTS, weather.latitude, weather.longitude, 0.65),
    [weather.latitude, weather.longitude],
  );

  const sortedPhotoSpots = useMemo(() => {
    const filtered = PHOTO_SPOTS.filter(
      (s) => selectedDistrict === 'all' || s.district.includes(selectedDistrict),
    );
    return sortSpotsByProximityAndPopularity(filtered, weather.latitude, weather.longitude, 0.65);
  }, [selectedDistrict, weather.latitude, weather.longitude]);

  // Active Carousel Length & Safe Index
  const currentListLength = useMemo(() => {
    if (mode === 'sunset') return sortedSunsetSpots.length;
    if (mode === 'cafe') return sortedFoodSpots.length;
    if (mode === 'photo') return sortedPhotoSpots.length;
    if (mode === 'memory') return MEMORY_HIGHLIGHTS.length;
    return GIFT_HIGHLIGHTS.length;
  }, [mode, sortedSunsetSpots.length, sortedFoodSpots.length, sortedPhotoSpots.length]);

  const safeIdx = currentListLength > 0 ? Math.min(carouselIndex, currentListLength - 1) : 0;

  const handleModeChange = (nextMode: HudMode) => {
    setMode(nextMode);
    setCarouselIndex(0);
    stopSpeaking();
  };

  const handlePrev = () => {
    if (currentListLength <= 1) return;
    setCarouselIndex((prev) => (prev - 1 + currentListLength) % currentListLength);
  };

  const handleNext = () => {
    if (currentListLength <= 1) return;
    setCarouselIndex((prev) => (prev + 1) % currentListLength);
  };

  const handleCopyAddress = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  // AI Triggers
  const triggerAiSuccess = () => {
    setAiSuccessPulse(true);
    window.setTimeout(() => setAiSuccessPulse(false), 2600);
  };

  const handleGenerateSunsetPlan = async () => {
    setIsAiLoading(true);
    const currentHour = new Date().getHours() || 17;
    try {
      const res = await fetch('/api/ai/sunset-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentHour,
          weather: `${weather.weatherDescriptionEn}, ${weather.temperature}°C, Golden Hour ${weather.goldenHourStart} to ${weather.goldenHourEnd}`,
          lang,
          latitude: weather.latitude,
          longitude: weather.longitude,
          userLocationName: weather.locationName,
          seed: Date.now(),
        }),
      });
      const data = await res.json();
      if (data.text) {
        if (lang === 'vi') setDynamicAiPlanVi(data.text);
        else setDynamicAiPlan(data.text);
        speakBalancedText(data.text, lang);
      }
      if (Array.isArray(data.sources)) setSunsetSources(data.sources);
      setIsSunsetGrounded(Boolean(data.realTimeGrounded));
      triggerAiSuccess();
    } catch {
      // keep existing fallback gracefully
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleGenerateTasteMatch = async () => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/ai/taste-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mood: selectedCafeMood,
          timeOfDay: 'sunset',
          lang,
          latitude: weather.latitude,
          longitude: weather.longitude,
          seed: Date.now(),
        }),
      });
      const data = await res.json();
      if (data.text) {
        if (lang === 'vi') setDynamicAiTasteVi(data.text);
        else setDynamicAiTaste(data.text);
        speakBalancedText(data.text, lang);
      }
      if (Array.isArray(data.sources)) setTasteSources(data.sources);
      triggerAiSuccess();
    } catch {
      // fallback gracefully
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleGeneratePhotoSpot = async () => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/ai/photo-coordinate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          district: selectedDistrict,
          lang,
          latitude: weather.latitude,
          longitude: weather.longitude,
          seed: Date.now(),
        }),
      });
      const data = await res.json();
      if (data.text) {
        if (lang === 'vi') setDynamicAiPhotoVi(data.text);
        else setDynamicAiPhoto(data.text);
        speakBalancedText(data.text, lang);
      }
      if (Array.isArray(data.sources)) setPhotoSources(data.sources);
      triggerAiSuccess();
    } catch {
      // fallback gracefully
    } finally {
      setIsAiLoading(false);
    }
  };

  // Current items & Kokoro stage state
  const currentSunsetSpot = sortedSunsetSpots[safeIdx] as (SunsetSpot & { distanceKm?: number }) | undefined;
  const currentFoodSpot = sortedFoodSpots[safeIdx] as (FoodSpot & { distanceKm?: number }) | undefined;
  const currentPhotoSpot = sortedPhotoSpots[safeIdx] as (PhotoSpot & { distanceKm?: number }) | undefined;
  const currentMemory = MEMORY_HIGHLIGHTS[safeIdx] || MEMORY_HIGHLIGHTS[0];
  const currentGift = GIFT_HIGHLIGHTS[safeIdx] || GIFT_HIGHLIGHTS[0];

  const kokoroScene: KokoroScene = useMemo(() => {
    if (isMusicPlaying && karaoke.isSpeaking === false && mode === 'sunset') return 'music';
    if (mode === 'sunset') return 'sunset';
    if (mode === 'cafe') return 'cafe';
    if (mode === 'photo') return 'photo';
    if (mode === 'memory') return 'memory';
    return 'deal';
  }, [mode, isMusicPlaying, karaoke.isSpeaking]);

  const kokoroMood: KokoroMood = useMemo(() => {
    if (isAiLoading) return 'loading';
    if (karaoke.isSpeaking) return 'speaking';
    if (aiSuccessPulse) return 'correct';
    if (mode === 'gift') return 'celebrate';
    return 'idle';
  }, [isAiLoading, karaoke.isSpeaking, aiSuccessPulse, mode]);

  const activeSpotTitle = useMemo(() => {
    if (mode === 'sunset' && currentSunsetSpot) return lang === 'vi' ? currentSunsetSpot.name : currentSunsetSpot.nameEn;
    if (mode === 'cafe' && currentFoodSpot) return lang === 'vi' ? currentFoodSpot.name : currentFoodSpot.nameEn;
    if (mode === 'photo' && currentPhotoSpot) return lang === 'vi' ? currentPhotoSpot.name : currentPhotoSpot.nameEn;
    if (mode === 'memory') return lang === 'vi' ? currentMemory.titleVi : currentMemory.titleEn;
    return lang === 'vi' ? currentGift.titleVi : currentGift.titleEn;
  }, [mode, lang, currentSunsetSpot, currentFoodSpot, currentPhotoSpot, currentMemory, currentGift]);

  const activeSpokenSummary = useMemo(() => {
    if (mode === 'sunset' && currentSunsetSpot) {
      return lang === 'vi'
        ? `${currentSunsetSpot.name}. ${currentSunsetSpot.description} Mẹo chụp ảnh: ${currentSunsetSpot.photoTip}`
        : `${currentSunsetSpot.nameEn}. ${currentSunsetSpot.descriptionEn} Photo tip: ${currentSunsetSpot.photoTipEn}`;
    }
    if (mode === 'cafe' && currentFoodSpot) {
      return lang === 'vi'
        ? `${currentFoodSpot.name}. Món nổi bật: ${currentFoodSpot.signatureDish}. ${currentFoodSpot.bestSeat}`
        : `${currentFoodSpot.nameEn}. Signature: ${currentFoodSpot.signatureDishEn}. ${currentFoodSpot.bestSeatEn}`;
    }
    if (mode === 'photo' && currentPhotoSpot) {
      return lang === 'vi'
        ? `${currentPhotoSpot.name}. ${currentPhotoSpot.concept} Ánh sáng đẹp nhất: ${currentPhotoSpot.bestLighting}`
        : `${currentPhotoSpot.nameEn}. ${currentPhotoSpot.conceptEn} Best lighting: ${currentPhotoSpot.bestLightingEn}`;
    }
    if (mode === 'memory') {
      return lang === 'vi' ? currentMemory.quoteVi : currentMemory.quoteEn;
    }
    return lang === 'vi' ? currentGift.noteVi : currentGift.noteEn;
  }, [mode, lang, currentSunsetSpot, currentFoodSpot, currentPhotoSpot, currentMemory, currentGift]);

  const activeAiText = useMemo(() => {
    if (mode === 'sunset') return lang === 'vi' ? dynamicAiPlanVi : dynamicAiPlan;
    if (mode === 'cafe') return lang === 'vi' ? dynamicAiTasteVi : dynamicAiTaste;
    if (mode === 'photo') return lang === 'vi' ? dynamicAiPhotoVi : dynamicAiPhoto;
    if (mode === 'memory') return lang === 'vi' ? currentMemory.quoteVi : currentMemory.quoteEn;
    return lang === 'vi' ? currentGift.noteVi : currentGift.noteEn;
  }, [mode, lang, dynamicAiPlan, dynamicAiPlanVi, dynamicAiTaste, dynamicAiTasteVi, dynamicAiPhoto, dynamicAiPhotoVi, currentMemory, currentGift]);

  const handleListenStage = useCallback(() => {
    speakBalancedText(activeSpokenSummary, lang);
  }, [activeSpokenSummary, lang, speakBalancedText]);

  const isGolden = theme === 'golden';
  const cardCls = isGolden
    ? 'bg-[#ffffff] border-[#ded3c1] text-[#1a130e]'
    : 'bg-[#1e293b] border-[#334155] text-[#f8fafc]';
  const subCardCls = isGolden
    ? 'bg-[#f4ede1] border-[#ded3c1] text-[#3b2c22]'
    : 'bg-[#0f172a]/80 border-[#334155] text-[#e2e8f0]';

  const modeTabs: { id: HudMode; labelEn: string; labelVi: string; icon: React.ReactNode; guideEn: string; guideVi: string }[] = [
    {
      id: 'sunset',
      labelEn: '1. Sunset Planner',
      labelVi: '1. Ngắm Hoàng Hôn',
      icon: <Sunset className="w-3.5 h-3.5" />,
      guideEn: 'Switch to Sunset Planner to view live Hanoi weather, Golden Hour timing, and West Lake viewpoints.',
      guideVi: 'Chuyển sang chế độ Ngắm Hoàng Hôn để xem thời tiết Hà Nội, Giờ Vàng và các điểm ngắm Hồ Tây.',
    },
    {
      id: 'cafe',
      labelEn: '2. Hanoi Cafes',
      labelVi: '2. Quán Cà Phê',
      icon: <Coffee className="w-3.5 h-3.5" />,
      guideEn: 'Explore curated Hanoi lakeside cafes and culinary pairings ranked by distance and mood.',
      guideVi: 'Khám phá quán cà phê ven hồ và ẩm thực Hà Nội theo tâm trạng và khoảng cách.',
    },
    {
      id: 'photo',
      labelEn: '3. Photo Spots',
      labelVi: '3. Góc Chụp Ảnh',
      icon: <Camera className="w-3.5 h-3.5" />,
      guideEn: 'Browse Hanoi photo coordinates with lighting windows, camera settings, and outfit palettes.',
      guideVi: 'Xem các tọa độ chụp ảnh Hà Nội kèm khung giờ ánh sáng và gợi ý trang phục.',
    },
    {
      id: 'memory',
      labelEn: '4. Memory Book',
      labelVi: '4. Sách Kỷ Niệm',
      icon: <BookOpen className="w-3.5 h-3.5" />,
      guideEn: 'Preview Memory Book chapters and launch the interactive Memory Of The Past flipbook.',
      guideVi: 'Xem trước các chương Ký Ức Ngày Qua và mở sách ảnh lật trang tương tác.',
    },
    {
      id: 'gift',
      labelEn: '5. Birthday Gift',
      labelVi: '5. Quà Sinh Nhật',
      icon: <Gift className="w-3.5 h-3.5" />,
      guideEn: 'Open the Birthday Gift corner to celebrate with candles, confetti, and the special sunset melody.',
      guideVi: 'Mở góc Quà Sinh Nhật Bí Mật để thổi nến, ngắm pháo hoa và nghe bản nhạc kỷ niệm.',
    },
  ];

  const currentTasteMatch = TASTE_MATCHES[selectedCafeMood] || TASTE_MATCHES['sunset'];

  return (
    <HoverGuideProvider
      className={`theme-${theme} ${lang === 'vi' ? 'font-mode-vi' : 'font-mode-en'} h-screen w-screen overflow-hidden flex flex-col select-none transition-colors duration-300`}
    >
      {/* TOP COMPACT HUD BAR */}
      <header
        className={`min-h-[52px] shrink-0 border-b px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2 ${
          isGolden ? 'border-[#ded3c1] bg-[#ffffff]/95' : 'border-[#1e293b] bg-[#090d16]/95'
        }`}
      >
        {/* Brand Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-[#c25e2e] text-white flex items-center justify-center shadow-xs">
            <Sunset className="w-4 h-4" />
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="font-serif-title font-bold text-sm tracking-tight">
              {lang === 'vi' ? 'Kokoro Hoàng Hôn' : 'Kokoro Sunset Tour'}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider opacity-65">
              Hanoi Golden Hour HUD
            </div>
          </div>
        </div>

        {/* 5 Mode Tabs */}
        <nav className="flex items-center gap-1 overflow-hidden">
          {modeTabs.map((t) => {
            const active = mode === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleModeChange(t.id)}
                data-guide={lang === 'vi' ? t.guideVi : t.guideEn}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap border ${
                  active
                    ? 'bg-[#c25e2e] text-white border-[#c25e2e] shadow-xs'
                    : isGolden
                      ? 'bg-[#f4ede1] hover:bg-[#ebdcc9] text-[#3b2c22] border-[#ded3c1]'
                      : 'bg-[#1e293b] hover:bg-[#334155] text-[#cbd5e1] border-[#334155]'
                }`}
              >
                {t.icon}
                <span className="hidden md:inline">{lang === 'vi' ? t.labelVi : t.labelEn}</span>
                <span className="md:hidden">{t.labelEn.split('.')[0]}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: EN/VI, Theme, Help, Fullscreen */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'))}
            data-guide={
              lang === 'vi'
                ? 'Switch the entire interface and Kokoro voice narration to English.'
                : 'Chuyển toàn bộ giao diện và giọng đọc Kokoro sang tiếng Việt.'
            }
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              isGolden
                ? 'bg-[#f4ede1] hover:bg-[#ebdcc9] border-[#ded3c1] text-[#1a130e]'
                : 'bg-[#1e293b] hover:bg-[#334155] border-[#334155] text-[#f8fafc]'
            }`}
          >
            {lang === 'vi' ? 'VI / EN' : 'EN / VI'}
          </button>

          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'golden' ? 'twilight' : 'golden'))}
            data-guide={
              isGolden
                ? 'Switch to Twilight Night palette for cool starlight contrast.'
                : 'Switch to Golden Hour parchment palette for warm sunset tones.'
            }
            className={`p-1.5 rounded-xl border transition cursor-pointer ${
              isGolden
                ? 'bg-[#f4ede1] hover:bg-[#ebdcc9] border-[#ded3c1] text-[#c25e2e]'
                : 'bg-[#1e293b] hover:bg-[#334155] border-[#334155] text-[#38bdf8]'
            }`}
            aria-label="Toggle Golden or Twilight theme palette"
          >
            {isGolden ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setIsHelpOpen(true)}
            data-guide={
              lang === 'vi'
                ? 'Mở bảng hướng dẫn chi tiết các tính năng của Kokoro Hanoi Sunset.'
                : 'Open the field guide explaining all Hanoi Sunset Navigator features.'
            }
            className={`p-1.5 rounded-xl border transition cursor-pointer ${
              isGolden
                ? 'bg-[#f4ede1] hover:bg-[#ebdcc9] border-[#ded3c1] text-[#524338]'
                : 'bg-[#1e293b] hover:bg-[#334155] border-[#334155] text-[#cbd5e1]'
            }`}
            aria-label="Open feature guide modal"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            data-guide={
              isFullscreen
                ? 'Exit fullscreen mode and return to normal window framing.'
                : 'Expand the Hanoi Sunset HUD to fill your entire screen.'
            }
            data-guide-key="[F11]"
            className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 transition cursor-pointer ${
              isGolden
                ? 'bg-[#f4ede1] hover:bg-[#ebdcc9] border-[#ded3c1] text-[#1a130e]'
                : 'bg-[#1e293b] hover:bg-[#334155] border-[#334155] text-[#f8fafc]'
            }`}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden xl:inline">{isFullscreen ? 'Window' : 'Fullscreen'}</span>
          </button>
        </div>
      </header>

      {/* MAIN 16:9 STAGE: 40% LEFT / 60% RIGHT (Zero-Scrollbar) */}
      <main
        className="flex-1 min-h-0 overflow-hidden p-2.5 sm:p-3 grid gap-2.5 sm:gap-3 grid-cols-1 md:grid-cols-[40fr_60fr]"
      >
        {/* LEFT 40%: KOKORO CONTEXT-AWARE STICK-FIGURE LIVE STAGE */}
        <section className="min-h-0 h-full overflow-hidden">
          <KokoroStage
            scene={kokoroScene}
            mood={kokoroMood}
            lang={lang}
            theme={theme}
            spotTitle={activeSpotTitle}
            karaoke={karaoke}
            onListen={handleListenStage}
            onStop={stopSpeaking}
            isMusicPlaying={isMusicPlaying}
            onToggleMusic={() => {
              moodAudioEngine.toggle();
            }}
          />
        </section>

        {/* RIGHT 60%: BENTO BOX + CAROUSEL (< Prev / 1 / N / Next >) */}
        <section className="min-h-0 h-full overflow-hidden flex flex-col gap-2.5">
          {/* BENTO ROW 1: MODE TELEMETRY & QUICK CONTROLS */}
          <div className={`rounded-2xl border p-2.5 sm:p-3 shrink-0 ${cardCls}`}>
            {mode === 'sunset' && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`p-1 rounded-xl border ${subCardCls}`}>
                    <SketchbookWeatherIcon
                      weatherCode={weather.weatherCode}
                      isDay={weather.isDay}
                      size="xs"
                      theme={theme}
                      interactive={false}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-serif-title font-bold">{weather.temperature}°C</span>
                      <span className="text-xs font-semibold text-[#c25e2e] truncate">
                        {weather.goldenHourStart} – {weather.goldenHourEnd}
                      </span>
                    </div>
                    <p className="text-xs opacity-75 truncate">
                      {weather.locationName} • {lang === 'vi' ? weather.weatherDescriptionVi : weather.weatherDescriptionEn}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={weather.isUserLocation ? refreshWeather : requestUserLocation}
                    data-guide={
                      lang === 'vi'
                        ? 'Cập nhật tọa độ GPS thực tế để đo khoảng cách chính xác đến các điểm Hồ Tây.'
                        : 'Use your live GPS coordinates to calculate exact distances to West Lake sunset spots.'
                    }
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1 cursor-pointer ${subCardCls}`}
                  >
                    <LocateFixed className="w-3.5 h-3.5 text-[#c25e2e]" />
                    <span>{weather.isUserLocation ? 'GPS Live' : 'GPS'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleGenerateSunsetPlan}
                    disabled={isAiLoading}
                    data-guide={
                      lang === 'vi'
                        ? 'Nhờ Gemini AI tạo chiến lược ngắm hoàng hôn thời gian thực theo thời tiết hiện tại.'
                        : 'Ask Gemini AI to compute a real-time sunset plan using live sky and GPS telemetry.'
                    }
                    className="px-3 py-1.5 rounded-xl bg-[#c25e2e] hover:bg-[#d96e3b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Zap className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : ''}`} />
                    <span>{lang === 'vi' ? 'Chiến Lược AI' : 'AI Plan'}</span>
                  </button>
                </div>
              </div>
            )}

            {mode === 'cafe' && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { id: 'sunset', icon: '🌅', vi: 'Chiều tà', en: 'Sunset' },
                    { id: 'rain', icon: '🌧️', vi: 'Ngắm mưa', en: 'Rainy' },
                    { id: 'reading', icon: '📖', vi: 'Đọc sách', en: 'Reading' },
                    { id: 'friends', icon: '👭', vi: 'Bạn thân', en: 'Bestie' },
                    { id: 'healing', icon: '🌿', vi: 'Chữa lành', en: 'Healing' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedCafeMood(m.id)}
                      data-guide={
                        lang === 'vi'
                          ? `Chọn tâm trạng ${m.vi} để xem thức uống và món ăn kèm gợi ý.`
                          : `Select the ${m.en} mood to preview matched drinks and snacks.`
                      }
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer transition ${
                        selectedCafeMood === m.id
                          ? 'bg-[#c25e2e] text-white border-[#c25e2e]'
                          : subCardCls
                      }`}
                    >
                      {m.icon} {lang === 'vi' ? m.vi : m.en}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleGenerateTasteMatch}
                  disabled={isAiLoading}
                  data-guide={
                    lang === 'vi'
                      ? 'Nhờ Gemini AI ghép vị đồ uống và chỗ ngồi ban công phù hợp nhất chiều nay.'
                      : 'Ask Gemini AI for a real-time drink pairing and breezy Hanoi balcony recommendation.'
                  }
                  className="px-3 py-1.5 rounded-xl bg-[#c25e2e] hover:bg-[#d96e3b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Zap className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : ''}`} />
                  <span>{lang === 'vi' ? 'Ghép Vị AI' : 'AI Taste'}</span>
                </button>
              </div>
            )}

            {mode === 'photo' && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { id: 'all', vi: 'Tất Cả', en: 'All Hanoi' },
                    { id: 'Tây Hồ', vi: 'Tây Hồ', en: 'Tay Ho' },
                    { id: 'Hoàn Kiếm', vi: 'Hoàn Kiếm', en: 'Hoan Kiem' },
                    { id: 'Ba Đình', vi: 'Ba Đình', en: 'Ba Dinh' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setSelectedDistrict(d.id);
                        setCarouselIndex(0);
                      }}
                      data-guide={
                        lang === 'vi'
                          ? `Lọc các tọa độ chụp ảnh thuộc khu vực ${d.vi}.`
                          : `Filter Hanoi photo spots to the ${d.en} district.`
                      }
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer transition ${
                        selectedDistrict === d.id
                          ? 'bg-[#c25e2e] text-white border-[#c25e2e]'
                          : subCardCls
                      }`}
                    >
                      {lang === 'vi' ? d.vi : d.en}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleGeneratePhotoSpot}
                  disabled={isAiLoading}
                  data-guide={
                    lang === 'vi'
                      ? 'Nhờ Gemini AI gợi ý góc chụp và bảng màu trang phục đẹp nhất giờ vàng.'
                      : 'Ask Gemini AI to suggest a golden hour photo angle and matching outfit palette.'
                  }
                  className="px-3 py-1.5 rounded-xl bg-[#c25e2e] hover:bg-[#d96e3b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isAiLoading ? 'animate-spin' : ''}`} />
                  <span>{lang === 'vi' ? 'Gợi Ý Góc Chụp' : 'AI Spot'}</span>
                </button>
              </div>
            )}

            {mode === 'memory' && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <BookOpen className="w-4 h-4 text-[#c25e2e] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-serif-title font-bold truncate">
                      {lang === 'vi' ? 'Ký Ức Ngày Qua • Sách Ảnh Tương Tác' : 'Memory Of The Past • Interactive Flipbook'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMemoryBookOpen(true)}
                  data-guide={
                    lang === 'vi'
                      ? 'Mở sách ảnh lật trang toàn màn hình để xem trọn bộ kỷ niệm.'
                      : 'Launch the full interactive Memory Of The Past flipbook modal.'
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-[#c25e2e] hover:bg-[#d96e3b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{lang === 'vi' ? 'Mở Sách Lật Trang' : 'Open Flipbook'}</span>
                </button>
              </div>
            )}

            {mode === 'gift' && (
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Gift className="w-4 h-4 text-[#c25e2e] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-serif-title font-bold truncate">
                      {lang === 'vi' ? 'Hộp Quà Sinh Nhật Bí Mật' : 'Secret Birthday Surprise Gift'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsGiftModalOpen(true)}
                  data-guide={
                    lang === 'vi'
                      ? 'Mở hộp quà sinh nhật bí mật với nến, pháo hoa và giai điệu đặc biệt.'
                      : 'Open the Secret Birthday Gift modal with interactive candles, confetti, and video.'
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-[#c25e2e] hover:bg-[#d96e3b] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>{lang === 'vi' ? 'Mở Hộp Quà' : 'Open Gift'}</span>
                </button>
              </div>
            )}
          </div>

          {/* BENTO ROW 2: SINGLE-CARD CAROUSEL (< Prev / 1 / N / Next >) */}
          <div className={`flex-1 min-h-0 rounded-2xl border p-3 sm:p-4 flex flex-col justify-between gap-2.5 overflow-hidden ${cardCls}`}>
            {/* Carousel Header & Pagination Controls */}
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xl shrink-0">
                  {mode === 'sunset' && currentSunsetSpot?.iconEmoji}
                  {mode === 'cafe' && currentFoodSpot?.iconEmoji}
                  {mode === 'photo' && currentPhotoSpot?.iconEmoji}
                  {mode === 'memory' && currentMemory.emoji}
                  {mode === 'gift' && currentGift.emoji}
                </span>
                <div className="min-w-0">
                  <h2 className="font-serif-title font-bold text-base sm:text-lg truncate">
                    {activeSpotTitle}
                  </h2>
                  <div className="flex items-center gap-2 text-xs opacity-75 flex-wrap">
                    {mode === 'sunset' && currentSunsetSpot && (
                      <>
                        <span>{currentSunsetSpot.district}</span>
                        {currentSunsetSpot.distanceKm !== undefined && (
                          <span className="inline-flex items-center gap-1 text-[#c25e2e] font-semibold">
                            <Navigation className="w-3 h-3" />
                            {formatDistanceKm(currentSunsetSpot.distanceKm, lang)} (~{estimateTravelMinutes(currentSunsetSpot.distanceKm, 'bike')}m)
                          </span>
                        )}
                        {currentSunsetSpot.popularityScore && (
                          <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
                            <Flame className="w-3 h-3 fill-current" />
                            {currentSunsetSpot.popularityScore}★
                          </span>
                        )}
                      </>
                    )}
                    {mode === 'cafe' && currentFoodSpot && (
                      <>
                        <span>{lang === 'vi' ? currentFoodSpot.category : currentFoodSpot.categoryEn}</span>
                        <span>• {currentFoodSpot.priceRange}</span>
                        {currentFoodSpot.distanceKm !== undefined && (
                          <span className="text-[#c25e2e] font-semibold">
                            {formatDistanceKm(currentFoodSpot.distanceKm, lang)}
                          </span>
                        )}
                      </>
                    )}
                    {mode === 'photo' && currentPhotoSpot && (
                      <>
                        <span>{lang === 'vi' ? currentPhotoSpot.district : currentPhotoSpot.districtEn}</span>
                        <span>• {lang === 'vi' ? currentPhotoSpot.bestLighting : currentPhotoSpot.bestLightingEn}</span>
                      </>
                    )}
                    {mode === 'memory' && (
                      <span>{lang === 'vi' ? currentMemory.chapterVi : currentMemory.chapterEn}</span>
                    )}
                    {mode === 'gift' && (
                      <span>{lang === 'vi' ? currentGift.tagVi : currentGift.tagEn}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* < Prev | 1 / N | Next > */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentListLength <= 1}
                  data-guide={
                    lang === 'vi'
                      ? 'Chuyển về thẻ địa điểm hoặc nội dung trước đó trong danh sách.'
                      : 'Show the previous Hanoi spot or highlight card in this carousel.'
                  }
                  className={`p-1.5 rounded-xl border cursor-pointer disabled:opacity-40 transition ${subCardCls}`}
                  aria-label="Previous card"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-mono text-xs font-bold px-2 min-w-[46px] text-center">
                  {currentListLength > 0 ? `${safeIdx + 1} / ${currentListLength}` : '0 / 0'}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={currentListLength <= 1}
                  data-guide={
                    lang === 'vi'
                      ? 'Chuyển sang thẻ địa điểm hoặc nội dung tiếp theo trong danh sách.'
                      : 'Advance to the next Hanoi spot or highlight card in this carousel.'
                  }
                  className={`p-1.5 rounded-xl border cursor-pointer disabled:opacity-40 transition ${subCardCls}`}
                  aria-label="Next card"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Carousel Body — Concise, Zero-Scrollbar */}
            <div className="flex-1 min-h-0 flex flex-col justify-center gap-2 overflow-hidden">
              {mode === 'sunset' && currentSunsetSpot && (
                <>
                  <p className="text-sm leading-relaxed line-clamp-3">
                    {lang === 'vi' ? currentSunsetSpot.description : currentSunsetSpot.descriptionEn}
                  </p>
                  <div className={`p-2.5 rounded-xl border text-xs grid grid-cols-1 sm:grid-cols-2 gap-2 ${subCardCls}`}>
                    <div className="truncate">
                      <strong className="text-[#c25e2e]">{lang === 'vi' ? 'Giờ đẹp: ' : 'Best Time: '}</strong>
                      {currentSunsetSpot.bestTime}
                    </div>
                    <div className="truncate">
                      <strong className="text-[#c25e2e]">{lang === 'vi' ? 'Mẹo ảnh: ' : 'Photo Tip: '}</strong>
                      {lang === 'vi' ? currentSunsetSpot.photoTip : currentSunsetSpot.photoTipEn}
                    </div>
                  </div>
                </>
              )}

              {mode === 'cafe' && currentFoodSpot && (
                <>
                  <p className="text-sm leading-relaxed line-clamp-2">
                    {lang === 'vi' ? currentFoodSpot.description : currentFoodSpot.descriptionEn}
                  </p>
                  <div className={`p-2.5 rounded-xl border text-xs grid grid-cols-1 sm:grid-cols-2 gap-2 ${subCardCls}`}>
                    <div className="flex items-center gap-1.5 truncate">
                      <Utensils className="w-3.5 h-3.5 text-[#c25e2e] shrink-0" />
                      <span className="truncate">
                        <strong>{lang === 'vi' ? 'Món tủ: ' : 'Signature: '}</strong>
                        {lang === 'vi' ? currentFoodSpot.signatureDish : currentFoodSpot.signatureDishEn}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <Coffee className="w-3.5 h-3.5 text-[#c25e2e] shrink-0" />
                      <span className="truncate">
                        <strong>{lang === 'vi' ? 'Ghép vị: ' : 'Mood Drink: '}</strong>
                        {lang === 'vi' ? currentTasteMatch.beverage : currentTasteMatch.beverageEn}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {mode === 'photo' && currentPhotoSpot && (
                <>
                  <p className="text-sm leading-relaxed line-clamp-2">
                    {lang === 'vi' ? currentPhotoSpot.concept : currentPhotoSpot.conceptEn}
                  </p>
                  <div className={`p-2.5 rounded-xl border text-xs grid grid-cols-1 sm:grid-cols-2 gap-2 ${subCardCls}`}>
                    <div className="flex items-center gap-1.5 truncate">
                      <Shirt className="w-3.5 h-3.5 text-[#c25e2e] shrink-0" />
                      <span className="truncate">
                        {lang === 'vi'
                          ? `${currentPhotoSpot.outfitSuggestion.top}, ${currentPhotoSpot.outfitSuggestion.bottom}`
                          : `${currentPhotoSpot.outfitSuggestionEn.top}, ${currentPhotoSpot.outfitSuggestionEn.bottom}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <Camera className="w-3.5 h-3.5 text-[#c25e2e] shrink-0" />
                      <span className="truncate">
                        {lang === 'vi' ? currentPhotoSpot.cameraSettingsTip : currentPhotoSpot.cameraSettingsTipEn}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {mode === 'memory' && (
                <div className={`p-3 rounded-xl border text-sm leading-relaxed ${subCardCls}`}>
                  <p className="italic">{lang === 'vi' ? currentMemory.quoteVi : currentMemory.quoteEn}</p>
                </div>
              )}

              {mode === 'gift' && (
                <div className={`p-3 rounded-xl border text-sm leading-relaxed flex items-center gap-3 ${subCardCls}`}>
                  <Heart className="w-5 h-5 text-rose-500 shrink-0" />
                  <p>{lang === 'vi' ? currentGift.noteVi : currentGift.noteEn}</p>
                </div>
              )}
            </div>

            {/* Carousel Footer: Address, Copy & Google Maps */}
            {(mode === 'sunset' || mode === 'cafe' || mode === 'photo') && (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-current/10 shrink-0">
                {(() => {
                  const spot = mode === 'sunset' ? currentSunsetSpot : mode === 'cafe' ? currentFoodSpot : currentPhotoSpot;
                  if (!spot) return null;
                  const isCopied = copiedId === spot.id;
                  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.mapsQuery)}`;
                  return (
                    <>
                      <div className="flex items-center gap-1.5 text-xs opacity-80 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-[#c25e2e] shrink-0" />
                        <span className="truncate">{spot.address}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyAddress(spot.id, spot.address)}
                          data-guide={
                            lang === 'vi'
                              ? 'Sao chép nhanh địa chỉ điểm này vào bộ nhớ tạm.'
                              : 'Copy this venue address to your clipboard.'
                          }
                          className={`px-2.5 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer ${subCardCls}`}
                        >
                          {isCopied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                          <span>{isCopied ? (lang === 'vi' ? 'Đã chép' : 'Copied') : (lang === 'vi' ? 'Chép' : 'Copy')}</span>
                        </button>
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-guide={
                            lang === 'vi'
                              ? 'Mở vị trí này trên Google Maps trong tab mới để xem chỉ đường.'
                              : 'Open this location in Google Maps in a new tab for turn-by-turn directions.'
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#c25e2e] hover:bg-[#d96e3b] text-white text-xs font-semibold flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Maps</span>
                        </a>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>

          {/* BENTO ROW 3: GEMINI AI / CURATED OUTPUT & LIVE GROUNDING */}
          <div className={`rounded-2xl border p-2.5 sm:p-3 shrink-0 flex flex-col gap-1.5 ${cardCls}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-3.5 h-3.5 text-[#c25e2e] shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider truncate">
                  {mode === 'sunset' && (lang === 'vi' ? 'Chiến Lược AI Thời Gian Thực' : 'Real-Time AI Sunset Brief')}
                  {mode === 'cafe' && (lang === 'vi' ? 'Ghép Vị AI Hà Nội' : 'AI Hanoi Taste Pairing')}
                  {mode === 'photo' && (lang === 'vi' ? 'Chiến Lược Ánh Sáng AI' : 'AI Lighting & Angle Note')}
                  {mode === 'memory' && (lang === 'vi' ? 'Lời Nhắn Ký Ức' : 'Memory Note')}
                  {mode === 'gift' && (lang === 'vi' ? 'Lời Chúc Đặc Biệt' : 'Special Birthday Note')}
                </span>
                {mode === 'sunset' && isSunsetGrounded && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 font-semibold flex items-center gap-1 shrink-0">
                    <Globe className="w-2.5 h-2.5" />
                    <span>Grounded</span>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => speakBalancedText(activeAiText, lang)}
                data-guide={
                  lang === 'vi'
                    ? 'Cho Kokoro đọc to gợi ý AI này kèm phụ đề karaoke.'
                    : 'Have Kokoro read this AI recommendation aloud with karaoke subtitles.'
                }
                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer shrink-0 ${subCardCls}`}
              >
                <Volume2 className="w-3 h-3 text-[#c25e2e]" />
                <span>{lang === 'vi' ? 'Đọc AI' : 'Read'}</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm leading-snug line-clamp-2 opacity-90">
              {activeAiText}
            </p>

            {(() => {
              const sources = mode === 'sunset' ? sunsetSources : mode === 'cafe' ? tasteSources : mode === 'photo' ? photoSources : [];
              if (!sources.length) return null;
              return (
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  {sources.slice(0, 3).map((src, i) => (
                    <a
                      key={i}
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-[11px] px-2 py-0.5 rounded-md border flex items-center gap-1 truncate max-w-[180px] hover:underline ${subCardCls}`}
                    >
                      <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate">{src.title}</span>
                    </a>
                  ))}
                </div>
              );
            })()}
          </div>
        </section>
      </main>

      {/* BOTTOM BAR: DEDICATED ON-HOVER GUIDE ZONE + WATERMARK */}
      <HoverGuideBar
        defaultText={
          lang === 'vi'
            ? 'Di chuột hoặc chọn bất kỳ nút, thẻ địa điểm hay chế độ nào để xem hướng dẫn chi tiết.'
            : 'Hover or focus any mode tab, carousel control, or AI button to see exactly what it does.'
        }
        theme={theme}
        watermarkText="@2026 Developed by MrLuke1618."
      />

      {/* MODALS */}
      <SecretBirthdayGiftModal
        isOpen={isGiftModalOpen}
        onClose={() => setIsGiftModalOpen(false)}
        lang={lang}
        theme={theme}
      />

      <MemoryFlipbookModal
        isOpen={isMemoryBookOpen}
        onClose={() => setIsMemoryBookOpen(false)}
        lang={lang}
        theme={theme}
      />

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        lang={lang}
        theme={theme}
      />
    </HoverGuideProvider>
  );
}

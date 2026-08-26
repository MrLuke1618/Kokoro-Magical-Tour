import React from 'react';
import { motion } from 'motion/react';
import { Globe, Sun, Moon, HelpCircle, Sparkles, MapPin, Gift, BookOpen } from 'lucide-react';
import { Language, ThemePalette } from '../types';
import { SketchbookWeatherIcon } from './SketchbookWeatherIcon';
import { useLocationWeather } from '../hooks/useLocationWeather';

interface HeaderProps {
  lang: Language;
  setLang: (lang: Language) => void;
  onOpenHelp: () => void;
  onOpenGift?: () => void;
  onOpenMemoryBook?: () => void;
  theme: ThemePalette;
  setTheme: (theme: ThemePalette) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  lang, 
  setLang, 
  onOpenHelp, 
  theme, 
  setTheme 
}) => {
  const isGolden = theme === 'golden';
  const { weather } = useLocationWeather(lang);

  const toggleTheme = () => {
    setTheme(isGolden ? 'twilight' : 'golden');
  };

  return (
    <header className={`relative w-full border-b backdrop-blur-md sticky top-0 z-40 transition-colors duration-300 ${
      isGolden 
        ? 'border-[#ded4c3] bg-[#fbf9f4]/95 text-[#3a2e28]' 
        : 'border-[#1e2f50] bg-[#0d162b]/95 text-[#f1f5f9]'
    }`}>
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Brand & Personalized User Welcome */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div 
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-[12px] flex items-center justify-center shadow-xs font-serif font-bold text-lg sm:text-xl select-none shrink-0 transition-colors cursor-default ${
              isGolden 
                ? 'bg-[#d49b48]/15 border border-[#d49b48]/35 text-[#a66d1f]' 
                : 'bg-[#38bdf8]/20 border border-[#38bdf8]/40 text-[#7dd3fc]'
            }`}
          >
            夕
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <h1 className={`text-base sm:text-lg font-serif-title font-bold tracking-tight truncate ${
                isGolden ? 'text-[#3a2e28]' : 'text-[#f8fafc]'
              }`}>
                Hanoi Sunset
              </h1>
              <span className={`text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full font-semibold border hidden xs:inline-block ${
                isGolden 
                  ? 'bg-[#5d6e58]/15 text-[#42523d] border-[#5d6e58]/30' 
                  : 'bg-[#0284c7]/20 text-[#bae6fd] border-[#0284c7]/40'
              }`}>
                Ghibli Edition
              </span>
            </div>
            <p className={`text-[11px] sm:text-xs font-medium flex items-center gap-1 mt-0.5 truncate ${
              isGolden ? 'text-[#736357]' : 'text-[#94a3b8]'
            }`}>
              <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                isGolden ? 'bg-[#d49b48]/20' : 'bg-[#38bdf8]/20'
              }`}>
                {isGolden ? (
                  <Sun className="w-2.5 h-2.5 text-[#b07421]" />
                ) : (
                  <Moon className="w-2.5 h-2.5 text-[#38bdf8]" />
                )}
              </span>
              <span className={`truncate ${isGolden ? 'text-[#8a532a] font-semibold' : 'text-[#38bdf8] font-semibold'}`}>
                {lang === 'vi' 
                  ? (isGolden ? 'Chào Kokoro • Chiều an yên' : 'Chào Kokoro • Đêm thanh bình') 
                  : (isGolden ? 'Welcome Kokoro • Peaceful sunset' : 'Welcome Kokoro • Tranquil night')}
              </span>
            </p>
          </div>
        </div>

        {/* Right actions: Weather Pill, Theme Toggle, Help Button & Language Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Live Sketchbook Weather Pill */}
          <div 
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border shadow-2xs ${
              isGolden
                ? 'bg-[#f5ecdc]/80 border-[#ded0b8] text-[#5a4a3e]'
                : 'bg-[#15233d]/80 border-[#24375b] text-[#cbd5e1]'
            }`}
            title={lang === 'vi' ? `${weather.locationName}: ${weather.temperature}°C • ${weather.weatherDescriptionVi}` : `${weather.locationName}: ${weather.temperature}°C • ${weather.weatherDescriptionEn}`}
          >
            <SketchbookWeatherIcon 
              weatherCode={weather.weatherCode}
              isDay={weather.isDay}
              size="xs"
              theme={theme}
            />
            <span className="font-semibold text-xs">{weather.temperature}°C</span>
            <span className="opacity-60 text-[11px] max-w-[80px] truncate">
              {weather.isUserLocation ? (lang === 'vi' ? 'GPS' : 'GPS') : 'Hà Nội'}
            </span>
          </div>

          {/* Theme Palette Toggle Button */}
          <motion.button
            id="theme-palette-toggle-btn"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={toggleTheme}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer shadow-xs ${
              isGolden
                ? 'bg-[#f5ecdc] hover:bg-[#ebdcc4] text-[#4d3e33] border-[#d8caa6]'
                : 'bg-[#1a2846] hover:bg-[#23355c] text-[#e2e8f0] border-[#2e4370]'
            }`}
            title={lang === 'vi' ? 'Đổi chế độ Sáng / Tối' : 'Toggle Light / Dark mode'}
            aria-label="Toggle color palette theme"
          >
            <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center transition-transform duration-300 ${
              isGolden ? 'bg-[#d49b48]/30 rotate-0' : 'bg-[#38bdf8]/30 rotate-180'
            }`}>
              {isGolden ? (
                <Sun className="w-2.5 h-2.5 text-[#b07421]" />
              ) : (
                <Moon className="w-2.5 h-2.5 text-[#38bdf8]" />
              )}
            </span>
            <span className="hidden sm:inline text-xs font-medium">
              {isGolden 
                ? (lang === 'vi' ? 'Sáng' : 'Light') 
                : (lang === 'vi' ? 'Tối' : 'Dark')}
            </span>
          </motion.button>

          {/* Global Help Button */}
          <motion.button 
            id="global-help-btn"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={onOpenHelp}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer shadow-xs ${
              isGolden
                ? 'bg-[#efe5d2] hover:bg-[#e4d6bf] text-[#4d3e33] border-[#d8caa6]'
                : 'bg-[#152442] hover:bg-[#1e325a] text-[#e2e8f0] border-[#293d69]'
            }`}
            title={lang === 'vi' ? 'Hướng dẫn' : 'Guide'}
          >
            <HelpCircle className="w-3.5 h-3.5 text-[#c25e2e]" />
            <span className="hidden sm:inline text-xs">{lang === 'vi' ? 'Hướng Dẫn' : 'Guide'}</span>
          </motion.button>

          {/* Prominent Language Switcher */}
          <motion.button
            id="language-toggle-btn"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full transition-colors text-xs font-semibold shadow-xs cursor-pointer ${
              isGolden
                ? 'bg-[#3a2e28] text-[#fdfbf7] hover:bg-[#4f3f37]'
                : 'bg-[#2563eb] text-[#ffffff] hover:bg-[#1d4ed8]'
            }`}
            aria-label="Toggle language between Vietnamese and English"
          >
            <Globe className="w-3.5 h-3.5 text-[#fef08a]" />
            <span className="text-xs">{lang === 'vi' ? 'VI' : 'EN'}</span>
          </motion.button>
        </div>
      </div>
    </header>
  );
};

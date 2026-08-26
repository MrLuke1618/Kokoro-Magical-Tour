/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Language, ThemePalette } from './types';
import { Header } from './components/Header';
import { TabSunsetPlanner } from './components/TabSunsetPlanner';
import { Footer } from './components/Footer';
import { HelpModal } from './components/HelpModal';
import { FloatingMoodPlayerBar } from './components/FloatingMoodPlayerBar';
import { SecretBirthdayGiftModal } from './components/SecretBirthdayGiftModal';
import { MemoryFlipbookModal } from './components/MemoryFlipbookModal';

const THEME_STORAGE_KEY = 'hanoi_sunset_theme_pref';
const LANG_STORAGE_KEY = 'hanoi_sunset_lang_pref';

export default function App() {
  // Persistent language preference: load from localStorage if set, default to 'vi'
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'vi' || saved === 'en') return saved;
    } catch {
      // localStorage not accessible
    }
    return 'vi';
  });

  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [isMemoryBookOpen, setIsMemoryBookOpen] = useState(false);

  // Persistent theme preference: load from localStorage if set;
  // fallback to time-of-day: Daytime (6-18) -> 'golden', Nighttime -> 'twilight'
  const [theme, setTheme] = useState<ThemePalette>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'golden' || saved === 'twilight') return saved;
    } catch {
      // localStorage not accessible
    }
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18 ? 'golden' : 'twilight';
  });

  // Sync language with HTML document and localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = lang;
  }, [lang]);

  // Sync theme with localStorage
  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  return (
    <div className={`theme-${theme} ${lang === 'vi' ? 'font-mode-vi' : 'font-mode-en'} min-h-screen flex flex-col selection:bg-[#d49b48]/30 selection:text-[#3a2e28] transition-colors duration-300`}>
      {/* Top Header & Language Toggle & Theme Palette Switcher & Help */}
      <Header 
        lang={lang} 
        setLang={setLang} 
        onOpenHelp={() => setIsHelpOpen(true)} 
        onOpenGift={() => setIsGiftModalOpen(true)}
        onOpenMemoryBook={() => setIsMemoryBookOpen(true)}
        theme={theme} 
        setTheme={setTheme} 
      />

      {/* Main Single-Feature Hub: Hanoi Sunset & Golden Hour Navigator */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-12">
        <TabSunsetPlanner 
          lang={lang} 
          theme={theme} 
          onOpenGift={() => setIsGiftModalOpen(true)} 
          onOpenMemoryBook={() => setIsMemoryBookOpen(true)}
        />
      </main>

      {/* App Footer */}
      <Footer lang={lang} theme={theme} />

      {/* Floating Mood Soundscape Quick Player */}
      <FloatingMoodPlayerBar 
        lang={lang} 
        theme={theme} 
        onScrollToPlayer={() => {
          const el = document.getElementById('mood-music-player-section');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }} 
      />

      {/* Secret Birthday Surprise Gift Modal */}
      <SecretBirthdayGiftModal
        isOpen={isGiftModalOpen}
        onClose={() => setIsGiftModalOpen(false)}
        lang={lang}
        theme={theme}
      />

      {/* Memory Of The Past Interactive Flipbook Modal */}
      <MemoryFlipbookModal
        isOpen={isMemoryBookOpen}
        onClose={() => setIsMemoryBookOpen(false)}
        lang={lang}
        theme={theme}
      />

      {/* Help Guide Modal */}
      <HelpModal 
        isOpen={isHelpOpen} 
        onClose={() => setIsHelpOpen(false)} 
        lang={lang} 
        theme={theme}
      />
    </div>
  );
}



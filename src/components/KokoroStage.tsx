import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Volume2, Square, Sparkles, Music } from 'lucide-react';
import { Language, ThemePalette } from '../types';

export type KokoroScene = 'sunset' | 'cafe' | 'photo' | 'deal' | 'memory' | 'music';
export type KokoroMood = 'idle' | 'speaking' | 'loading' | 'correct' | 'celebrate';

export interface KaraokeWordItem {
  text: string;
  globalIdx: number;
}

export type KaraokePage = [KaraokeWordItem[], KaraokeWordItem[]];

/**
 * Clean spoken/subtitle text (no hyphens, em-dashes, or en-dashes per Studio Constitution)
 */
export function sanitizeSpokenText(raw: string): string {
  return String(raw || '')
    .replace(/[\u2013\u2014-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Split spoken text into balanced 2-line karaoke pages (<= 128 chars per page)
 */
export function buildBalancedPages(allWords: string[]): KaraokePage[] {
  const pages: KaraokeWordItem[][] = [];
  const maxCharsPerPage = 120;
  let cur: KaraokeWordItem[] = [];
  let curChars = 0;

  for (let p = 0; p < allWords.length; p++) {
    const w = allWords[p];
    if (cur.length > 0 && curChars + w.length + 1 > maxCharsPerPage) {
      pages.push(cur);
      cur = [];
      curChars = 0;
    }
    cur.push({ text: w, globalIdx: p });
    curChars += w.length + 1;
  }
  if (cur.length > 0) pages.push(cur);

  return pages.map((pageWords) => {
    if (pageWords.length < 2) return [pageWords, []];
    const totalChars = pageWords.reduce((s, item) => s + item.text.length + 1, 0);
    let bestSplit = Math.ceil(pageWords.length / 2);
    let bestScore = Infinity;
    let leftChars = 0;

    for (let k = 1; k < pageWords.length; k++) {
      leftChars += pageWords[k - 1].text.length + 1;
      const rightChars = totalChars - leftChars;
      let diff = Math.abs(leftChars - rightChars);
      if (/[.!?,;:]$/.test(pageWords[k - 1].text)) diff -= 8;
      if (diff < bestScore) {
        bestScore = diff;
        bestSplit = k;
      }
    }
    return [pageWords.slice(0, bestSplit), pageWords.slice(bestSplit)];
  });
}

export interface KaraokeState {
  isSpeaking: boolean;
  pages: KaraokePage[];
  activePageIdx: number;
  activeWordIdx: number;
}

const EMPTY_KARAOKE: KaraokeState = {
  isSpeaking: false,
  pages: [],
  activePageIdx: 0,
  activeWordIdx: -1,
};

/**
 * Hook that provides `speakBalancedText(text, lang)` with word-by-word gold karaoke tracking
 * and deterministic watchdog cleanup.
 */
export function useKokoroSpeech() {
  const [karaoke, setKaraoke] = useState<KaraokeState>(EMPTY_KARAOKE);
  const timerRef = useRef<number | null>(null);
  const watchdogRef = useRef<number | null>(null);

  const stopSpeaking = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (watchdogRef.current !== null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    setKaraoke(EMPTY_KARAOKE);
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, [stopSpeaking]);

  const speakBalancedText = useCallback(
    (text: string, lang: Language, rate = 0.96): boolean => {
      stopSpeaking();
      const clean = sanitizeSpokenText(text);
      if (!clean) return false;

      const words = clean.split(' ');
      const pages = buildBalancedPages(words);

      const findPageForWord = (idx: number): number => {
        for (let pIdx = 0; pIdx < pages.length; pIdx++) {
          const [l1, l2] = pages[pIdx];
          const first = l1[0] ? l1[0].globalIdx : -1;
          const last = l2.length
            ? l2[l2.length - 1].globalIdx
            : l1.length
              ? l1[l1.length - 1].globalIdx
              : -1;
          if (idx >= first && idx <= last) return pIdx;
        }
        return 0;
      };

      setKaraoke({
        isSpeaking: true,
        pages,
        activePageIdx: 0,
        activeWordIdx: 0,
      });

      const wordOffsets: number[] = [];
      let pos = 0;
      for (let i = 0; i < words.length; i++) {
        wordOffsets.push(pos);
        pos += words[i].length + 1;
      }

      const stepMs = Math.max(210, Math.round(350 / rate));
      let boundaryFired = false;
      let fallbackIdx = 0;

      timerRef.current = window.setInterval(() => {
        if (boundaryFired) return;
        fallbackIdx = Math.min(words.length - 1, fallbackIdx + 1);
        setKaraoke((prev) =>
          prev.isSpeaking
            ? {
                ...prev,
                activeWordIdx: fallbackIdx,
                activePageIdx: findPageForWord(fallbackIdx),
              }
            : prev,
        );
      }, stepMs);

      watchdogRef.current = window.setTimeout(
        () => {
          stopSpeaking();
        },
        Math.max(4000, words.length * stepMs + 2500),
      );

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          const utter = new SpeechSynthesisUtterance(clean);
          const targetLang = lang === 'vi' ? 'vi-VN' : 'en-US';
          utter.lang = targetLang;
          utter.rate = rate;

          const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
          const prefix = targetLang.slice(0, 2).toLowerCase();
          const matched = voices.find((v) => (v.lang || '').toLowerCase().startsWith(prefix));
          if (matched) utter.voice = matched;

          utter.onboundary = (ev) => {
            if (typeof ev.charIndex !== 'number') return;
            boundaryFired = true;
            let wIdx = 0;
            for (let k = 0; k < wordOffsets.length; k++) {
              if (ev.charIndex >= wordOffsets[k]) wIdx = k;
            }
            setKaraoke((prev) =>
              prev.isSpeaking
                ? {
                    ...prev,
                    activeWordIdx: wIdx,
                    activePageIdx: findPageForWord(wIdx),
                  }
                : prev,
            );
          };

          utter.onend = () => stopSpeaking();
          utter.onerror = () => stopSpeaking();
          window.speechSynthesis.speak(utter);
          return true;
        } catch {
          // Fallback subtitle-only timer continues cleanly
          return false;
        }
      }

      return true;
    },
    [stopSpeaking],
  );

  return { karaoke, speakBalancedText, stopSpeaking };
}

/**
 * Kokoro Stick-Figure Renderer with full female hair crown & side-locks
 */
function renderHero(
  x: number,
  y: number,
  accent: string,
  propEl: React.ReactNode = null,
) {
  return (
    <g transform={`translate(${x},${y})`}>
      <g className="kokoro-actor">
        {/* Ground shadow */}
        <ellipse cx="0" cy="30" rx="12" ry="3.5" fill="rgba(0,0,0,0.45)" />
        {/* Back Hair Crown & Long Silhouette */}
        <circle cx="0" cy="-15.5" r="8.4" fill="#1E1B4B" />
        <path
          d="M-8.5,-16 Q-12.5,-4 -10.5,8 Q-5.5,12 -3,6 L3,6 Q5.5,12 10.5,8 Q12.5,-4 8.5,-16 Z"
          fill="#1E1B4B"
        />
        {/* Legs */}
        <line x1="0" y1="10" x2="-6" y2="28" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
        <line x1="0" y1="10" x2="6" y2="28" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
        {/* Female Tunic / Dress */}
        <polygon points="-4.5,-5 4.5,-5 9,12 -9,12" fill={accent} />
        {/* Arms */}
        <line x1="0" y1="0" x2="-11" y2="9" stroke="#FDE68A" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="0" y1="0" x2="11" y2="7" stroke="#FDE68A" strokeWidth="2.6" strokeLinecap="round" />
        {/* Head */}
        <circle cx="0" cy="-14" r="7" fill="#FDE68A" />
        {/* Eyes */}
        <circle cx="-2.1" cy="-14" r="1.15" fill="#0F172A" />
        <circle cx="2.6" cy="-14" r="1.15" fill="#0F172A" />
        {/* Front Hair Crown & Side-Locks */}
        <path
          d="M-7.8,-15 Q-7.8,-23.2 0,-23.2 Q7.8,-23.2 7.8,-15 Q3.5,-18.5 0,-15.5 Q-3.5,-18.5 -7.8,-15 Z"
          fill="#1E1B4B"
        />
        <path
          d="M-7.2,-14 Q-9.2,-6 -7.2,1.2 M7.2,-14 Q9.2,-6 7.2,1.2"
          stroke="#1E1B4B"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
        />
        {/* Rosy Cheeks */}
        <circle cx="-3.3" cy="-11.8" r="1.2" fill="#F472B6" opacity="0.6" />
        <circle cx="4.2" cy="-11.8" r="1.2" fill="#F472B6" opacity="0.6" />
        {propEl}
      </g>
    </g>
  );
}

/**
 * State-reactive Mood Overlay for Kokoro Stage
 */
function renderMoodOverlay(mood: KokoroMood, cx: number, cy: number, accent: string) {
  if (mood === 'speaking') {
    return (
      <g className="kokoro-wave">
        <circle cx={cx} cy={cy} r="30" fill="none" stroke={accent} strokeWidth="2" opacity="0.72" />
        <circle
          cx={cx}
          cy={cy}
          r="44"
          fill="none"
          stroke={accent}
          strokeWidth="1.4"
          strokeDasharray="5 4"
          opacity="0.45"
        />
      </g>
    );
  }
  if (mood === 'loading') {
    return (
      <g transform={`translate(${cx},${cy - 36})`}>
        <g className="kokoro-spin">
          <circle cx="0" cy="0" r="15" fill="none" stroke="#F472B6" strokeWidth="2" strokeDasharray="4 4" />
        </g>
        <polygon points="0,-9 2.8,-2.8 9,0 2.8,2.8 0,9 -2.8,2.8 -9,0 -2.8,-2.8" fill="#FDE047" />
      </g>
    );
  }
  if (mood === 'correct') {
    return (
      <g className="kokoro-float">
        <circle cx={cx} cy={cy - 8} r="40" fill="#34D399" opacity="0.16" />
        <polygon
          points={`${cx - 32},${cy - 36} ${cx - 28},${cy - 28} ${cx - 20},${cy - 26} ${cx - 28},${cy - 22}`}
          fill="#FDE047"
        />
        <polygon
          points={`${cx + 30},${cy - 40} ${cx + 34},${cy - 32} ${cx + 42},${cy - 30} ${cx + 34},${cy - 26}`}
          fill="#FDE047"
        />
      </g>
    );
  }
  if (mood === 'celebrate') {
    return (
      <g className="kokoro-float">
        <circle cx={cx} cy={cy - 6} r="46" fill="#FBBF24" opacity="0.14" />
        <circle cx={cx - 40} cy={cy - 42} r="3" fill="#F472B6" />
        <circle cx={cx + 42} cy={cy - 38} r="3" fill="#38BDF8" />
        <circle cx={cx - 28} cy={cy - 54} r="2.5" fill="#FDE047" />
        <circle cx={cx + 26} cy={cy - 52} r="2.5" fill="#34D399" />
      </g>
    );
  }
  // idle
  return (
    <circle
      cx={cx}
      cy={cy}
      r="36"
      fill="none"
      stroke={accent}
      strokeWidth="1"
      strokeDasharray="3 5"
      opacity="0.22"
    />
  );
}

export interface KokoroStageProps {
  scene: KokoroScene;
  mood: KokoroMood;
  lang: Language;
  theme: ThemePalette;
  spotTitle?: string;
  karaoke: KaraokeState;
  onListen: () => void;
  onStop: () => void;
  isMusicPlaying?: boolean;
  onToggleMusic?: () => void;
}

const SCENE_META: Record<KokoroScene, { badgeEn: string; badgeVi: string; accent: string }> = {
  sunset: { badgeEn: 'WEST LAKE SUNSET', badgeVi: 'HOÀNG HÔN HỒ TÂY', accent: '#F59E0B' },
  cafe: { badgeEn: 'HANOI LANTERN CAFE', badgeVi: 'CÀ PHÊ ĐÈN LỒNG', accent: '#FB923C' },
  photo: { badgeEn: 'GOLDEN VIEWFINDER', badgeVi: 'GÓC ẢNH GIỜ VÀNG', accent: '#F472B6' },
  deal: { badgeEn: 'BIRTHDAY SURPRISE', badgeVi: 'QUÀ BÍ MẬT', accent: '#A78BFA' },
  memory: { badgeEn: 'MEMORY FLIPBOOK', badgeVi: 'SÁCH KÝ ỨC', accent: '#38BDF8' },
  music: { badgeEn: 'DUSK SOUNDSCAPE', badgeVi: 'GIAI ĐIỆU CHIỀU', accent: '#34D399' },
};

export const KokoroStage: React.FC<KokoroStageProps> = ({
  scene,
  mood,
  lang,
  theme,
  spotTitle,
  karaoke,
  onListen,
  onStop,
  isMusicPlaying = false,
  onToggleMusic,
}) => {
  const isGolden = theme === 'golden';
  const meta = SCENE_META[scene];
  const heroX = 180;
  const heroY = 148;

  const activePage = karaoke.pages[karaoke.activePageIdx] || null;

  const renderSceneBackdrop = () => {
    switch (scene) {
      case 'sunset':
        return (
          <g>
            {/* Ba Vi mountain silhouette */}
            <path d="M0,152 Q70,122 140,144 Q220,118 300,142 L360,136 L360,165 L0,165 Z" fill={isGolden ? '#7C2D12' : '#1E1B4B'} opacity="0.45" />
            {/* West Lake Golden Sun */}
            <circle cx="180" cy="96" r="32" fill="#FBBF24" opacity="0.22" />
            <circle cx="180" cy="96" r="22" fill="url(#kokoroSunGrad)" />
            {/* Lake Water */}
            <rect x="0" y="162" width="360" height="78" fill={isGolden ? '#92400E' : '#0F172A'} opacity="0.55" />
            {/* Animated Ripples */}
            <g className="kokoro-ripple">
              <line x1="120" y1="178" x2="240" y2="178" stroke="#FDE047" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
              <line x1="142" y1="190" x2="218" y2="190" stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
              <line x1="158" y1="202" x2="202" y2="202" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
            </g>
            {/* Wooden Lakeside Pier */}
            <rect x="65" y="172" width="230" height="6" rx="2" fill="#451A03" opacity="0.85" />
          </g>
        );
      case 'cafe':
        return (
          <g>
            {/* Warm Cafe Awning & Hanging Lanterns */}
            <line x1="20" y1="34" x2="340" y2="34" stroke="#78350F" strokeWidth="2" />
            <g className="kokoro-float">
              <line x1="76" y1="34" x2="76" y2="52" stroke="#FDE68A" strokeWidth="1.4" />
              <ellipse cx="76" cy="64" rx="12" ry="14" fill="#FB923C" opacity="0.9" />
              <line x1="284" y1="34" x2="284" y2="52" stroke="#FDE68A" strokeWidth="1.4" />
              <ellipse cx="284" cy="64" rx="12" ry="14" fill="#F59E0B" opacity="0.9" />
            </g>
            {/* Balcony Table & Steaming Coffee Cup */}
            <rect x="224" y="156" width="54" height="6" rx="2" fill="#78350F" />
            <line x1="251" y1="162" x2="251" y2="188" stroke="#78350F" strokeWidth="4" />
            <rect x="238" y="142" width="18" height="14" rx="3" fill="#FFFBEB" stroke="#D97706" strokeWidth="1.4" />
            <path d="M256,145 Q262,145 262,150 Q262,154 256,154" fill="none" stroke="#FFFBEB" strokeWidth="1.6" />
            <g className="kokoro-steam">
              <path d="M244,138 Q241,130 245,122" fill="none" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M250,138 Q253,128 249,120" fill="none" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
            </g>
            <rect x="0" y="182" width="360" height="58" fill={isGolden ? '#451A03' : '#0F172A'} opacity="0.38" />
          </g>
        );
      case 'photo':
        return (
          <g>
            {/* Golden Viewfinder Frame Corners */}
            <path d="M36,52 L36,34 L56,34" fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M324,52 L324,34 L304,34" fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M36,184 L36,202 L56,202" fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M324,184 L324,202 L304,202" fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
            {/* Cherry / Peach Blossom Petals */}
            <g className="kokoro-float">
              <circle cx="84" cy="68" r="4" fill="#F472B6" opacity="0.85" />
              <circle cx="94" cy="76" r="3" fill="#FBCFE8" opacity="0.8" />
              <circle cx="272" cy="62" r="4" fill="#F472B6" opacity="0.85" />
              <circle cx="286" cy="84" r="3.2" fill="#FBCFE8" opacity="0.8" />
              <circle cx="118" cy="112" r="2.8" fill="#F9A8D4" opacity="0.7" />
              <circle cx="250" cy="116" r="3" fill="#F9A8D4" opacity="0.7" />
            </g>
            <rect x="0" y="180" width="360" height="60" fill={isGolden ? '#7C2D12' : '#0F172A'} opacity="0.35" />
          </g>
        );
      case 'deal':
        return (
          <g>
            {/* Night Market String of Lanterns */}
            <path d="M18,44 Q180,68 342,44" fill="none" stroke="#FDE68A" strokeWidth="1.5" opacity="0.75" />
            {[64, 120, 240, 296].map((lx, idx) => (
              <g key={lx} className="kokoro-float" style={{ animationDelay: `${idx * 0.25}s` }}>
                <circle cx={lx} cy={55 + (idx === 1 || idx === 2 ? 6 : 0)} r="9" fill={idx % 2 === 0 ? '#F472B6' : '#FBBF24'} opacity="0.9" />
              </g>
            ))}
            {/* Gift Box on Pedestal */}
            <g transform="translate(262,150)">
              <g className="kokoro-float">
              <rect x="-18" y="-12" width="36" height="26" rx="4" fill="#A78BFA" stroke="#FDE047" strokeWidth="1.6" />
              <line x1="0" y1="-12" x2="0" y2="14" stroke="#FDE047" strokeWidth="3" />
              <line x1="-18" y1="0" x2="18" y2="0" stroke="#FDE047" strokeWidth="3" />
              <circle cx="-4" cy="-15" r="4" fill="none" stroke="#FDE047" strokeWidth="2" />
              <circle cx="4" cy="-15" r="4" fill="none" stroke="#FDE047" strokeWidth="2" />
              </g>
            </g>
            <rect x="0" y="178" width="360" height="62" fill={isGolden ? '#4C1D95' : '#0F172A'} opacity="0.35" />
          </g>
        );
      case 'memory':
        return (
          <g>
            {/* Twinkling Stars */}
            <g className="kokoro-float">
              <polygon points="74,48 77,55 84,57 77,59 74,66 71,59 64,57 71,55" fill="#FDE047" opacity="0.85" />
              <polygon points="282,44 285,51 292,53 285,55 282,62 279,55 272,53 279,51" fill="#38BDF8" opacity="0.85" />
              <circle cx="118" cy="40" r="2.2" fill="#F8FAFC" opacity="0.7" />
              <circle cx="242" cy="72" r="2" fill="#FDE047" opacity="0.7" />
            </g>
            {/* Floating Open Flipbook */}
            <g transform="translate(268,142)">
              <g className="kokoro-float">
              <path d="M-24,-10 Q-12,-14 0,-8 Q12,-14 24,-10 L24,14 Q12,10 0,16 Q-12,10 -24,14 Z" fill="#FFFBEB" stroke="#38BDF8" strokeWidth="1.6" />
              <line x1="0" y1="-8" x2="0" y2="16" stroke="#94A3B8" strokeWidth="1.4" />
              </g>
            </g>
            <rect x="0" y="180" width="360" height="60" fill={isGolden ? '#1E3A8A' : '#0F172A'} opacity="0.35" />
          </g>
        );
      case 'music':
        return (
          <g>
            {/* Soundwave Equalizer Bars */}
            {[16, 28, 20, 36, 24, 32, 18, 26].map((bh, i) => (
              <rect
                key={i}
                className="kokoro-wave"
                x={240 + i * 11}
                y={168 - bh}
                width="6"
                height={bh}
                rx="3"
                fill="#34D399"
                opacity="0.75"
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
            {/* Floating Music Notes */}
            <g className="kokoro-float">
              <text x="68" y="84" fontSize="22" fill="#34D399" fontWeight="bold">♪</text>
              <text x="276" y="68" fontSize="20" fill="#FDE047" fontWeight="bold">♫</text>
            </g>
            <rect x="0" y="180" width="360" height="60" fill={isGolden ? '#064E3B' : '#0F172A'} opacity="0.35" />
          </g>
        );
    }
  };

  const renderHeroProp = () => {
    if (scene === 'photo') {
      return (
        <g transform="translate(13, 4)">
          <rect x="-5" y="-4" width="10" height="7" rx="1.5" fill="#1E293B" stroke="#FBBF24" strokeWidth="1.2" />
          <circle cx="0" cy="-0.5" r="2" fill="#38BDF8" />
        </g>
      );
    }
    if (scene === 'cafe') {
      return (
        <g transform="translate(13, 5)">
          <rect x="-4" y="-3" width="7" height="6" rx="1" fill="#FFFBEB" stroke="#D97706" strokeWidth="1" />
        </g>
      );
    }
    if (scene === 'memory') {
      return (
        <g transform="translate(13, 4)">
          <rect x="-4" y="-5" width="8" height="10" rx="1" fill="#38BDF8" stroke="#FFFBEB" strokeWidth="1" />
        </g>
      );
    }
    return null;
  };

  return (
    <div
      className={`h-full min-h-0 flex flex-col rounded-2xl border overflow-hidden transition-colors duration-300 ${
        isGolden
          ? 'border-[#ded3c1] bg-gradient-to-b from-[#291911] via-[#3b2116] to-[#1f130d] text-[#f8fafc]'
          : 'border-[#1e293b] bg-gradient-to-b from-[#090d16] via-[#111827] to-[#05070b] text-[#f8fafc]'
      }`}
    >
      {/* Top Scene Status Pill */}
      <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-white/10 shrink-0 bg-black/25">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2 h-2 rounded-full animate-pulse shrink-0"
            style={{ backgroundColor: meta.accent }}
          />
          <span className="font-mono text-[11px] font-bold uppercase tracking-wider truncate" style={{ color: meta.accent }}>
            {lang === 'vi' ? meta.badgeVi : meta.badgeEn}
          </span>
        </div>
        {spotTitle && (
          <span className="text-[11px] font-medium text-slate-300 truncate max-w-[52%]">
            {spotTitle}
          </span>
        )}
      </div>

      {/* Main SVG Stage — Centered, preserveAspectRatio="xMidYMid meet" so Kokoro is NEVER cut off */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center p-2">
        <svg
          viewBox="0 0 360 240"
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full max-h-full block"
          role="img"
          aria-label={lang === 'vi' ? 'Sân khấu hoạt hình Kokoro Hà Nội' : 'Kokoro Hanoi Sunset Stage'}
        >
          <defs>
            <linearGradient id="kokoroSkyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isGolden ? '#451A03' : '#0F172A'} />
              <stop offset="55%" stopColor={isGolden ? '#9A3412' : '#1E1B4B'} />
              <stop offset="100%" stopColor={isGolden ? '#D97706' : '#312E81'} />
            </linearGradient>
            <linearGradient id="kokoroSunGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>

          {/* Sky Backdrop */}
          <rect x="0" y="0" width="360" height="240" rx="14" fill="url(#kokoroSkyGrad)" opacity="0.92" />

          {/* Context-Aware Scene */}
          {renderSceneBackdrop()}

          {/* Mood Overlay */}
          {renderMoodOverlay(mood, heroX, heroY - 4, meta.accent)}

          {/* Kokoro Stick-Figure Character (Centered) */}
          {renderHero(heroX, heroY, meta.accent, renderHeroProp())}
        </svg>

        {/* Balanced 2-Line Karaoke Subtitle Bar (visible when speaking) */}
        {karaoke.isSpeaking && activePage && (
          <div
            aria-live="polite"
            className="absolute bottom-2.5 left-1/2 -translate-x-1/2 w-[94%] bg-[#090D16]/94 backdrop-blur-md border border-[#FBBF24] rounded-xl px-3 py-2 flex flex-col items-center gap-1 shadow-xl pointer-events-none z-20"
          >
            {activePage.map((lineWords, lineIdx) =>
              lineWords.length > 0 ? (
                <div key={lineIdx} className="kokoro-sub-line">
                  {lineWords.map((item) => (
                    <span
                      key={item.globalIdx}
                      className={`kokoro-sub-word ${item.globalIdx === karaoke.activeWordIdx ? 'active' : ''}`}
                    >
                      {item.text}
                    </span>
                  ))}
                </div>
              ) : null,
            )}
          </div>
        )}
      </div>

      {/* Compact Docked Action Row Underneath Stage */}
      <div className="px-3 py-2 border-t border-white/10 bg-black/30 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          {karaoke.isSpeaking ? (
            <button
              type="button"
              onClick={onStop}
              data-guide={
                lang === 'vi'
                  ? 'Dừng giọng đọc Kokoro và tắt phụ đề karaoke ngay lập tức.'
                  : 'Stop Kokoro voice narration and clear the karaoke subtitle bar.'
              }
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer active:scale-95"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>{lang === 'vi' ? 'Dừng' : 'Stop'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onListen}
              data-guide={
                lang === 'vi'
                  ? 'Nghe Kokoro thuyết minh gợi ý hiện tại kèm phụ đề karaoke hai dòng.'
                  : 'Have Kokoro read the current Hanoi tip aloud with balanced two-line karaoke subtitles.'
              }
              className="px-3.5 py-1.5 rounded-xl bg-[#c25e2e] hover:bg-[#d96e3b] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer active:scale-95 shadow-sm"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? '🔊 Nghe Kokoro' : '🔊 Listen'}</span>
            </button>
          )}

          {onToggleMusic && (
            <button
              type="button"
              onClick={onToggleMusic}
              data-guide={
                isMusicPlaying
                  ? lang === 'vi'
                    ? 'Tạm dừng nhạc nền hoàng hôn Hồ Tây đang phát.'
                    : 'Pause the ambient West Lake sunset soundscape.'
                  : lang === 'vi'
                    ? 'Phát nhạc nền sóng nước và đàn acoustic chiều hoàng hôn.'
                    : 'Play the ambient West Lake sunset acoustic soundscape.'
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                isMusicPlaying
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-white/10 hover:bg-white/15 border-white/15 text-slate-200'
              }`}
            >
              <Music className={`w-3.5 h-3.5 ${isMusicPlaying ? 'animate-pulse' : ''}`} />
              <span>{isMusicPlaying ? (lang === 'vi' ? 'Đang phát' : 'Music On') : (lang === 'vi' ? 'Nhạc chiều' : 'Soundscape')}</span>
            </button>
          )}
        </div>

        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
          <Sparkles className="w-3 h-3 text-[#FBBF24]" />
          <span>{mood.toUpperCase()}</span>
        </span>
      </div>
    </div>
  );
};

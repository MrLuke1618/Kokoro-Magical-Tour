import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Music, 
  Disc, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Sliders, 
  Clock, 
  Sparkles, 
  Waves, 
  CloudRain, 
  Wind, 
  Radio, 
  Bell, 
  Check, 
  ChevronDown, 
  ChevronUp,
  Flame,
  Sun
} from 'lucide-react';
import { Language, ThemePalette } from '../types';
import { moodAudioEngine, MOOD_PRESETS, MoodPreset } from '../utils/moodAudioEngine';

interface MoodSoundscapePlayerProps {
  lang: Language;
  theme?: ThemePalette;
}

export const MoodSoundscapePlayer: React.FC<MoodSoundscapePlayerProps> = ({
  lang,
  theme = 'golden'
}) => {
  const isGolden = theme === 'golden';
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeMood, setActiveMood] = useState<MoodPreset>(MOOD_PRESETS[0]);
  const [showMixer, setShowMixer] = useState(false);
  const [showTimerMenu, setShowTimerMenu] = useState(false);
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number>(0);
  const [timerCountdown, setTimerCountdown] = useState<string | null>(null);

  // Mixer Volumes State (0.0 to 1.0)
  const [masterVol, setMasterVol] = useState(0.85);
  const [melodyVol, setMelodyVol] = useState(0.8);
  const [wavesVol, setWavesVol] = useState(0.5);
  const [rainVol, setRainVol] = useState(0.0);
  const [windVol, setWindVol] = useState(0.4);
  const [vinylVol, setVinylVol] = useState(0.2);
  const [chimesVol, setChimesVol] = useState(0.3);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Sync state with audio engine
  useEffect(() => {
    const unsubscribe = moodAudioEngine.subscribe(() => {
      setIsPlaying(moodAudioEngine.getIsPlaying());
      setActiveMood(moodAudioEngine.getCurrentPreset());
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // Update volumes when active mood preset changes
  useEffect(() => {
    setMelodyVol(activeMood.defaults.melodyVol);
    setWavesVol(activeMood.defaults.wavesVol);
    setRainVol(activeMood.defaults.rainVol);
    setWindVol(activeMood.defaults.windVol);
    setVinylVol(activeMood.defaults.vinylVol);
    setChimesVol(activeMood.defaults.chimesVol);
  }, [activeMood]);

  // Sleep Timer Countdown Tick
  useEffect(() => {
    let interval: any = null;
    if (sleepTimerMinutes > 0) {
      interval = setInterval(() => {
        const remaining = moodAudioEngine.getSleepRemainingSeconds();
        if (remaining !== null && remaining > 0) {
          const mins = Math.floor(remaining / 60);
          const secs = remaining % 60;
          setTimerCountdown(`${mins}:${secs < 10 ? '0' : ''}${secs}`);
        } else {
          setTimerCountdown(null);
          setSleepTimerMinutes(0);
        }
      }, 1000);
    } else {
      setTimerCountdown(null);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [sleepTimerMinutes]);

  // Real-time Canvas Equalizer Visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      if (moodAudioEngine.analyser && isPlaying) {
        const bufferLength = moodAudioEngine.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        moodAudioEngine.analyser.getByteFrequencyData(dataArray);

        const barWidth = (width / 18) - 2;
        let x = 0;

        for (let i = 0; i < 18; i++) {
          const val = dataArray[i * 2] || 0;
          const barHeight = Math.max(3, (val / 255) * height * 0.9);

          // Warm amber / sunset gradient
          const grad = ctx.createLinearGradient(0, height, 0, height - barHeight);
          if (isGolden) {
            grad.addColorStop(0, '#d49b48');
            grad.addColorStop(1, '#99472e');
          } else {
            grad.addColorStop(0, '#38bdf8');
            grad.addColorStop(1, '#818cf8');
          }

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(x, height - barHeight, Math.max(2, barWidth), barHeight, [2, 2, 0, 0]);
          ctx.fill();

          x += barWidth + 2;
        }
      } else {
        // Idle gentle waveform
        const barWidth = (width / 18) - 2;
        let x = 0;
        ctx.fillStyle = isGolden ? 'rgba(212, 155, 72, 0.25)' : 'rgba(56, 189, 248, 0.25)';
        for (let i = 0; i < 18; i++) {
          const baseH = 4 + Math.sin(Date.now() * 0.003 + i * 0.4) * 2;
          ctx.fillRect(x, height - baseH, Math.max(2, barWidth), baseH);
          x += barWidth + 2;
        }
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, isGolden]);

  // Handle Mood Selection
  const handleSelectMood = async (preset: MoodPreset) => {
    setActiveMood(preset);
    await moodAudioEngine.selectMood(preset);
  };

  // Toggle Play / Pause
  const handleTogglePlay = async () => {
    await moodAudioEngine.toggle();
  };

  // Sleep Timer Selection
  const handleSetTimer = (minutes: number) => {
    setSleepTimerMinutes(minutes);
    moodAudioEngine.setSleepTimer(minutes);
    setShowTimerMenu(false);
  };

  return (
    <div className="parchment-card rounded-[22px] sm:rounded-[24px] p-4 sm:p-6 border border-[#ded4c3] bg-[#fcf9f2] shadow-xs space-y-5 sm:space-y-6">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 border-b border-[#ded4c3]/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-[10px] bg-[#99472e]/15 text-[#99472e] flex items-center justify-center border border-[#99472e]/30 shrink-0">
              <Music className="w-4 h-4" />
            </span>
            <h3 className="font-serif-title font-bold text-base sm:text-xl text-[#3a2e28] flex items-center gap-2 flex-wrap">
              <span>{lang === 'vi' ? 'Không Gian Âm Nhạc Theo Tâm Trạng' : 'Sunset Mood Soundscape & Music'}</span>
              <span className="text-[11px] sm:text-xs px-2.5 py-0.5 rounded-full bg-[#99472e]/15 text-[#99472e] font-bold">
                {MOOD_PRESETS.length} {lang === 'vi' ? 'Chế độ' : 'Modes'}
              </span>
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-[#736357] mt-1 leading-relaxed">
            {lang === 'vi'
              ? 'Lắng nghe những giai điệu mộc mạc và âm thanh vi khí hậu Hồ Tây thư thái theo từng cung bậc cảm xúc (Tương thích 100% điện thoại & tablet)'
              : 'Immerse in procedural acoustic melodies and West Lake ambient soundscapes tuned for your dusk moods (Mobile & Tablet ready)'}
          </p>
        </div>

        {/* Master Play Button & Controls Toolbar */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full sm:w-auto">
          {/* Sleep Timer Toggle */}
          <div className="relative flex-1 sm:flex-none">
            <button
              onClick={() => setShowTimerMenu(!showTimerMenu)}
              className={`w-full sm:w-auto min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border cursor-pointer active:scale-95 touch-manipulation ${
                sleepTimerMinutes > 0
                  ? 'bg-[#d49b48]/20 border-[#d49b48] text-[#8a532a]'
                  : 'bg-[#ebe2d0] border-[#d8caa6] text-[#635345] hover:bg-[#ded1bc]'
              }`}
              title={lang === 'vi' ? 'Hẹn giờ tắt nhạc' : 'Sleep Timer'}
            >
              <Clock className="w-3.5 h-3.5 text-[#a66d1f] shrink-0" />
              <span className="truncate">{timerCountdown || (lang === 'vi' ? 'Hẹn Giờ Tắt' : 'Timer')}</span>
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {showTimerMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-[#fdfbf7] border border-[#d8caa6] shadow-xl p-1.5 z-30 space-y-1"
                >
                  <div className="px-2.5 py-1 text-[11px] font-bold text-[#8a7566] uppercase tracking-wider border-b border-[#ebdcc5]">
                    {lang === 'vi' ? 'Tự Động Tắt Sau:' : 'Sleep Timer:'}
                  </div>
                  {[0, 15, 30, 45, 60].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => handleSetTimer(mins)}
                      className={`w-full px-2.5 py-2 rounded-lg text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer active:bg-[#ebdcc4] touch-manipulation ${
                        sleepTimerMinutes === mins
                          ? 'bg-[#d49b48]/20 text-[#8a532a]'
                          : 'text-[#4a392e] hover:bg-[#f4eee1]'
                      }`}
                    >
                      <span>
                        {mins === 0 
                          ? (lang === 'vi' ? 'Không hẹn giờ' : 'Off')
                          : `${mins} ${lang === 'vi' ? 'phút' : 'mins'}`}
                      </span>
                      {sleepTimerMinutes === mins && <Check className="w-3.5 h-3.5 text-[#d49b48]" />}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sound Mixer Panel Toggle */}
          <button
            onClick={() => setShowMixer(!showMixer)}
            className={`flex-1 sm:flex-none min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all border cursor-pointer active:scale-95 touch-manipulation ${
              showMixer
                ? 'bg-[#3a2e28] text-[#fdfbf7] border-[#3a2e28]'
                : 'bg-[#ebe2d0] border-[#d8caa6] text-[#635345] hover:bg-[#ded1bc]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-[#d49b48] shrink-0" />
            <span className="truncate">{lang === 'vi' ? 'Bộ Trộn Âm' : 'Mixer'}</span>
          </button>

          {/* Master Play / Pause Button */}
          <button
            onClick={handleTogglePlay}
            className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl bg-[#99472e] hover:bg-[#853a23] active:scale-95 text-[#fdfbf7] font-semibold text-xs flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer touch-manipulation"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 text-[#fcd34d]" />
                <span className="font-bold">{lang === 'vi' ? 'Tạm Dừng' : 'Pause'}</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 text-[#fcd34d] ml-0.5" />
                <span className="font-bold">{lang === 'vi' ? 'Bật Nhạc' : 'Play'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ACTIVE MOOD SPOTLIGHT & VINYL TURNTABLE CARD */}
      <div className={`p-4 sm:p-5 rounded-[20px] sm:rounded-[22px] border border-[#d8caa6] bg-gradient-to-r ${activeMood.bgGradient} flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-5 shadow-xs relative overflow-hidden transition-all duration-500`}>
        {/* Vinyl Disc Animation & Current Mode Info */}
        <div className="flex items-center gap-3.5 sm:gap-4 w-full md:w-auto min-w-0">
          {/* Rotating Vinyl Disc */}
          <div 
            onClick={handleTogglePlay}
            className="relative shrink-0 cursor-pointer group active:scale-95 transition-transform"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            <div 
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#1e1b18] border-2 border-[#d49b48]/60 p-1 shadow-lg flex items-center justify-center transition-transform duration-1000 ${
                isPlaying ? 'animate-spin-slow' : ''
              }`}
            >
              {/* Disc Grooves */}
              <div className="w-full h-full rounded-full border border-white/10 flex items-center justify-center relative">
                <div className="w-8 h-8 rounded-full bg-[#99472e] border-2 border-white/20 flex items-center justify-center text-sm shadow-inner">
                  <span>{activeMood.emoji}</span>
                </div>
                {/* Center hole */}
                <div className="w-2 h-2 rounded-full bg-[#1e1b18] absolute" />
              </div>
            </div>

            {/* Play/Pause Mini Badge */}
            <div
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#3a2e28] text-white flex items-center justify-center shadow-md border border-[#d49b48]"
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5 text-[#d49b48]" />
              ) : (
                <Play className="w-3.5 h-3.5 text-[#d49b48] ml-0.5" />
              )}
            </div>
          </div>

          {/* Text Title & Tagline */}
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${activeMood.badgeBg} ${activeMood.badgeText}`}>
                {activeMood.bpm} BPM • {activeMood.melodyType.toUpperCase()}
              </span>
              {isPlaying && (
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  <span>{lang === 'vi' ? 'Đang Phát' : 'Live'}</span>
                </span>
              )}
            </div>

            <h4 className="font-serif-title font-bold text-base sm:text-2xl text-[#3a2e28] truncate">
              {lang === 'vi' ? activeMood.nameVi : activeMood.nameEn}
            </h4>

            <p className="text-xs text-[#5c4a3e] max-w-md line-clamp-2 leading-relaxed">
              {lang === 'vi' ? activeMood.taglineVi : activeMood.taglineEn}
            </p>
          </div>
        </div>

        {/* Real-time Visualizer Canvas */}
        <div className="w-full md:w-48 flex flex-col items-center md:items-end gap-1.5 pt-2 md:pt-0 border-t md:border-t-0 border-[#d8caa6]/50">
          <canvas
            ref={canvasRef}
            width={180}
            height={36}
            className="w-full max-w-[200px] h-[36px] rounded-lg bg-black/5 p-1"
          />
          <div className="flex items-center gap-1.5 text-[10px] text-[#736357]">
            <Sparkles className="w-3 h-3 text-[#d49b48]" />
            <span>{lang === 'vi' ? 'Hòa âm Web Audio mộc' : 'Web Audio Harmony'}</span>
          </div>
        </div>
      </div>

      {/* MOOD PRESET GRID (6 Modes) */}
      <div className="space-y-2.5">
        <label className="text-xs font-bold text-[#8a532a] uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#d49b48]" />
          <span>{lang === 'vi' ? 'Chọn chế độ tâm trạng hoàng hôn:' : 'Select Sunset Mood Mode:'}</span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          {MOOD_PRESETS.map((preset) => {
            const isSelected = activeMood.id === preset.id;
            return (
              <motion.button
                key={preset.id}
                whileHover={{ scale: 1.012 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelectMood(preset)}
                className={`p-3.5 sm:p-4 rounded-[18px] border text-left transition-all relative overflow-hidden flex flex-col justify-between cursor-pointer touch-manipulation min-h-[104px] ${
                  isSelected
                    ? 'border-2 border-[#d49b48] bg-[#fdfbf7] shadow-md ring-2 ring-[#d49b48]/20'
                    : 'border-[#ded4c3] bg-[#faf6ed] hover:bg-[#f4efe3] active:bg-[#efe8d8] hover:border-[#c8b9a2]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xl p-1 rounded-lg bg-white/70 shadow-2xs shrink-0">
                        {preset.emoji}
                      </span>
                      <h5 className="font-serif-title font-bold text-sm text-[#3a2e28] truncate">
                        {lang === 'vi' ? preset.nameVi : preset.nameEn}
                      </h5>
                    </div>

                    {isSelected && isPlaying && (
                      <div className="flex items-center gap-0.5 shrink-0">
                        <span className="w-1 h-3 rounded-full bg-[#d49b48] animate-pulse" />
                        <span className="w-1 h-4 rounded-full bg-[#99472e] animate-pulse delay-75" />
                        <span className="w-1 h-2 rounded-full bg-[#d49b48] animate-pulse delay-150" />
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-[#6e5d50] leading-relaxed line-clamp-2">
                    {lang === 'vi' ? preset.taglineVi : preset.taglineEn}
                  </p>
                </div>

                <div className="pt-2.5 mt-2 border-t border-[#ded4c3]/60 flex items-center justify-between text-[10px] text-[#8a7566]">
                  <span className="font-mono">{preset.bpm} BPM</span>
                  <span className={`font-semibold px-2 py-0.5 rounded-md ${preset.badgeBg} ${preset.badgeText}`}>
                    {isSelected ? (isPlaying ? (lang === 'vi' ? 'Đang phát' : 'Playing') : (lang === 'vi' ? 'Đang chọn' : 'Active')) : (lang === 'vi' ? 'Nghe thử' : 'Tune in')}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* EXPANDABLE MULTI-LAYER SOUND MIXER */}
      <AnimatePresence>
        {showMixer && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28 }}
            className="overflow-hidden rounded-[20px] border border-[#d8caa6] bg-[#f8f3e8] p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#ebdcc5] pb-2.5">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#a66d1f]" />
                <h4 className="font-serif-title font-bold text-sm sm:text-base text-[#3a2e28]">
                  {lang === 'vi' ? 'Bộ Trộn Âm Thanh Vi Khí Hậu & Nhạc Cụ' : 'Ambient Soundscape & Instrument Mixer'}
                </h4>
              </div>

              <button
                onClick={() => {
                  moodAudioEngine.applyPresetVolumes(activeMood);
                  setMelodyVol(activeMood.defaults.melodyVol);
                  setWavesVol(activeMood.defaults.wavesVol);
                  setRainVol(activeMood.defaults.rainVol);
                  setWindVol(activeMood.defaults.windVol);
                  setVinylVol(activeMood.defaults.vinylVol);
                  setChimesVol(activeMood.defaults.chimesVol);
                }}
                className="text-xs font-semibold text-[#8a532a] hover:underline cursor-pointer active:opacity-70 p-1"
              >
                {lang === 'vi' ? 'Khôi phục mặc định' : 'Reset Preset'}
              </button>
            </div>

            {/* 6 Individual Sound Channels */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {/* 1. Melody / Instrument */}
              <div className="p-3.5 rounded-xl bg-[#fdfbf7] border border-[#ded4c3] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#3a2e28] flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-[#d49b48]" />
                    <span>{lang === 'vi' ? 'Giai Điệu Nhạc Cụ' : 'Melody Instrument'}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#8a7566]">{Math.round(melodyVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={melodyVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setMelodyVol(v);
                    moodAudioEngine.setLayerVolume('melody', v);
                  }}
                  className="w-full h-6 accent-[#d49b48] cursor-pointer touch-manipulation"
                />
              </div>

              {/* 2. Lake Waves */}
              <div className="p-3.5 rounded-xl bg-[#fdfbf7] border border-[#ded4c3] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#3a2e28] flex items-center gap-1.5">
                    <Waves className="w-3.5 h-3.5 text-[#3b82f6]" />
                    <span>{lang === 'vi' ? 'Sóng Nước Hồ Tây' : 'West Lake Waves'}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#8a7566]">{Math.round(wavesVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={wavesVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setWavesVol(v);
                    moodAudioEngine.setLayerVolume('waves', v);
                  }}
                  className="w-full h-6 accent-[#3b82f6] cursor-pointer touch-manipulation"
                />
              </div>

              {/* 3. Lotus Rain */}
              <div className="p-3.5 rounded-xl bg-[#fdfbf7] border border-[#ded4c3] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#3a2e28] flex items-center gap-1.5">
                    <CloudRain className="w-3.5 h-3.5 text-[#0284c7]" />
                    <span>{lang === 'vi' ? 'Mưa Rào Đầm Sen' : 'Lotus Pond Rain'}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#8a7566]">{Math.round(rainVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={rainVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setRainVol(v);
                    moodAudioEngine.setLayerVolume('rain', v);
                  }}
                  className="w-full h-6 accent-[#0284c7] cursor-pointer touch-manipulation"
                />
              </div>

              {/* 4. Lake Breeze */}
              <div className="p-3.5 rounded-xl bg-[#fdfbf7] border border-[#ded4c3] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#3a2e28] flex items-center gap-1.5">
                    <Wind className="w-3.5 h-3.5 text-[#10b981]" />
                    <span>{lang === 'vi' ? 'Gió Chiều Thổi Nhẹ' : 'Lake Breeze'}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#8a7566]">{Math.round(windVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={windVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setWindVol(v);
                    moodAudioEngine.setLayerVolume('wind', v);
                  }}
                  className="w-full h-6 accent-[#10b981] cursor-pointer touch-manipulation"
                />
              </div>

              {/* 5. Vinyl Crackle */}
              <div className="p-3.5 rounded-xl bg-[#fdfbf7] border border-[#ded4c3] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#3a2e28] flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-[#8a532a]" />
                    <span>{lang === 'vi' ? 'Đĩa Than Cổ Lo-Fi' : 'Vinyl Crackle'}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#8a7566]">{Math.round(vinylVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={vinylVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setVinylVol(v);
                    moodAudioEngine.setLayerVolume('vinyl', v);
                  }}
                  className="w-full h-6 accent-[#8a532a] cursor-pointer touch-manipulation"
                />
              </div>

              {/* 6. Zen Pagoda Chimes */}
              <div className="p-3.5 rounded-xl bg-[#fdfbf7] border border-[#ded4c3] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#3a2e28] flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-[#eab308]" />
                    <span>{lang === 'vi' ? 'Chuông Gió Chùa Trấn Quốc' : 'Pagoda Chimes'}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#8a7566]">{Math.round(chimesVol * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={chimesVol}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setChimesVol(v);
                    moodAudioEngine.setLayerVolume('chimes', v);
                  }}
                  className="w-full h-6 accent-[#eab308] cursor-pointer touch-manipulation"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

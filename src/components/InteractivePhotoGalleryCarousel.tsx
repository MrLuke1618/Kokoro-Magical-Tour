import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Camera, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Share2, 
  Sparkles, 
  MapPin, 
  Clock, 
  Palette, 
  Maximize2, 
  Trash2, 
  Check, 
  FlipHorizontal, 
  X, 
  ExternalLink,
  Navigation,
  Image as ImageIcon,
  Flame,
  Info,
  ShieldCheck,
  Smartphone
} from 'lucide-react';
import { Language, PhotoSpot, ThemePalette } from '../types';
import { PHOTO_SPOTS, SUNSET_SPOTS } from '../data/mockData';
import { formatDistanceKm, calculateDistanceKm, DEFAULT_HANOI_COORDS } from '../utils/geoDistance';

interface InteractivePhotoGalleryCarouselProps {
  lang: Language;
  theme?: ThemePalette;
  userLat?: number;
  userLng?: number;
  temperature?: number;
  sunsetTime?: string;
}

export interface CapturedMemory {
  id: string;
  dataUrl: string;
  spotName: string;
  spotNameEn: string;
  district: string;
  timestamp: string;
  filterStyle: 'warm-amber' | 'vintage-film' | 'ghibli-pastel' | 'none';
}

export const InteractivePhotoGalleryCarousel: React.FC<InteractivePhotoGalleryCarouselProps> = ({
  lang,
  theme = 'golden',
  userLat,
  userLng,
  temperature = 28,
  sunsetTime = '18:15'
}) => {
  const isGolden = theme === 'golden';
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'warm-amber' | 'vintage-film' | 'ghibli-pastel' | 'none'>('warm-amber');
  const [applyWatermark, setApplyWatermark] = useState(true);
  const [capturedMemories, setCapturedMemories] = useState<CapturedMemory[]>([]);
  const [previewMemory, setPreviewMemory] = useState<CapturedMemory | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [saveSuccessId, setSaveSuccessId] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Combine curated photo spots with scenic sunset spots for rich variety
  const allCuratedSpots: PhotoSpot[] = React.useMemo(() => {
    return PHOTO_SPOTS;
  }, []);

  const currentSpot = allCuratedSpots[currentIndex] || allCuratedSpots[0];

  // Calculate distance to current spot
  const currentDistanceKm = React.useMemo(() => {
    const lat1 = userLat ?? DEFAULT_HANOI_COORDS.lat;
    const lng1 = userLng ?? DEFAULT_HANOI_COORDS.lng;
    const lat2 = currentSpot.lat ?? DEFAULT_HANOI_COORDS.lat;
    const lng2 = currentSpot.lng ?? DEFAULT_HANOI_COORDS.lng;
    return calculateDistanceKm(lat1, lng1, lat2, lng2);
  }, [userLat, userLng, currentSpot]);

  // Next / Previous Handlers
  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev === 0 ? allCuratedSpots.length - 1 : prev - 1));
  }, [allCuratedSpots.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev === allCuratedSpots.length - 1 ? 0 : prev + 1));
  }, [allCuratedSpots.length]);

  // Load saved memories from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('hanoi_sunset_captured_memories');
      if (saved) {
        setCapturedMemories(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Failed to load memories from localStorage', e);
    }
  }, []);

  // Save memories to local storage
  const persistMemories = (newList: CapturedMemory[]) => {
    setCapturedMemories(newList);
    try {
      localStorage.setItem('hanoi_sunset_captured_memories', JSON.stringify(newList));
    } catch (e) {
      console.warn('Failed to persist memories', e);
    }
  };

  // Start live camera stream
  const startCamera = async (targetFacing: 'environment' | 'user' = facingMode) => {
    setCameraError(null);
    setCameraLoading(true);

    // Stop previous stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: targetFacing,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCameraActive(true);
      setFacingMode(targetFacing);
    } catch (err: any) {
      console.warn('Camera access issue, providing fallback file picker', err);
      setCameraError(
        lang === 'vi' 
          ? 'Không thể mở luồng camera trực tiếp (do cài đặt trình duyệt hoặc iFrame). Bạn có thể bấm "Chụp hoặc Chọn Ảnh Từ Điện Thoại" bên dưới.'
          : 'Live camera stream not accessible. You can use direct phone camera upload below.'
      );
    } finally {
      setCameraLoading(false);
    }
  };

  // Stop camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
    setCameraError(null);
  };

  // Toggle front/rear camera
  const handleToggleFacing = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    startCamera(nextFacing);
  };

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Process & Watermark canvas snapshot
  const processImageToMemory = (source: CanvasImageSource, width: number, height: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw base image
    ctx.drawImage(source, 0, 0, width, height);

    // Apply color filters
    if (activeFilter === 'warm-amber') {
      ctx.fillStyle = 'rgba(235, 150, 45, 0.16)';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(180, 80, 20, 0.08)';
      ctx.fillRect(0, 0, width, height);
    } else if (activeFilter === 'vintage-film') {
      ctx.fillStyle = 'rgba(70, 45, 20, 0.12)';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(255, 245, 220, 0.08)';
      ctx.fillRect(0, 0, width, height);
    } else if (activeFilter === 'ghibli-pastel') {
      ctx.fillStyle = 'rgba(120, 190, 220, 0.12)';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(250, 220, 180, 0.10)';
      ctx.fillRect(0, 0, width, height);
    }

    // Apply artistic stamp overlay if enabled
    if (applyWatermark) {
      const pad = Math.round(width * 0.035);
      const bannerHeight = Math.round(height * 0.13);
      
      // Bottom subtle gradient banner
      const grad = ctx.createLinearGradient(0, height - bannerHeight * 1.5, 0, height);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(20,15,10,0.82)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, height - bannerHeight * 1.5, width, bannerHeight * 1.5);

      // Frame Border Line
      ctx.strokeStyle = 'rgba(255, 235, 200, 0.4)';
      ctx.lineWidth = Math.max(1.5, width * 0.002);
      ctx.strokeRect(pad * 0.6, pad * 0.6, width - pad * 1.2, height - pad * 1.2);

      // Title & Spot Name
      const spotTitle = lang === 'vi' ? currentSpot.name : currentSpot.nameEn;
      const fontSizeTitle = Math.max(16, Math.round(width * 0.032));
      const fontSizeSub = Math.max(11, Math.round(width * 0.021));

      ctx.fillStyle = '#fff7ed';
      ctx.font = `bold ${fontSizeTitle}px 'Playfair Display', Georgia, serif`;
      ctx.fillText(spotTitle, pad, height - pad - fontSizeSub * 1.4);

      // Subtitle Info
      const timeStr = new Date().toLocaleTimeString(lang === 'vi' ? 'vi-VN' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
      const dateStr = new Date().toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });

      ctx.fillStyle = '#fcd34d';
      ctx.font = `500 ${fontSizeSub}px sans-serif`;
      const subtitleText = `HANOI GOLDEN HOUR • ${currentSpot.district} • ${temperature}°C • ${dateStr} ${timeStr}`;
      ctx.fillText(subtitleText, pad, height - pad);
    }

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const newMemory: CapturedMemory = {
      id: `photo-${Date.now()}`,
      dataUrl,
      spotName: currentSpot.name,
      spotNameEn: currentSpot.nameEn,
      district: currentSpot.district,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      filterStyle: activeFilter
    };

    const updated = [newMemory, ...capturedMemories];
    persistMemories(updated);
    setPreviewMemory(newMemory);

    // Audio click effect using Web Audio API
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.09);
    } catch (e) {
      // Audio not permitted or supported, silent fallback
    }

    // Visual Flash animation
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 240);
  };

  // Capture from live video stream
  const handleSnapLivePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    if (video.videoWidth === 0 || video.videoHeight === 0) return;
    processImageToMemory(video, video.videoWidth, video.videoHeight);
  };

  // Capture from phone camera file picker fallback
  const handleFileCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        processImageToMemory(img, img.width, img.height);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Save image to phone (download or web share)
  const handleSaveToPhone = async (memory: CapturedMemory) => {
    const cleanSpotName = (lang === 'vi' ? memory.spotName : memory.spotNameEn)
      .replace(/[^a-zA-Z0-9]/g, '_');
    const fileName = `Hanoi_Sunset_${cleanSpotName}_${Date.now()}.jpg`;

    // Attempt native Web Share API first if supported on mobile
    if (navigator.canShare && navigator.share) {
      try {
        const response = await fetch(memory.dataUrl);
        const blob = await response.blob();
        const file = new File([blob], fileName, { type: 'image/jpeg' });
        
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: lang === 'vi' ? 'Hoàng Hôn Hà Nội' : 'Hanoi Sunset Memory',
            text: lang === 'vi' ? `Kỷ niệm hoàng hôn tại ${memory.spotName}` : `Sunset memory at ${memory.spotNameEn}`
          });
          setSaveSuccessId(memory.id);
          setTimeout(() => setSaveSuccessId(null), 3000);
          return;
        }
      } catch (err) {
        console.warn('Web share failed or canceled, falling back to direct download', err);
      }
    }

    // Direct Browser Download (Saves to Photos/Downloads)
    const link = document.createElement('a');
    link.href = memory.dataUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setSaveSuccessId(memory.id);
    setTimeout(() => setSaveSuccessId(null), 3000);
  };

  // Delete captured memory
  const handleDeleteMemory = (id: string) => {
    const filtered = capturedMemories.filter((m) => m.id !== id);
    persistMemories(filtered);
    if (previewMemory?.id === id) {
      setPreviewMemory(null);
    }
  };

  return (
    <div className="parchment-card rounded-[24px] p-5 sm:p-6 border border-[#ded4c3] bg-[#fbf8f2] shadow-xs space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#ded4c3]/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-[10px] bg-[#d49b48]/20 text-[#a66d1f] flex items-center justify-center border border-[#d49b48]/30">
              <Camera className="w-4 h-4" />
            </span>
            <h3 className="font-serif-title font-bold text-lg sm:text-xl text-[#3a2e28] flex items-center gap-2">
              <span>{lang === 'vi' ? 'Toạ Độ Góc Ảnh & Chụp Ảnh Lưu Về Máy' : 'Scenic Photo Spots & Phone Camera Capture'}</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#d49b48]/20 text-[#8a532a] font-bold">
                {currentIndex + 1}/{allCuratedSpots.length}
              </span>
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-[#736357] mt-1">
            {lang === 'vi'
              ? 'Khám phá các góc chụp thơ mộng tại Hà Nội qua giao diện cuộn thẻ, bật camera điện thoại để chụp và lưu thẳng ảnh kỷ niệm về máy'
              : 'Browse curated scenic spots via carousel, capture live moments with your phone camera, and save high-res images to your device'}
          </p>
        </div>

        {/* Action Toggle Buttons */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {!isCameraActive ? (
            <button
              onClick={() => startCamera('environment')}
              disabled={cameraLoading}
              className="px-3.5 py-2 rounded-xl bg-[#3a2e28] hover:bg-[#504037] active:scale-97 text-[#fdfbf7] font-semibold text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-[#d49b48]" />
              <span>{lang === 'vi' ? 'Bật Camera Chụp Ảnh' : 'Open Sunset Camera'}</span>
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="px-3.5 py-2 rounded-xl bg-[#e5dbcb] hover:bg-[#d8ccb8] active:scale-97 text-[#52443a] font-semibold text-xs flex items-center gap-2 transition-all cursor-pointer border border-[#c8b9a2]"
            >
              <X className="w-3.5 h-3.5 text-[#99472e]" />
              <span>{lang === 'vi' ? 'Tắt Camera' : 'Close Camera'}</span>
            </button>
          )}

          {/* Direct Mobile Shutter Fallback / File Picker Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 rounded-xl bg-[#d49b48]/20 hover:bg-[#d49b48]/30 active:scale-97 text-[#8a532a] font-semibold text-xs flex items-center gap-1.5 transition-all border border-[#d49b48]/40 cursor-pointer"
            title={lang === 'vi' ? 'Mở máy ảnh mặc định trên điện thoại hoặc tải ảnh từ thư viện' : 'Open native phone camera or upload from gallery'}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{lang === 'vi' ? 'Chụp Bằng Điện Thoại' : 'Phone Camera'}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileCapture}
          />
        </div>
      </div>

      {/* CAMERA VIEWFINDER (When Active) */}
      <AnimatePresence>
        {isCameraActive && (
          <motion.div
            initial={{ opacity: 0, height: 0, scale: 0.97 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.97 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden rounded-[22px] border-2 border-[#d49b48] bg-[#1a1410] text-[#fdfbf7] p-4 sm:p-5 space-y-4 shadow-xl relative"
          >
            {/* White Camera Flash Transition Effect */}
            {isFlashing && (
              <div className="absolute inset-0 bg-white z-50 pointer-events-none animate-out fade-out duration-200" />
            )}

            <div className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                <span className="font-semibold text-amber-300">
                  {lang === 'vi' ? 'Kính Ngắm Trực Tiếp' : 'Live Sunset Viewfinder'}
                </span>
                <span className="opacity-70">
                  • {lang === 'vi' ? currentSpot.name : currentSpot.nameEn}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Switch Front/Rear Camera */}
                <button
                  onClick={handleToggleFacing}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center gap-1.5 transition-all text-[11px] cursor-pointer"
                  title={lang === 'vi' ? 'Đổi camera trước / sau' : 'Switch Camera'}
                >
                  <FlipHorizontal className="w-3.5 h-3.5 text-amber-300" />
                  <span>{facingMode === 'environment' ? (lang === 'vi' ? 'Sau' : 'Rear') : (lang === 'vi' ? 'Trước' : 'Front')}</span>
                </button>

                {/* Close Camera */}
                <button
                  onClick={stopCamera}
                  className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Video Viewport with Live Overlays */}
            <div className="relative aspect-4/3 sm:aspect-16/9 rounded-[16px] overflow-hidden bg-black flex items-center justify-center border border-amber-500/30">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
              />

              {/* Viewfinder Rule-of-Thirds Grid */}
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none border border-white/20">
                <div className="border-r border-b border-white/15" />
                <div className="border-r border-b border-white/15" />
                <div className="border-b border-white/15" />
                <div className="border-r border-b border-white/15" />
                <div className="border-r border-b border-white/15" />
                <div className="border-b border-white/15" />
                <div className="border-r border-white/15" />
                <div className="border-r border-white/15" />
                <div className="" />
              </div>

              {/* Center Focus Reticle */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-12 h-12 border border-amber-400/50 rounded-full flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
                </div>
              </div>

              {/* Live Location & Time Watermark Badge on Viewfinder */}
              {applyWatermark && (
                <div className="absolute bottom-3 left-3 right-3 p-2.5 rounded-xl bg-black/60 backdrop-blur-xs border border-white/10 flex items-center justify-between text-xs pointer-events-none">
                  <div>
                    <p className="font-serif-title font-bold text-amber-200">
                      {lang === 'vi' ? currentSpot.name : currentSpot.nameEn}
                    </p>
                    <p className="text-[10px] text-amber-100/70">
                      Hanoi Sunset • {currentSpot.district} • {temperature}°C
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-amber-300">
                    {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              )}
            </div>

            {/* Filter & Stamp Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {/* Filter selection */}
              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                <span className="text-amber-200/80 font-medium">
                  {lang === 'vi' ? 'Bộ màu:' : 'Filter:'}
                </span>
                {[
                  { id: 'warm-amber' as const, labelVi: 'Nắng Hổ Phách', labelEn: 'Amber Glow' },
                  { id: 'vintage-film' as const, labelVi: 'Máy Film Cổ', labelEn: 'Vintage Film' },
                  { id: 'ghibli-pastel' as const, labelVi: 'Tranh Ghibli', labelEn: 'Ghibli Pastel' },
                  { id: 'none' as const, labelVi: 'Nguyên Bản', labelEn: 'Original' }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setActiveFilter(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      activeFilter === f.id
                        ? 'bg-amber-500 text-black font-bold shadow-xs'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {lang === 'vi' ? f.labelVi : f.labelEn}
                  </button>
                ))}
              </div>

              {/* Watermark toggle */}
              <label className="flex items-center gap-2 text-xs text-amber-100 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={applyWatermark}
                  onChange={(e) => setApplyWatermark(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-amber-400 accent-amber-500 w-3.5 h-3.5 cursor-pointer"
                />
                <span>{lang === 'vi' ? 'Đóng dấu toạ độ & nhiệt độ' : 'Add location & temp stamp'}</span>
              </label>
            </div>

            {/* Shutter Button Bar */}
            <div className="flex items-center justify-center pt-2">
              <button
                onClick={handleSnapLivePhoto}
                className="w-16 h-16 rounded-full bg-white p-1 shadow-2xl flex items-center justify-center transition-transform active:scale-90 hover:scale-105 cursor-pointer ring-4 ring-amber-500/50"
                title={lang === 'vi' ? 'Bấm để chụp ảnh' : 'Take Photo'}
              >
                <div className="w-full h-full rounded-full bg-amber-500 flex items-center justify-center text-white">
                  <Camera className="w-7 h-7 fill-white/20" />
                </div>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera Error / Fallback Notice */}
      {cameraError && (
        <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-[#8a532a] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#a66d1f] shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="leading-relaxed">{cameraError}</p>
          </div>
        </div>
      )}

      {/* MAIN CAROUSEL DISPLAY */}
      <div className="relative">
        {/* Navigation Arrow Left */}
        <button
          onClick={handlePrev}
          className="absolute left-2 sm:-left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#fdfbf7]/90 hover:bg-[#fff] text-[#3a2e28] border border-[#d8caa6] shadow-md flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
          aria-label="Previous Spot"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Navigation Arrow Right */}
        <button
          onClick={handleNext}
          className="absolute right-2 sm:-right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#fdfbf7]/90 hover:bg-[#fff] text-[#3a2e28] border border-[#d8caa6] shadow-md flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
          aria-label="Next Spot"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Active Spot Card with Motion Transition */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSpot.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="parchment-card rounded-[22px] overflow-hidden border-2 border-[#d49b48]/60 bg-[#fefcf8] shadow-md"
          >
            {/* Banner Header with Gradient & Emojis */}
            <div className={`p-4 sm:p-5 bg-gradient-to-r ${currentSpot.gradientTheme} border-b border-[#ded4c3]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
              <div className="flex items-center gap-3">
                <span className="text-3xl sm:text-4xl p-2.5 rounded-2xl bg-white/40 shadow-xs backdrop-blur-xs">
                  {currentSpot.iconEmoji}
                </span>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#635345] px-2.5 py-0.5 rounded-full bg-white/60 shadow-2xs">
                      {currentSpot.district}
                    </span>
                    <span className="text-[10px] font-bold text-[#8a532a] px-2.5 py-0.5 rounded-full bg-[#fdfbf7]/90 border border-[#d8caa6] flex items-center gap-1">
                      <Navigation className="w-2.5 h-2.5 text-[#a66d1f]" />
                      <span>{formatDistanceKm(currentDistanceKm, lang)}</span>
                    </span>
                    {currentSpot.popularityScore && (
                      <span className="text-[10px] font-bold text-[#995c1a] px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 flex items-center gap-0.5">
                        <Flame className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                        <span>{currentSpot.popularityScore}★</span>
                      </span>
                    )}
                  </div>

                  <h4 className="font-serif-title font-bold text-lg sm:text-2xl text-[#3a2e28] mt-1">
                    {lang === 'vi' ? currentSpot.name : currentSpot.nameEn}
                  </h4>
                </div>
              </div>

              {/* Lighting Badge */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fdfbf7]/90 text-[#8a532a] border border-[#d8caa6] shadow-2xs self-start sm:self-auto text-xs font-semibold">
                <Clock className="w-3.5 h-3.5 text-[#a66d1f]" />
                <span>{lang === 'vi' ? currentSpot.bestLighting : currentSpot.bestLightingEn}</span>
              </div>
            </div>

            {/* Spot Visual Concept & Narrative Description */}
            <div className="p-5 sm:p-6 space-y-5">
              {/* Concept Narrative */}
              <div className="p-4 rounded-[16px] bg-[#f8f3e8] border border-[#e5d8bf] space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#8a532a]">
                  <Sparkles className="w-3.5 h-3.5 text-[#d49b48]" />
                  <span>{lang === 'vi' ? 'Ý Niệm Nghệ Thuật & Bối Cảnh' : 'Scenic Concept & Atmosphere'}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#4a392e] leading-relaxed font-medium">
                  {lang === 'vi' ? currentSpot.concept : currentSpot.conceptEn}
                </p>
              </div>

              {/* Two Column Photography & Outfit Guides */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Photography & Camera Settings Tip */}
                <div className="p-4 rounded-[16px] bg-[#fdfbf7] border border-[#ded4c3] space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#735035] mb-1">
                      <Camera className="w-3.5 h-3.5 text-[#a66d1f]" />
                      <span>{lang === 'vi' ? 'Bí Quyết Góc Chụp & Bố Cục' : 'Composition & Camera Tip'}</span>
                    </div>
                    <p className="text-xs text-[#52443a] leading-relaxed">
                      {lang === 'vi' ? currentSpot.cameraSettingsTip : currentSpot.cameraSettingsTipEn}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#ded4c3]/60 flex items-center justify-between text-[11px] text-[#786558]">
                    <span>{lang === 'vi' ? 'Địa chỉ:' : 'Address:'}</span>
                    <span className="font-medium text-[#4a392e] truncate max-w-[200px]" title={currentSpot.address}>
                      {currentSpot.address}
                    </span>
                  </div>
                </div>

                {/* Outfit & Ghibli Character Aesthetic */}
                <div className="p-4 rounded-[16px] bg-[#fdfbf7] border border-[#ded4c3] space-y-2 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#5d6e58] mb-1">
                      <Palette className="w-3.5 h-3.5 text-[#5d6e58]" />
                      <span>{lang === 'vi' ? 'Gợi Ý Trang Phục & Nhân Vật' : 'Outfit & Character Inspiration'}</span>
                    </div>
                    <p className="text-xs text-[#4a392e] leading-relaxed">
                      <span className="font-semibold text-[#8a532a]">
                        {lang === 'vi' ? currentSpot.outfitSuggestion.ghibliCharacter : currentSpot.outfitSuggestionEn.ghibliCharacter}
                      </span>
                      : {lang === 'vi' ? currentSpot.outfitSuggestion.top : currentSpot.outfitSuggestionEn.top},{' '}
                      {lang === 'vi' ? currentSpot.outfitSuggestion.bottom : currentSpot.outfitSuggestionEn.bottom}.
                    </p>
                  </div>

                  {/* Palette Swatches */}
                  <div className="pt-2 border-t border-[#ded4c3]/60 flex items-center justify-between">
                    <span className="text-[11px] text-[#786558]">
                      {lang === 'vi' ? 'Bảng màu phối:' : 'Palette Swatches:'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {currentSpot.outfitSuggestion.colorPalette.map((color, cIdx) => (
                        <span
                          key={cIdx}
                          className="w-4 h-4 rounded-full border border-black/15 shadow-2xs"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Interactive Action Toolbar */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                {/* 1-Click Snapshot & Shutter Button */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (!isCameraActive) {
                        startCamera('environment');
                      } else {
                        handleSnapLivePhoto();
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#d49b48] hover:bg-[#be8737] active:scale-97 text-[#fdfbf7] font-semibold text-xs flex items-center gap-2 transition-all shadow-xs cursor-pointer"
                  >
                    <Camera className="w-4 h-4 fill-white/20" />
                    <span>
                      {!isCameraActive 
                        ? (lang === 'vi' ? 'Chụp Ảnh Tại Tọa Độ Này' : 'Snap Photo at This Spot')
                        : (lang === 'vi' ? 'Chụp Ngay (Shutter)' : 'Capture Frame')}
                    </span>
                  </button>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2.5 rounded-xl bg-[#ece2d0] hover:bg-[#dfd3bf] text-[#4a392e] font-semibold text-xs flex items-center gap-1.5 transition-all border border-[#d4caa6] cursor-pointer"
                    title={lang === 'vi' ? 'Chọn ảnh chụp từ máy điện thoại' : 'Upload photo from phone'}
                  >
                    <Smartphone className="w-3.5 h-3.5 text-[#8a532a]" />
                    <span>{lang === 'vi' ? 'Chọn Từ Điện Thoại' : 'From Phone'}</span>
                  </button>
                </div>

                {/* Open in Google Maps */}
                <button
                  onClick={() => {
                    window.open(
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentSpot.mapsQuery)}`,
                      '_blank',
                      'noopener,noreferrer'
                    );
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#3a2e28] hover:bg-[#4d3d35] active:scale-98 text-[#fdfbf7] text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#d49b48]" />
                  <span>{lang === 'vi' ? 'Chỉ Đường Google Maps' : 'Google Maps Directions'}</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel Dot Indicators & Thumbnails Bar */}
        <div className="flex items-center justify-center gap-1.5 pt-4 flex-wrap">
          {allCuratedSpots.map((spot, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={spot.id}
                onClick={() => setCurrentIndex(idx)}
                className={`transition-all rounded-full cursor-pointer ${
                  isActive
                    ? 'w-6 h-2.5 bg-[#d49b48] shadow-xs'
                    : 'w-2.5 h-2.5 bg-[#ded4c3] hover:bg-[#bdae95]'
                }`}
                title={lang === 'vi' ? spot.name : spot.nameEn}
              />
            );
          })}
        </div>
      </div>

      {/* CAPTURED MEMORIES GALLERY SECTION */}
      {capturedMemories.length > 0 && (
        <div className="pt-4 border-t border-[#ded4c3]/80 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[#5d6e58]/20 text-[#5d6e58] flex items-center justify-center">
                <ImageIcon className="w-3.5 h-3.5" />
              </span>
              <h4 className="font-serif-title font-bold text-sm sm:text-base text-[#3a2e28]">
                {lang === 'vi' ? 'Ảnh Kỷ Niệm Đã Chụp (Lưu Trực Tiếp Trên Máy)' : 'Captured Sunset Memories (Device Storage)'}
              </h4>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#5d6e58]/20 text-[#3e503a] font-bold">
                {capturedMemories.length}
              </span>
            </div>

            <p className="text-[11px] text-[#736357] hidden sm:block">
              {lang === 'vi' ? 'Bấm vào ảnh để xem to và tải về thư viện điện thoại' : 'Click photo to view & save to phone gallery'}
            </p>
          </div>

          {/* Memories Scrollable Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {capturedMemories.map((mem) => {
              const isSaved = saveSuccessId === mem.id;
              return (
                <div
                  key={mem.id}
                  onClick={() => setPreviewMemory(mem)}
                  className="group relative rounded-[16px] overflow-hidden border border-[#d8caa6] bg-black aspect-4/3 cursor-pointer shadow-2xs hover:shadow-md transition-all"
                >
                  <img
                    src={mem.dataUrl}
                    alt={mem.spotName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Top info badge */}
                  <div className="absolute top-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1 pointer-events-none">
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-black/60 text-white backdrop-blur-xs truncate max-w-[100px]">
                      {lang === 'vi' ? mem.spotName : mem.spotNameEn}
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-md bg-black/60 text-amber-300 backdrop-blur-xs">
                      {mem.timestamp}
                    </span>
                  </div>

                  {/* Hover action overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                    {/* Quick Save to Phone button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSaveToPhone(mem);
                      }}
                      className="p-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black shadow-md cursor-pointer transition-transform active:scale-95"
                      title={lang === 'vi' ? 'Lưu về điện thoại' : 'Save to Phone'}
                    >
                      {isSaved ? <Check className="w-4 h-4 text-white" /> : <Download className="w-4 h-4" />}
                    </button>

                    {/* Delete button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteMemory(mem.id);
                      }}
                      className="p-2 rounded-xl bg-red-600/80 hover:bg-red-600 text-white shadow-md cursor-pointer transition-transform active:scale-95"
                      title={lang === 'vi' ? 'Xóa ảnh' : 'Delete'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FULL-SIZE PHOTO PREVIEW MODAL */}
      <AnimatePresence>
        {previewMemory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.25 }}
              className="relative max-w-2xl w-full parchment-card rounded-[24px] overflow-hidden border-2 border-[#d49b48] bg-[#1a1410] text-[#fdfbf7] shadow-2xl p-4 sm:p-5 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between gap-3 border-b border-amber-500/20 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Camera className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <h4 className="font-serif-title font-bold text-sm sm:text-base text-amber-200">
                      {lang === 'vi' ? previewMemory.spotName : previewMemory.spotNameEn}
                    </h4>
                    <p className="text-[10px] text-amber-100/70">
                      {previewMemory.district} • {previewMemory.timestamp}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setPreviewMemory(null)}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Photo Image Frame */}
              <div className="rounded-[16px] overflow-hidden border border-amber-500/30 bg-black max-h-[60vh] flex items-center justify-center">
                <img
                  src={previewMemory.dataUrl}
                  alt={previewMemory.spotName}
                  className="max-h-[60vh] w-auto object-contain"
                />
              </div>

              {/* Actions: Save to Phone & Share */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  onClick={() => handleDeleteMemory(previewMemory.id)}
                  className="px-3.5 py-2 rounded-xl bg-red-950/60 hover:bg-red-900/80 text-red-200 font-semibold text-xs flex items-center gap-1.5 border border-red-500/30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{lang === 'vi' ? 'Xóa Ảnh' : 'Delete'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleSaveToPhone(previewMemory)}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-97 text-black font-bold text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer"
                  >
                    {saveSuccessId === previewMemory.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-950" />
                        <span>{lang === 'vi' ? 'Đã Lưu Vào Máy!' : 'Saved to Phone!'}</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>{lang === 'vi' ? 'Lưu Ảnh Về Điện Thoại' : 'Save to Phone'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

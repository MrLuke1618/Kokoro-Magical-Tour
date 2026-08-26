/**
 * Real-time Procedural Ambient & Music Synthesis Engine for Hanoi Sunset Moods
 * Uses HTML5 Web Audio API for 100% reliable, zero-latency, offline-capable playback.
 */

export type MoodPresetId = 'gentle-dusk' | 'lake-cafe' | 'deep-solitude' | 'rainy-dusk' | 'sunset-stroll' | 'midnight-sleep';

export interface MoodPreset {
  id: MoodPresetId;
  nameVi: string;
  nameEn: string;
  taglineVi: string;
  taglineEn: string;
  emoji: string;
  color: string;
  badgeBg: string;
  badgeText: string;
  borderHover: string;
  bgGradient: string;
  bpm: number;
  melodyType: 'piano' | 'rhodes' | 'kalimba' | 'acoustic' | 'glock' | 'ambient-pad';
  chords: number[][]; // Frequencies for chord progression
  defaults: {
    melodyVol: number;
    wavesVol: number;
    rainVol: number;
    windVol: number;
    vinylVol: number;
    chimesVol: number;
  };
}

export const MOOD_PRESETS: MoodPreset[] = [
  {
    id: 'gentle-dusk',
    nameVi: 'Hoàng Hôn Êm Đềm',
    nameEn: 'Gentle Sunset Dusk',
    taglineVi: 'Piano mộc hoài niệm, tiếng sóng Hồ Tây lăn tăn dập dềnh',
    taglineEn: 'Nostalgic felt piano and gentle West Lake ripples at dusk',
    emoji: '🌅',
    color: '#d49b48',
    badgeBg: 'bg-[#d49b48]/20',
    badgeText: 'text-[#8a532a]',
    borderHover: 'hover:border-[#d49b48]',
    bgGradient: 'from-[#fcf8f0] via-[#f7eee0] to-[#f4e4cf]',
    bpm: 62,
    melodyType: 'piano',
    chords: [
      [349.23, 440.00, 523.25, 659.25], // Fmaj7
      [392.00, 493.88, 587.33, 698.46], // G7
      [329.63, 392.00, 493.88, 587.33], // Em7
      [220.00, 261.63, 329.63, 440.00], // Am7
      [293.66, 349.23, 440.00, 523.25], // Dm7
      [261.63, 329.63, 392.00, 523.25]  // Cmaj7
    ],
    defaults: {
      melodyVol: 0.75,
      wavesVol: 0.6,
      rainVol: 0.0,
      windVol: 0.45,
      vinylVol: 0.2,
      chimesVol: 0.3
    }
  },
  {
    id: 'lake-cafe',
    nameVi: 'Cà Phê Ven Hồ',
    nameEn: 'Lakeside Cafe Lo-Fi',
    taglineVi: 'Giai điệu Lo-Fi ấm áp, đĩa than cổ và tách trà sen thơm ngát',
    taglineEn: 'Cozy Lo-Fi beats, vintage vinyl crackle, and lotus tea aroma',
    emoji: '☕',
    color: '#8a532a',
    badgeBg: 'bg-[#8a532a]/20',
    badgeText: 'text-[#613615]',
    borderHover: 'hover:border-[#8a532a]',
    bgGradient: 'from-[#fbf6ee] via-[#f5ebdc] to-[#ebdcc5]',
    bpm: 72,
    melodyType: 'rhodes',
    chords: [
      [261.63, 329.63, 392.00, 493.88], // Cmaj9
      [220.00, 261.63, 329.63, 392.00], // Am7
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [196.00, 246.94, 293.66, 349.23]  // G7
    ],
    defaults: {
      melodyVol: 0.8,
      wavesVol: 0.35,
      rainVol: 0.0,
      windVol: 0.3,
      vinylVol: 0.65,
      chimesVol: 0.2
    }
  },
  {
    id: 'deep-solitude',
    nameVi: 'Bình Yên Tĩnh Lặng',
    nameEn: 'Deep Solitude & Zen',
    taglineVi: 'Đàn Kalimba trong trẻo, chuông gió Trấn Quốc xua tan âu lo',
    taglineEn: 'Crystal kalimba notes and Tran Quoc pagoda evening chimes',
    emoji: '🍃',
    color: '#5d6e58',
    badgeBg: 'bg-[#5d6e58]/20',
    badgeText: 'text-[#3e503a]',
    borderHover: 'hover:border-[#5d6e58]',
    bgGradient: 'from-[#f4f7f2] via-[#e9efe5] to-[#dce6d6]',
    bpm: 50,
    melodyType: 'kalimba',
    chords: [
      [261.63, 392.00, 523.25, 659.25], // C add9
      [329.63, 440.00, 587.33, 659.25], // E min / A
      [349.23, 440.00, 523.25, 783.99], // F add9
      [392.00, 523.25, 587.33, 783.99]  // G sus4
    ],
    defaults: {
      melodyVol: 0.7,
      wavesVol: 0.45,
      rainVol: 0.0,
      windVol: 0.4,
      vinylVol: 0.0,
      chimesVol: 0.75
    }
  },
  {
    id: 'rainy-dusk',
    nameVi: 'Chiều Mưa Tây Hồ',
    nameEn: 'Rainy West Lake Dusk',
    taglineVi: 'Tiếng mưa rơi trên đầm sen, đàn guitar mộc rải ngón tự sự',
    taglineEn: 'Raindrops on lotus leaves with soulful acoustic fingerpicking',
    emoji: '🌧️',
    color: '#4b6b94',
    badgeBg: 'bg-[#4b6b94]/20',
    badgeText: 'text-[#2a456c]',
    borderHover: 'hover:border-[#4b6b94]',
    bgGradient: 'from-[#f0f4f9] via-[#e2eaf4] to-[#d3dfed]',
    bpm: 56,
    melodyType: 'acoustic',
    chords: [
      [293.66, 349.23, 440.00, 587.33], // Dm9
      [220.00, 261.63, 329.63, 440.00], // Am7
      [174.61, 220.00, 261.63, 349.23], // Fadd9
      [196.00, 246.94, 293.66, 392.00]  // G
    ],
    defaults: {
      melodyVol: 0.7,
      wavesVol: 0.3,
      rainVol: 0.8,
      windVol: 0.5,
      vinylVol: 0.3,
      chimesVol: 0.25
    }
  },
  {
    id: 'sunset-stroll',
    nameVi: 'Rong Ruổi Phố Cổ',
    nameEn: 'Golden Hour Stroll',
    taglineVi: 'Giai điệu vui tươi, chuông xe đạp cổ và nắng vàng rực rỡ',
    taglineEn: 'Uplifting folk strumming, vintage bike bells, and bright sunlight',
    emoji: '🚲',
    color: '#99472e',
    badgeBg: 'bg-[#99472e]/20',
    badgeText: 'text-[#6c2a16]',
    borderHover: 'hover:border-[#99472e]',
    bgGradient: 'from-[#fef5f0] via-[#fde9de] to-[#fad6c4]',
    bpm: 80,
    melodyType: 'glock',
    chords: [
      [392.00, 493.88, 587.33, 783.99], // Gmaj
      [329.63, 392.00, 493.88, 659.25], // Em
      [261.63, 329.63, 392.00, 523.25], // C
      [293.66, 369.99, 440.00, 587.33]  // D
    ],
    defaults: {
      melodyVol: 0.8,
      wavesVol: 0.25,
      rainVol: 0.0,
      windVol: 0.4,
      vinylVol: 0.15,
      chimesVol: 0.5
    }
  },
  {
    id: 'midnight-sleep',
    nameVi: 'Đêm Trăng Khuya',
    nameEn: 'Midnight Twilight Sleep',
    taglineVi: 'Sóng âm 432Hz êm dịu, tiếng nước đêm vỗ bờ giúp ngủ ngon',
    taglineEn: '432Hz deep resonant ambient pads and tranquil night water for sleep',
    emoji: '🌙',
    color: '#385e8a',
    badgeBg: 'bg-[#385e8a]/20',
    badgeText: 'text-[#1d3557]',
    borderHover: 'hover:border-[#385e8a]',
    bgGradient: 'from-[#eef3f8] via-[#dfe8f2] to-[#cedceb]',
    bpm: 44,
    melodyType: 'ambient-pad',
    chords: [
      [216.00, 272.00, 324.00, 432.00], // 432Hz base tuned A
      [192.00, 240.00, 288.00, 384.00], // F
      [240.00, 300.00, 360.00, 480.00], // C
      [216.00, 259.00, 324.00, 432.00]  // Dm
    ],
    defaults: {
      melodyVol: 0.65,
      wavesVol: 0.65,
      rainVol: 0.0,
      windVol: 0.35,
      vinylVol: 0.1,
      chimesVol: 0.15
    }
  }
];

export class MoodAudioSynthesizer {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private currentPreset: MoodPreset = MOOD_PRESETS[0];
  private isUnlocked: boolean = false;

  // Master Gain & Analyser
  private masterGain: GainNode | null = null;
  public analyser: AnalyserNode | null = null;

  // Layer Gain Nodes
  private melodyGain: GainNode | null = null;
  private wavesGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private vinylGain: GainNode | null = null;
  private chimesGain: GainNode | null = null;

  // Active Sound Sources
  private wavesSource: AudioBufferSourceNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private vinylSource: AudioBufferSourceNode | null = null;

  // Melody Loop Timer
  private melodyIntervalId: any = null;
  private chordIndex: number = 0;
  private chimesIntervalId: any = null;

  // Sleep Timer
  private sleepTimerId: any = null;
  private sleepEndTime: number | null = null;

  // Event Listeners
  private onStateChangeCallbacks: Array<() => void> = [];

  constructor() {
    // Setup mobile touch unlock listener
    this.setupMobileUnlockListeners();
  }

  // Setup one-time listeners for first user gesture (touch/click) to unlock mobile Web Audio
  private setupMobileUnlockListeners() {
    if (typeof window === 'undefined') return;

    const unlock = () => {
      this.unlockAudioOnUserGesture();
      window.removeEventListener('touchstart', unlock, true);
      window.removeEventListener('touchend', unlock, true);
      window.removeEventListener('click', unlock, true);
      window.removeEventListener('keydown', unlock, true);
    };

    window.addEventListener('touchstart', unlock, { capture: true, once: true });
    window.addEventListener('touchend', unlock, { capture: true, once: true });
    window.addEventListener('click', unlock, { capture: true, once: true });
    window.addEventListener('keydown', unlock, { capture: true, once: true });

    // Handle tab visibility change on mobile / tablet
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.isPlaying && this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      }
    });
  }

  // Unlock Web Audio pipeline for iOS WebKit & Android Chrome
  public async unlockAudioOnUserGesture(): Promise<void> {
    if (this.isUnlocked && this.ctx && this.ctx.state === 'running') return;

    try {
      this.initAudio();
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          await this.ctx.resume();
        }

        // Play inaudible silent buffer to force hardware audio route open on iOS Safari / iPadOS
        const silentBuffer = this.ctx.createBuffer(1, 1, 22050);
        const source = this.ctx.createBufferSource();
        source.buffer = silentBuffer;
        source.connect(this.ctx.destination);
        source.start(0);

        this.isUnlocked = true;
      }
    } catch (e) {
      console.warn('AudioContext unlock notice:', e);
    }
  }

  public subscribe(cb: () => void) {
    this.onStateChangeCallbacks.push(cb);
    return () => {
      this.onStateChangeCallbacks = this.onStateChangeCallbacks.filter((fn) => fn !== cb);
    };
  }

  private notify() {
    this.onStateChangeCallbacks.forEach((cb) => cb());
  }

  private initAudio() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx({
        latencyHint: 'interactive'
      });
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.masterGain && this.ctx) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Create individual layer gains
      this.melodyGain = this.ctx.createGain();
      this.wavesGain = this.ctx.createGain();
      this.rainGain = this.ctx.createGain();
      this.windGain = this.ctx.createGain();
      this.vinylGain = this.ctx.createGain();
      this.chimesGain = this.ctx.createGain();

      this.melodyGain.connect(this.masterGain);
      this.wavesGain.connect(this.masterGain);
      this.rainGain.connect(this.masterGain);
      this.windGain.connect(this.masterGain);
      this.vinylGain.connect(this.masterGain);
      this.chimesGain.connect(this.masterGain);

      this.applyPresetVolumes(this.currentPreset);
    }
  }

  public applyPresetVolumes(preset: MoodPreset) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const smooth = 0.3;

    if (this.melodyGain) {
      this.melodyGain.gain.setTargetAtTime(preset.defaults.melodyVol * 0.4, now, smooth);
    }
    if (this.wavesGain) {
      this.wavesGain.gain.setTargetAtTime(preset.defaults.wavesVol * 0.35, now, smooth);
    }
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(preset.defaults.rainVol * 0.3, now, smooth);
    }
    if (this.windGain) {
      this.windGain.gain.setTargetAtTime(preset.defaults.windVol * 0.25, now, smooth);
    }
    if (this.vinylGain) {
      this.vinylGain.gain.setTargetAtTime(preset.defaults.vinylVol * 0.18, now, smooth);
    }
    if (this.chimesGain) {
      this.chimesGain.gain.setTargetAtTime(preset.defaults.chimesVol * 0.3, now, smooth);
    }
  }

  // Set individual layer volumes manually
  public setLayerVolume(layer: 'master' | 'melody' | 'waves' | 'rain' | 'wind' | 'vinyl' | 'chimes', vol: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const safeVol = Math.max(0, Math.min(1, vol));

    switch (layer) {
      case 'master':
        if (this.masterGain) this.masterGain.gain.setTargetAtTime(safeVol, now, 0.05);
        break;
      case 'melody':
        if (this.melodyGain) this.melodyGain.gain.setTargetAtTime(safeVol * 0.4, now, 0.05);
        break;
      case 'waves':
        if (this.wavesGain) this.wavesGain.gain.setTargetAtTime(safeVol * 0.35, now, 0.05);
        break;
      case 'rain':
        if (this.rainGain) this.rainGain.gain.setTargetAtTime(safeVol * 0.3, now, 0.05);
        break;
      case 'wind':
        if (this.windGain) this.windGain.gain.setTargetAtTime(safeVol * 0.25, now, 0.05);
        break;
      case 'vinyl':
        if (this.vinylGain) this.vinylGain.gain.setTargetAtTime(safeVol * 0.18, now, 0.05);
        break;
      case 'chimes':
        if (this.chimesGain) this.chimesGain.gain.setTargetAtTime(safeVol * 0.3, now, 0.05);
        break;
    }
  }

  // Generate continuous procedural ambient noises
  private startAmbientNoiseGenerators() {
    if (!this.ctx) return;

    // 1. Lake Waves (Low-passed brown noise with modulated LFO)
    const waveBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 4, this.ctx.sampleRate);
    const waveData = waveBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < waveBuffer.length; i++) {
      const white = Math.random() * 2 - 1;
      waveData[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = waveData[i];
      waveData[i] *= 2.5;
    }
    this.wavesSource = this.ctx.createBufferSource();
    this.wavesSource.buffer = waveBuffer;
    this.wavesSource.loop = true;

    const waveFilter = this.ctx.createBiquadFilter();
    waveFilter.type = 'lowpass';
    waveFilter.frequency.setValueAtTime(420, this.ctx.currentTime);

    // Wave swell LFO
    const waveLfo = this.ctx.createOscillator();
    waveLfo.frequency.setValueAtTime(0.18, this.ctx.currentTime); // ~5.5s per wave cycle
    const waveLfoGain = this.ctx.createGain();
    waveLfoGain.gain.setValueAtTime(280, this.ctx.currentTime);
    waveLfo.connect(waveLfoGain);
    waveLfoGain.connect(waveFilter.frequency);
    waveLfo.start();

    this.wavesSource.connect(waveFilter);
    if (this.wavesGain) waveFilter.connect(this.wavesGain);
    this.wavesSource.start();

    // 2. Rain on Lotus Leaves (Pink noise with random droplet filters)
    const rainBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
    const rainData = rainBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < rainBuffer.length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      rainData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.035;
      b6 = white * 0.115926;
    }
    this.rainSource = this.ctx.createBufferSource();
    this.rainSource.buffer = rainBuffer;
    this.rainSource.loop = true;

    const rainFilter = this.ctx.createBiquadFilter();
    rainFilter.type = 'lowpass';
    rainFilter.frequency.setValueAtTime(950, this.ctx.currentTime);

    this.rainSource.connect(rainFilter);
    if (this.rainGain) rainFilter.connect(this.rainGain);
    this.rainSource.start();

    // 3. Lake Breeze (Bandpass modulated filtered air)
    const windBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 3, this.ctx.sampleRate);
    const windData = windBuffer.getChannelData(0);
    for (let i = 0; i < windBuffer.length; i++) {
      windData[i] = (Math.random() * 2 - 1) * 0.08;
    }
    this.windSource = this.ctx.createBufferSource();
    this.windSource.buffer = windBuffer;
    this.windSource.loop = true;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(320, this.ctx.currentTime);
    windFilter.Q.setValueAtTime(3.0, this.ctx.currentTime);

    this.windSource.connect(windFilter);
    if (this.windGain) windFilter.connect(this.windGain);
    this.windSource.start();

    // 4. Lo-Fi Vinyl Crackle
    const vinylBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
    const vinylData = vinylBuffer.getChannelData(0);
    for (let i = 0; i < vinylBuffer.length; i++) {
      // Periodic clicks & pops
      if (Math.random() < 0.0015) {
        vinylData[i] = (Math.random() * 2 - 1) * 0.35;
      } else {
        vinylData[i] = (Math.random() * 2 - 1) * 0.008;
      }
    }
    this.vinylSource = this.ctx.createBufferSource();
    this.vinylSource.buffer = vinylBuffer;
    this.vinylSource.loop = true;

    const vinylFilter = this.ctx.createBiquadFilter();
    vinylFilter.type = 'highpass';
    vinylFilter.frequency.setValueAtTime(1200, this.ctx.currentTime);

    this.vinylSource.connect(vinylFilter);
    if (this.vinylGain) vinylFilter.connect(this.vinylGain);
    this.vinylSource.start();
  }

  // Play single chord / arpeggio step based on mood
  private playChordStep() {
    if (!this.ctx || !this.melodyGain || !this.isPlaying) return;

    const chords = this.currentPreset.chords;
    const chord = chords[this.chordIndex % chords.length];
    this.chordIndex++;

    const now = this.ctx.currentTime;
    const type = this.currentPreset.melodyType;

    chord.forEach((freq, noteIdx) => {
      if (!this.ctx || !this.melodyGain) return;

      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      const noteOffset = noteIdx * 0.22;
      const noteStartTime = now + noteOffset;

      if (type === 'piano') {
        osc.type = noteIdx === 0 ? 'triangle' : 'sine';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, noteStartTime);

        noteGain.gain.setValueAtTime(0.0001, noteStartTime);
        noteGain.gain.linearRampToValueAtTime(0.16, noteStartTime + 0.04);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStartTime + 2.4);
      } else if (type === 'rhodes') {
        osc.type = 'sine';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, noteStartTime);

        noteGain.gain.setValueAtTime(0.0001, noteStartTime);
        noteGain.gain.linearRampToValueAtTime(0.14, noteStartTime + 0.05);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStartTime + 2.0);
      } else if (type === 'kalimba') {
        osc.type = 'sine';
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq * 1.5, noteStartTime);
        filter.Q.setValueAtTime(2.0, noteStartTime);

        noteGain.gain.setValueAtTime(0.0001, noteStartTime);
        noteGain.gain.linearRampToValueAtTime(0.2, noteStartTime + 0.015);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStartTime + 1.6);
      } else if (type === 'acoustic') {
        osc.type = 'triangle';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, noteStartTime);

        noteGain.gain.setValueAtTime(0.0001, noteStartTime);
        noteGain.gain.linearRampToValueAtTime(0.15, noteStartTime + 0.03);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStartTime + 2.2);
      } else if (type === 'ambient-pad') {
        osc.type = 'sine';
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(600, noteStartTime);

        noteGain.gain.setValueAtTime(0.0001, noteStartTime);
        noteGain.gain.linearRampToValueAtTime(0.12, noteStartTime + 0.8);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStartTime + 3.8);
      } else {
        // Glockenspiel
        osc.type = 'sine';
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(800, noteStartTime);

        noteGain.gain.setValueAtTime(0.0001, noteStartTime);
        noteGain.gain.linearRampToValueAtTime(0.18, noteStartTime + 0.01);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStartTime + 1.2);
      }

      osc.frequency.setValueAtTime(freq, noteStartTime);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(this.melodyGain);

      osc.start(noteStartTime);
      osc.stop(noteStartTime + 4.0);
    });
  }

  // Periodic meditative Pagoda Wind Chimes
  private triggerWindChime() {
    if (!this.ctx || !this.chimesGain || !this.isPlaying) return;

    const chimeScale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
    const numNotes = Math.floor(Math.random() * 3) + 2;
    const now = this.ctx.currentTime;

    for (let i = 0; i < numNotes; i++) {
      const freq = chimeScale[Math.floor(Math.random() * chimeScale.length)];
      const noteOffset = i * 0.14 + Math.random() * 0.08;
      const noteTime = now + noteOffset;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, noteTime);

      gain.gain.setValueAtTime(0.0001, noteTime);
      gain.gain.linearRampToValueAtTime(0.08, noteTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 2.8);

      osc.connect(gain);
      gain.connect(this.chimesGain);

      osc.start(noteTime);
      osc.stop(noteTime + 3.0);
    }
  }

  // Start Playback
  public async play(preset?: MoodPreset) {
    await this.unlockAudioOnUserGesture();
    this.initAudio();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        // ignore
      }
    }

    if (preset) {
      this.currentPreset = preset;
      this.applyPresetVolumes(preset);
    }

    if (this.isPlaying) return;
    this.isPlaying = true;
    this.chordIndex = 0;

    // Start ambient generators
    this.startAmbientNoiseGenerators();

    // Start melody loop
    const stepDurationMs = Math.round((60 / this.currentPreset.bpm) * 4 * 1000);
    this.playChordStep();
    this.melodyIntervalId = setInterval(() => {
      this.playChordStep();
    }, stepDurationMs);

    // Chimes trigger every 8-15 seconds
    this.chimesIntervalId = setInterval(() => {
      if (Math.random() < 0.7) {
        this.triggerWindChime();
      }
    }, 9000);

    this.notify();
  }

  // Switch Mood Preset on the fly
  public async selectMood(preset: MoodPreset) {
    await this.unlockAudioOnUserGesture();
    this.currentPreset = preset;
    if (this.isPlaying) {
      // Restart melody loop with new tempo and chords
      if (this.melodyIntervalId) clearInterval(this.melodyIntervalId);
      this.applyPresetVolumes(preset);
      this.chordIndex = 0;

      const stepDurationMs = Math.round((60 / preset.bpm) * 4 * 1000);
      this.playChordStep();
      this.melodyIntervalId = setInterval(() => {
        this.playChordStep();
      }, stepDurationMs);
    } else {
      await this.play(preset);
    }
    this.notify();
  }

  // Stop Playback
  public stop() {
    this.isPlaying = false;

    if (this.melodyIntervalId) {
      clearInterval(this.melodyIntervalId);
      this.melodyIntervalId = null;
    }
    if (this.chimesIntervalId) {
      clearInterval(this.chimesIntervalId);
      this.chimesIntervalId = null;
    }

    // Stop ambient noise sources
    [this.wavesSource, this.rainSource, this.windSource, this.vinylSource].forEach((src) => {
      if (src) {
        try {
          src.stop();
          src.disconnect();
        } catch {
          // ignore
        }
      }
    });

    this.wavesSource = null;
    this.rainSource = null;
    this.windSource = null;
    this.vinylSource = null;

    this.notify();
  }

  // Toggle
  public async toggle() {
    if (this.isPlaying) {
      this.stop();
    } else {
      await this.play(this.currentPreset);
    }
  }

  // Set Sleep Timer in minutes (e.g. 15, 30, 45, 60 or 0 for off)
  public setSleepTimer(minutes: number) {
    if (this.sleepTimerId) {
      clearTimeout(this.sleepTimerId);
      this.sleepTimerId = null;
      this.sleepEndTime = null;
    }

    if (minutes > 0) {
      this.sleepEndTime = Date.now() + minutes * 60 * 1000;
      this.sleepTimerId = setTimeout(() => {
        // Smooth fade out
        if (this.ctx && this.masterGain) {
          const now = this.ctx.currentTime;
          this.masterGain.gain.setTargetAtTime(0.001, now, 2.0);
          setTimeout(() => {
            this.stop();
            if (this.masterGain) this.masterGain.gain.setValueAtTime(0.85, this.ctx!.currentTime);
          }, 2500);
        } else {
          this.stop();
        }
        this.sleepEndTime = null;
        this.sleepTimerId = null;
        this.notify();
      }, minutes * 60 * 1000);
    }

    this.notify();
  }

  public getSleepRemainingSeconds(): number | null {
    if (!this.sleepEndTime) return null;
    const remaining = Math.max(0, Math.round((this.sleepEndTime - Date.now()) / 1000));
    return remaining;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getCurrentPreset(): MoodPreset {
    return this.currentPreset;
  }
}

export const moodAudioEngine = new MoodAudioSynthesizer();

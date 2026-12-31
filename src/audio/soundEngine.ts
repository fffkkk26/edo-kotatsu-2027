import { NEW_YEAR_CONFIG } from '../config/newYearConfig';

export type ActId = 1 | 2 | 3 | 4;

/**
 * 零外部依赖 Web Audio API「冬夜和风八音盒 × 柔音钢琴」四幕动态配乐与漫画交互拟声引擎
 * - 杜绝刺耳方波/锯齿波 8-bit 蜂鸣音：全部采用正弦波 + 三角波微失谐 + BiquadFilter 低通柔化 + 立体声温暖延迟混响
 * - 支持 newYearConfig.ts 中的 customBgmUrl 无缝接管 BGM
 * - 自动兼容微信内置浏览器 WeixinJSBridgeReady 与首次手势解锁
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private delayIn: GainNode | null = null;
  private windNode: { source: AudioBufferSourceNode; gain: GainNode } | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private customAudio: HTMLAudioElement | null = null;
  private useCustomAudio = false;

  private currentAct: ActId = 1;
  private muted = false;
  private unlocked = false;

  private schedulerTimer: number | null = null;
  private nextBeatTime = 0;
  private beatIndex = 0;

  private listeners: Set<(muted: boolean) => void> = new Set();

  constructor() {
    if (typeof window !== 'undefined') {
      this.bindAutoUnlock();
      const customUrl = NEW_YEAR_CONFIG.customBgmUrl?.trim();
      if (customUrl) {
        this.initCustomAudio(customUrl);
      }
    }
  }

  private initCustomAudio(url: string) {
    try {
      const audio = new Audio(url);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0.55;
      audio.addEventListener('canplaythrough', () => {
        this.useCustomAudio = true;
      });
      audio.addEventListener('error', () => {
        this.useCustomAudio = false;
      });
      this.customAudio = audio;
    } catch {
      this.useCustomAudio = false;
    }
  }

  private bindAutoUnlock() {
    const unlockHandler = () => {
      this.unlock();
    };

    window.addEventListener('pointerdown', unlockHandler, { passive: true });
    window.addEventListener('touchstart', unlockHandler, { passive: true });
    window.addEventListener('click', unlockHandler, { passive: true });
    document.addEventListener('WeixinJSBridgeReady', unlockHandler, false);
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(this.muted ? 0.0001 : 0.85, ctx.currentTime);
      master.connect(ctx.destination);
      this.masterGain = master;

      const bgm = ctx.createGain();
      bgm.gain.setValueAtTime(0.75, ctx.currentTime);
      bgm.connect(master);
      this.bgmGain = bgm;

      const sfx = ctx.createGain();
      sfx.gain.setValueAtTime(0.85, ctx.currentTime);
      sfx.connect(master);
      this.sfxGain = sfx;

      // 温暖冬夜木屋延迟混响总线（带低通滤波，去除高频毛刺）
      const delayInput = ctx.createGain();
      delayInput.gain.setValueAtTime(0.32, ctx.currentTime);

      const delayNode = ctx.createDelay(1.0);
      delayNode.delayTime.setValueAtTime(0.27, ctx.currentTime);

      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(1150, ctx.currentTime);

      const feedback = ctx.createGain();
      feedback.gain.setValueAtTime(0.28, ctx.currentTime);

      delayInput.connect(delayNode);
      delayNode.connect(delayFilter);
      delayFilter.connect(bgm);
      delayFilter.connect(feedback);
      feedback.connect(delayNode);

      this.delayIn = delayInput;
      this.noiseBuffer = this.createNoiseBuffer(ctx);
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // 柔和粉红噪声近似，比纯白噪更像冬夜细雪微风
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    }
    return buffer;
  }

  public unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (!this.unlocked) {
      this.unlocked = true;
      this.startBgmLoop();
      this.updateWindAmbient();
    }

    if (this.useCustomAudio && this.customAudio && !this.muted && this.customAudio.paused) {
      this.customAudio.play().catch(() => {});
    }
  }

  public subscribe(fn: (muted: boolean) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(mute ? 0.0001 : 0.85, now, 0.16);
    }

    if (this.customAudio) {
      if (mute) {
        this.customAudio.pause();
      } else if (this.useCustomAudio && this.unlocked) {
        this.customAudio.play().catch(() => {});
      }
    }

    this.listeners.forEach((fn) => fn(this.muted));
  }

  public setAct(act: ActId) {
    if (this.currentAct === act) return;
    const prevAct = this.currentAct;
    this.currentAct = act;

    const ctx = this.ensureContext();
    if (ctx && this.bgmGain) {
      // 平滑交叉过渡防爆音
      const now = ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setValueAtTime(this.bgmGain.gain.value, now);
      this.bgmGain.gain.linearRampToValueAtTime(0.22, now + 0.25);
      this.bgmGain.gain.linearRampToValueAtTime(0.76, now + 1.1);

      this.beatIndex = 0;
      this.nextBeatTime = now + 0.28;

      if (act === 3 && prevAct !== 3) {
        this.playTempleBell(now + 0.08);
      }
    }

    this.updateWindAmbient();
  }

  private updateWindAmbient() {
    const ctx = this.ctx;
    if (!ctx || !this.bgmGain || !this.noiseBuffer) return;

    const shouldPlayWind = this.currentAct === 1 && !this.useCustomAudio;
    const now = ctx.currentTime;

    if (shouldPlayWind && !this.windNode) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(340, now);
      filter.Q.setValueAtTime(2.2, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.065, now + 1.4);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      src.start(now);
      this.windNode = { source: src, gain };
    } else if (!shouldPlayWind && this.windNode) {
      const { source, gain } = this.windNode;
      this.windNode = null;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0.0001, now, 0.35);
      window.setTimeout(() => {
        try {
          source.stop();
          source.disconnect();
        } catch {
          // ignore stopped source
        }
      }, 1300);
    }
  }

  // MIDI 音高转频率
  private midiToFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /**
   * 和风八音盒音色（清澈正弦基频 + 瞬态泛音银铃感 + 低通柔化）
   */
  private playMusicBoxNote(midi: number, time: number, velocity = 0.22, duration = 1.8) {
    const ctx = this.ctx;
    if (!ctx || !this.bgmGain || !this.delayIn) return;

    const freq = this.midiToFreq(midi);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2300, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(velocity, time + 0.012);
    env.gain.exponentialRampToValueAtTime(velocity * 0.35, time + 0.28);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    const oscMain = ctx.createOscillator();
    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, time);

    // 极轻的八音盒金属音梳瞬态泛音
    const oscChime = ctx.createOscillator();
    oscChime.type = 'sine';
    oscChime.frequency.setValueAtTime(freq * 3, time);

    const chimeGain = ctx.createGain();
    chimeGain.gain.setValueAtTime(velocity * 0.14, time);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

    oscMain.connect(env);
    oscChime.connect(chimeGain);
    chimeGain.connect(env);

    env.connect(filter);
    filter.connect(this.bgmGain);
    filter.connect(this.delayIn);

    oscMain.start(time);
    oscChime.start(time);
    oscMain.stop(time + duration + 0.05);
    oscChime.stop(time + 0.15);
  }

  /**
   * 柔音毛毡钢琴音色（三角波+正弦波双振荡微失谐 + 980Hz 温暖低通滤波）
   */
  private playFeltPianoNote(midi: number, time: number, velocity = 0.14, duration = 2.5) {
    const ctx = this.ctx;
    if (!ctx || !this.bgmGain || !this.delayIn) return;

    const freq = this.midiToFreq(midi);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1020, time);
    filter.Q.setValueAtTime(0.7, time);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(velocity, time + 0.036);
    env.gain.exponentialRampToValueAtTime(velocity * 0.45, time + 0.55);
    env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    const oscTri = ctx.createOscillator();
    oscTri.type = 'triangle';
    oscTri.frequency.setValueAtTime(freq, time);
    oscTri.detune.setValueAtTime(-3, time);

    const oscSine = ctx.createOscillator();
    oscSine.type = 'sine';
    oscSine.frequency.setValueAtTime(freq, time);
    oscSine.detune.setValueAtTime(3, time);

    const triGain = ctx.createGain();
    triGain.gain.setValueAtTime(0.55, time);

    oscTri.connect(triGain);
    triGain.connect(filter);
    oscSine.connect(filter);

    filter.connect(env);
    env.connect(this.bgmGain);
    env.connect(this.delayIn);

    oscTri.start(time);
    oscSine.start(time);
    oscTri.stop(time + duration + 0.06);
    oscSine.stop(time + duration + 0.06);
  }

  /**
   * 幕三开场：沉稳温暖的除夕寺院梵钟（除夜の鐘）
   */
  public playTempleBell(startTime?: number) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.delayIn) return;
    const t = startTime ?? ctx.currentTime;

    const partials = [
      { ratio: 1.0, amp: 0.26, decay: 4.4 },
      { ratio: 2.01, amp: 0.14, decay: 3.4 },
      { ratio: 2.98, amp: 0.07, decay: 2.4 },
      { ratio: 4.23, amp: 0.04, decay: 1.5 },
    ];

    const baseFreq = 130.81; // C3 沉稳钟声
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, t);
    filter.connect(this.sfxGain);
    filter.connect(this.delayIn);

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p.ratio, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(p.amp, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t + p.decay);

      osc.connect(g);
      g.connect(filter);
      osc.start(t);
      osc.stop(t + p.decay + 0.05);
    });
  }

  private startBgmLoop() {
    if (this.schedulerTimer !== null) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.nextBeatTime = ctx.currentTime + 0.12;
    this.beatIndex = 0;

    this.schedulerTimer = window.setInterval(() => {
      this.scheduleBeats();
    }, 80);
  }

  private scheduleBeats() {
    const ctx = this.ctx;
    if (!ctx || this.useCustomAudio) return;

    const lookahead = 0.22;
    while (this.nextBeatTime < ctx.currentTime + lookahead) {
      const stepDuration = this.scheduleSingleStep(this.beatIndex, this.nextBeatTime);
      this.nextBeatTime += stepDuration;
      this.beatIndex++;
    }
  }

  /**
   * 四幕核心编曲步进器（以八分音符为单位，保证旋律细腻富有呼吸感）
   */
  private scheduleSingleStep(step: number, time: number): number {
    // 幕一：檐下飘雪（稀疏清透的高音八音盒单音，宛如冬夜风铃）
    if (this.currentAct === 1) {
      const act1Notes: Array<number | null> = [
        76, null, null, 79, null, null, null, 81,
        null, null, 79, null, 76, null, null, null,
        74, null, null, 76, null, null, 72, null,
        null, null, 79, null, null, null, null, null,
      ];
      const n = act1Notes[step % act1Notes.length];
      if (n !== null) {
        this.playMusicBoxNote(n, time, 0.13, 2.3);
      }
      if (step % 16 === 0) {
        this.playFeltPianoNote(60, time, 0.06, 3.2);
        this.playFeltPianoNote(67, time + 0.04, 0.05, 3.2);
      }
      return 0.48; // 柔和散板速度
    }

    // 幕二：江户暖桌屋（72 BPM -> 八分音符 0.416s，完整 16 小节 = 128 个八分音符）
    // 和声走向（每小节 8 个八分音符）：
    // A段(1-8): Fmaj7 | G6 | Em7 | Am7 | Dm7 | G7 | Cmaj7 | C7
    // B段(9-16): Fmaj7 | G6 | Em7 | Am7 | Dm7 | Fm6 | Cmaj7 | G7sus4
    if (this.currentAct === 2) {
      const s = step % 128;
      const bar = Math.floor(s / 8);
      const pos = s % 8;

      const chords: number[][] = [
        [53, 57, 60, 64], // 1. Fmaj7
        [55, 59, 62, 64], // 2. G6
        [52, 55, 59, 62], // 3. Em7
        [57, 60, 64, 67], // 4. Am7
        [50, 53, 57, 60], // 5. Dm7
        [55, 59, 62, 65], // 6. G7
        [48, 55, 60, 64], // 7. Cmaj7
        [48, 55, 58, 64], // 8. C7
        [53, 57, 60, 64], // 9. Fmaj7
        [55, 59, 62, 67], // 10. G6
        [52, 59, 64, 67], // 11. Em7
        [57, 60, 64, 69], // 12. Am7
        [50, 57, 60, 65], // 13. Dm7
        [53, 56, 60, 62], // 14. Fm6 (温柔日系离调色彩)
        [48, 55, 59, 64], // 15. Cmaj7
        [55, 60, 62, 67], // 16. G7sus4
      ];

      // 左手柔音毛毡钢琴温暖分解和弦
      const chord = chords[bar];
      const arpPattern = [0, 1, 2, 3, 2, 1, 2, null] as const;
      const arpIdx = arpPattern[pos];
      if (arpIdx !== null && chord[arpIdx]) {
        const vel = pos === 0 ? 0.125 : 0.082;
        this.playFeltPianoNote(chord[arpIdx], time, vel, pos === 0 ? 2.8 : 1.7);
      }

      // 右手 16 小节治愈五声八音盒主旋律（起承转合）
      const melody: Record<number, number> = {
        // Bar 1 (Fmaj7): A5 - C6 - E6 - D6
        0: 69, 2: 72, 4: 76, 6: 74,
        // Bar 2 (G6): B5 - D6 - G6 - E6
        8: 71, 10: 74, 12: 79, 15: 76,
        // Bar 3 (Em7): G6 - E6 - D6 - B5
        16: 79, 19: 76, 20: 74, 22: 71,
        // Bar 4 (Am7): C6 - E6 - C6 (留白呼吸)
        24: 72, 26: 76, 28: 72,
        // Bar 5 (Dm7): A5 - C6 - F6 - E6
        32: 69, 34: 72, 36: 77, 38: 76,
        // Bar 6 (G7): D6 - C6 - D6 - E6
        40: 74, 42: 72, 44: 74, 46: 76,
        // Bar 7 (Cmaj7): C6 - G5 - E6 - D6
        48: 72, 51: 67, 52: 76, 54: 74,
        // Bar 8 (C7): C6 (过门拾级而上 D6 - E6)
        56: 72, 60: 74, 62: 76,

        // Bar 9 (Fmaj7 - 副歌温暖扬起): A6 - G6 - E6 - C6
        64: 81, 66: 79, 68: 76, 70: 72,
        // Bar 10 (G6): D6 - E6 - G6 - A6
        72: 74, 74: 76, 76: 79, 78: 81,
        // Bar 11 (Em7): B6 - G6 - E6 - D6
        80: 83, 82: 79, 84: 76, 86: 74,
        // Bar 12 (Am7): E6 - C6 - A5
        88: 76, 91: 72, 93: 69,
        // Bar 13 (Dm7): F6 - E6 - D6 - C6
        96: 77, 98: 76, 100: 74, 102: 72,
        // Bar 14 (Fm6 浪漫冬夜半音柔化): D6 - C6 - G#5 - C6
        104: 74, 106: 72, 108: 68, 110: 72,
        // Bar 15 (Cmaj7): E6 - D6 - C6 - G5
        112: 76, 115: 74, 116: 72, 118: 67,
        // Bar 16 (G7sus4): D6 - E6 - D6
        120: 74, 123: 76, 125: 74,
      };

      const note = melody[s];
      if (note !== undefined) {
        this.playMusicBoxNote(note, time, 0.19, 1.9);
      }
      return 0.416; // ~72 BPM
    }

    // 幕三：零点星空烟花华彩（82 BPM -> 0.365s，主旋律高八度晶莹绽放 + 闪烁铃音琶音）
    if (this.currentAct === 3) {
      const s = step % 64;
      const bar = Math.floor(s / 8);
      const pos = s % 8;

      const skyChords: number[][] = [
        [53, 60, 64, 69], // Fmaj7
        [55, 62, 67, 71], // G6
        [52, 59, 64, 67], // Em7
        [57, 64, 67, 72], // Am7
        [50, 57, 60, 65], // Dm7
        [55, 59, 62, 67], // G
        [48, 55, 60, 64], // C
        [48, 55, 60, 67], // Cadd9
      ];

      const chord = skyChords[bar];
      // 柔和钢琴低音与和声衬底
      if (pos === 0 || pos === 4) {
        this.playFeltPianoNote(chord[0], time, 0.13, 2.4);
        this.playFeltPianoNote(chord[2], time + 0.02, 0.09, 2.1);
      }
      // 晶莹高音铃音分解琶音
      const sparkleNote = chord[pos % 4] + 12;
      this.playMusicBoxNote(sparkleNote, time, 0.085, 1.4);

      const skyMelody: Record<number, number> = {
        0: 81, 2: 84, 4: 88, 6: 86,
        8: 83, 10: 86, 12: 91, 14: 88,
        16: 88, 18: 86, 20: 83, 22: 79,
        24: 84, 27: 81, 29: 79,
        32: 77, 34: 81, 36: 84, 38: 83,
        40: 86, 42: 84, 44: 79, 46: 81,
        48: 84, 51: 79, 53: 88, 55: 86,
        56: 84, 60: 86,
      };

      const m = skyMelody[s];
      if (m !== undefined) {
        this.playMusicBoxNote(m, time, 0.18, 2.1);
      }
      return 0.365;
    }

    // 幕四：抽签与信笺（58 BPM 温柔慢板 -> 八分音符 0.52s，舒缓留白与长和弦）
    const s = step % 64;
    const bar = Math.floor(s / 8);
    const pos = s % 8;

    const letterChords: number[][] = [
      [48, 55, 59, 64], // Cmaj7
      [45, 52, 57, 60], // Am7
      [53, 57, 60, 64], // Fmaj7
      [55, 59, 62, 67], // G6
      [52, 55, 59, 62], // Em7
      [57, 60, 64, 67], // Am7
      [50, 53, 57, 60], // Dm7
      [55, 60, 62, 64], // G9sus4
    ];

    const chord = letterChords[bar];
    if (pos === 0) {
      // 柔和琶音柱式七和弦逐音轻拨
      chord.forEach((n, idx) => {
        this.playFeltPianoNote(n, time + idx * 0.055, 0.095, 3.6);
      });
    } else if (pos === 4) {
      this.playFeltPianoNote(chord[2], time, 0.07, 2.2);
    }

    const letterMelody: Record<number, number> = {
      0: 76, 3: 74, 5: 72,
      8: 72, 11: 76, 13: 79,
      16: 81, 19: 79, 21: 76, 23: 72,
      24: 74, 28: 76,
      32: 79, 35: 76, 37: 74,
      40: 72, 43: 76, 45: 72,
      48: 69, 51: 72, 53: 76, 55: 74,
      56: 72, 60: 74,
    };

    const m = letterMelody[s];
    if (m !== undefined) {
      this.playMusicBoxNote(m, time, 0.16, 2.5);
    }
    return 0.52;
  }

  // ==================== 交互拟声合成音效（SFX） ====================

  /** 幕一：掀暖帘与木格纸拉门轻滑声 */
  public playDoorSlide() {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || !this.noiseBuffer || this.muted) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.linearRampToValueAtTime(780, now + 0.45);
    filter.Q.setValueAtTime(1.8, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.7);

    // 清脆木框轻叩尾音
    this.playWoodTap(now + 0.48, 320, 0.16);
  }

  private playWoodTap(time: number, freq = 420, amp = 0.18) {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain) return;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.58, time + 0.075);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(amp, time + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(time);
    osc.stop(time + 0.11);
  }

  /** 对话气泡轻弹音效 */
  public playBubbleTap() {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    this.playWoodTap(now, 580, 0.13);
    this.playMusicBoxNote(79, now + 0.02, 0.08, 0.45);
  }

  /** 桂小太郎三连击高光分镜：「唰!!」歌舞伎拍子木 + 衣袖破风声 */
  public playKatsuraCutIn() {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || !this.noiseBuffer || this.muted) return;
    const now = ctx.currentTime;

    // 拍子木清脆双响
    this.playWoodTap(now, 920, 0.26);
    this.playWoodTap(now + 0.025, 1180, 0.2);

    // 唰!! 长发与衣袖微风声
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(360, now + 0.35);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.42);
  }

  /** 桂 × 轻松熊星星眼联动音效 */
  public playSparkleHeart() {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    [76, 79, 84, 88].forEach((m, idx) => {
      this.playMusicBoxNote(m, now + idx * 0.065, 0.14, 0.9);
    });
  }

  /** 轻松熊烤年糕拉丝回弹「啵！」音效 */
  public playMochiSnap() {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(690, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.19);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  /** 轻松熊背后小拉链滑动声 */
  public playZipperSlide() {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || this.muted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      this.playWoodTap(now + i * 0.032, 900 + i * 110, 0.075);
    }
  }

  /** 鼻孔鸡气鼓鼓鼻孔喷气「噗嘶!!」 */
  public playKiiroPuff() {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || !this.noiseBuffer || this.muted) return;
    const now = ctx.currentTime;

    [0, 0.14].forEach((offset) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer!;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1250, now + offset);
      filter.Q.setValueAtTime(1.5, now + offset);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.22, now + offset + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.12);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain!);
      src.start(now + offset);
      src.stop(now + offset + 0.14);
    });
  }

  /** Justaway 迷你漫画烟花「砰!!」 */
  public playJustawayPop() {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || !this.noiseBuffer || this.muted) return;
    const now = ctx.currentTime;

    // 滴答两声后温顺微爆
    this.playWoodTap(now, 740, 0.12);
    this.playWoodTap(now + 0.16, 860, 0.14);

    const boomTime = now + 0.34;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, boomTime);
    osc.frequency.exponentialRampToValueAtTime(62, boomTime + 0.24);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28, boomTime);
    g.gain.exponentialRampToValueAtTime(0.001, boomTime + 0.28);

    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(boomTime);
    osc.stop(boomTime + 0.3);

    [84, 88, 91].forEach((n, idx) => {
      this.playMusicBoxNote(n, boomTime + 0.04 + idx * 0.05, 0.11, 0.8);
    });
  }

  /** 幕三：柔和冬夜烟花绽放声（温暖闷响+星尘轻铃，绝不刺耳） */
  public playFireworkBloom(isSpecial = false) {
    if (!this.unlocked || this.muted) return;
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // 远空柔闷低频砰声
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(isSpecial ? 145 : 125, now);
    thump.frequency.exponentialRampToValueAtTime(42, now + 0.32);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(isSpecial ? 0.22 : 0.14, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    thump.connect(thumpGain);
    thumpGain.connect(this.sfxGain);
    thump.start(now);
    thump.stop(now + 0.37);

    // 柔和低通滤波烟花散开气音
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(920, now);
    lp.frequency.exponentialRampToValueAtTime(240, now + 0.55);

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.14, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    src.connect(lp);
    lp.connect(ng);
    ng.connect(this.sfxGain);
    src.start(now);
    src.stop(now + 0.62);

    if (isSpecial) {
      const pentatonic = [79, 81, 84, 88, 91];
      const pick = pentatonic[Math.floor(Math.random() * pentatonic.length)];
      this.playMusicBoxNote(pick, now + 0.05, 0.09, 1.1);
    }
  }

  /** 幕四：木质签筒清脆摇签声 */
  public playOmikujiShake() {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    const tapTimes = [0, 0.11, 0.21, 0.34, 0.45, 0.58, 0.7];
    tapTimes.forEach((t, i) => {
      this.playWoodTap(now + t, 620 + (i % 3) * 115, 0.15);
    });
  }

  /** 幕四：御神签抽出开签和弦 */
  public playOmikujiReveal() {
    this.unlock();
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const now = ctx.currentTime;
    [72, 76, 79, 84, 88].forEach((midi, idx) => {
      this.playMusicBoxNote(midi, now + idx * 0.075, 0.16, 1.8);
    });
  }
}

export const soundEngine = new SoundEngine();

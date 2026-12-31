import { NEW_YEAR_CONFIG } from '../config/newYearConfig';

export type ActId = 1 | 2 | 3 | 4;

interface WeixinJSBridgeLike {
  invoke?: (api: string, opts: Record<string, unknown>, cb: () => void) => void;
}

/**
 * 背景音乐（public/bgm-yuki.mp3）与 Web Audio API 漫画交互拟声引擎
 * - BGM 使用原生 HTMLAudioElement 流式循环播放，不打进 Base64，加快微信打开速度
 * - 默认音量 0.35（可在 newYearConfig.ts 通过 bgmVolume 调整），柔和不盖过读信体验
 * - 完整保留微信内置浏览器 WeixinJSBridgeReady 与首次手势解锁兼容
 * - 交互音效（SFX）继续由 Web Audio API 实时合成，零外部依赖
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private delayIn: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private bgmAudio: HTMLAudioElement | null = null;
  private readonly bgmVolume: number;

  private currentAct: ActId = 1;
  private muted = false;
  private unlocked = false;

  private listeners: Set<(muted: boolean) => void> = new Set();

  constructor() {
    const rawVol = NEW_YEAR_CONFIG.bgmVolume ?? 0.35;
    this.bgmVolume = Math.max(0, Math.min(1, rawVol));

    if (typeof window !== 'undefined') {
      const bgmUrl = NEW_YEAR_CONFIG.customBgmUrl?.trim() || './bgm-yuki.mp3';
      this.initBgmAudio(bgmUrl);
      this.bindAutoUnlock();
    }
  }

  private initBgmAudio(url: string) {
    try {
      const audio = new Audio(url);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.bgmVolume;
      audio.setAttribute('playsinline', 'true');
      audio.setAttribute('webkit-playsinline', 'true');
      this.bgmAudio = audio;
    } catch {
      this.bgmAudio = null;
    }
  }

  private playBgmIfAllowed() {
    if (!this.bgmAudio || this.muted) return;
    this.bgmAudio.volume = this.bgmVolume;
    if (this.bgmAudio.paused) {
      const p = this.bgmAudio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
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

    // 若微信桥已提前注入，主动触发一次网络状态回调以尝试解锁音频
    const bridge = (window as unknown as { WeixinJSBridge?: WeixinJSBridgeLike }).WeixinJSBridge;
    if (bridge && typeof bridge.invoke === 'function') {
      try {
        bridge.invoke('getNetworkType', {}, unlockHandler);
      } catch {
        // ignore bridge invoke errors outside WeChat
      }
    }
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

      const sfx = ctx.createGain();
      sfx.gain.setValueAtTime(0.85, ctx.currentTime);
      sfx.connect(master);
      this.sfxGain = sfx;

      // 温暖冬夜木屋延迟混响总线（仅服务于交互拟声与钟声，带低通滤波去除高频毛刺）
      const delayInput = ctx.createGain();
      delayInput.gain.setValueAtTime(0.28, ctx.currentTime);

      const delayNode = ctx.createDelay(1.0);
      delayNode.delayTime.setValueAtTime(0.27, ctx.currentTime);

      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(1150, ctx.currentTime);

      const feedback = ctx.createGain();
      feedback.gain.setValueAtTime(0.24, ctx.currentTime);

      delayInput.connect(delayNode);
      delayNode.connect(delayFilter);
      delayFilter.connect(sfx);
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
      // 柔和粉红噪声近似
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.12;
    }
    return buffer;
  }

  public unlock() {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    this.unlocked = true;
    this.playBgmIfAllowed();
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
    if (ctx) {
      if (!mute && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      if (this.masterGain) {
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(mute ? 0.0001 : 0.85, now, 0.16);
      }
    }

    if (mute) {
      this.bgmAudio?.pause();
    } else {
      this.unlocked = true;
      this.playBgmIfAllowed();
    }

    this.listeners.forEach((fn) => fn(this.muted));
  }

  public setAct(act: ActId) {
    if (this.currentAct === act) return;
    const prevAct = this.currentAct;
    this.currentAct = act;

    const ctx = this.ensureContext();
    if (ctx && act === 3 && prevAct !== 3) {
      this.playTempleBell(ctx.currentTime + 0.08);
    }
  }

  // MIDI 音高转频率
  private midiToFreq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  /**
   * 轻巧银铃泛音（仅用于交互反馈 SFX）
   */
  private playMusicBoxNote(midi: number, time: number, velocity = 0.22, duration = 1.8) {
    const ctx = this.ctx;
    if (!ctx || !this.sfxGain || !this.delayIn) return;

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
    filter.connect(this.sfxGain);
    filter.connect(this.delayIn);

    oscMain.start(time);
    oscChime.start(time);
    oscMain.stop(time + duration + 0.05);
    oscChime.stop(time + 0.15);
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

    this.playWoodTap(now, 920, 0.26);
    this.playWoodTap(now + 0.025, 1180, 0.2);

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

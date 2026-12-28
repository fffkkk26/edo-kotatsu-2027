import React, { useEffect, useRef, useState } from 'react';
import { NEW_YEAR_CONFIG } from '../../config/newYearConfig';
import { soundEngine } from '../../audio/soundEngine';
import { KatsuraCharacter, KatsuraMood } from '../svg/KatsuraCharacter';
import { RilakkumaCharacter } from '../svg/RilakkumaCharacter';
import { KiiroitoriCharacter } from '../svg/KiiroitoriCharacter';
import {
  MikanJustawayBasket,
  TeaAndDangoSet,
  WindowElizabeth,
} from '../svg/GuestEasterEggs';
import { BubbleVariant, MangaBubble, MangaSfxWord } from '../manga/MangaBubble';

export type EasterEggKey =
  | 'katsuraSign'
  | 'katsuraCombo'
  | 'rilakkumaMochi'
  | 'kiiroPuff'
  | 'desktopGuest';

interface Act2Props {
  unlockedEggs: Record<EasterEggKey, boolean>;
  onUnlockEgg: (egg: EasterEggKey) => void;
  onStartFireworks: () => void;
  onGoToOmikuji: () => void;
}

interface ActiveDialogue {
  target: 'katsura' | 'rilakkuma' | 'kiiroitori';
  text: string;
  variant: BubbleVariant;
  speaker: string;
}

interface ActiveSfx {
  id: number;
  text: string;
  posClass: string;
  color: string;
}

/**
 * 幕二：核心互动舞台 —— 江户暖桌屋
 * - 窗外三层视差飘雪与淡樱粉冬梅花瓣 Canvas + 远方江户屋檐暖窗
 * - 顶部 2027 实时跨年倒计时 + 「桂等不及了 · 提前放烟花」按钮
 * - 左下角 5 枚淡粉梅花印记记录 5 个互动彩蛋，集齐解锁隐藏樱花雨烟花
 * - 全角色原作交互、三连击日漫速度线特写分镜、弹性拉丝烤年糕、鼻孔喷气与客串彩蛋
 */
export const Act2KotatsuRoom: React.FC<Act2Props> = ({
  unlockedEggs,
  onUnlockEgg,
  onStartFireworks,
  onGoToOmikuji,
}) => {
  const windowCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // 2027 跨年实时倒计时
  const [countdownText, setCountdownText] = useState<string>('待机计算中…');
  const zeroTriggeredRef = useRef(false);

  // 角色情绪与动作状态
  const [katsuraMood, setKatsuraMood] = useState<KatsuraMood>('calm');
  const [kiiroAngry, setKiiroAngry] = useState(false);
  const [kiiroFrizzy, setKiiroFrizzy] = useState(false);
  const [justawayTicking, setJustawayTicking] = useState(false);
  const [justawayPopping, setJustawayPopping] = useState(false);
  const [elizabethSign, setElizabethSign] = useState<string | null>(null);
  const [showEggHint, setShowEggHint] = useState(false);

  // 当前对话框与浮动拟声词
  const [dialogue, setDialogue] = useState<ActiveDialogue>({
    target: 'katsura',
    text: NEW_YEAR_CONFIG.katsuraLines[0],
    variant: 'normal',
    speaker: '桂小太郎',
  });
  const [sfxList, setSfxList] = useState<ActiveSfx[]>([]);

  // 连击与联动状态追踪
  const katsuraTapTimesRef = useRef<number[]>([]);
  const lastClickedRilakkumaRef = useRef<number>(0);
  const lineIndexRef = useRef({ katsura: 0, rilakkuma: 0, kiiro: 0, elizabeth: 0 });
  const katsuraTimerRef = useRef<number | null>(null);
  const elizabethTimerRef = useRef<number | null>(null);

  // 统计已集齐的梅花彩蛋数量
  const eggKeys: EasterEggKey[] = [
    'katsuraSign',
    'katsuraCombo',
    'rilakkumaMochi',
    'kiiroPuff',
    'desktopGuest',
  ];
  const unlockedCount = eggKeys.filter((k) => unlockedEggs[k]).length;
  const allUnlocked = unlockedCount === 5;

  const spawnSfx = (text: string, posClass: string, color = '#D95843') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setSfxList((prev) => [...prev.slice(-3), { id, text, posClass, color }]);
    window.setTimeout(() => {
      setSfxList((prev) => prev.filter((item) => item.id !== id));
    }, 1400);
  };

  // 实时倒计时逻辑
  useEffect(() => {
    const targetMs = new Date(NEW_YEAR_CONFIG.targetNewYearIso).getTime();

    const tick = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setCountdownText('2027 零点已至！');
        if (!zeroTriggeredRef.current) {
          zeroTriggeredRef.current = true;
          onStartFireworks();
        }
        return;
      }

      const totalSec = Math.floor(diff / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;

      const pad = (n: number) => String(n).padStart(2, '0');
      if (days > 0) {
        setCountdownText(`${days}天 ${pad(hours)}:${pad(mins)}:${pad(secs)}`);
      } else {
        setCountdownText(`${pad(hours)}:${pad(mins)}:${pad(secs)}`);
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [onStartFireworks]);

  // 窗外三层视差飘雪 + 淡樱粉冬梅花瓣 Canvas
  useEffect(() => {
    const canvas = windowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let w = 0;
    let h = 0;

    interface Flake {
      x: number;
      y: number;
      layer: 1 | 2 | 3;
      r: number;
      vx: number;
      vy: number;
      phase: number;
      isPetal: boolean;
    }

    const flakes: Flake[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || 320;
      h = canvas.clientHeight || 200;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 48; i++) {
      const layer = ((i % 3) + 1) as 1 | 2 | 3;
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        layer,
        r: layer === 1 ? 1.3 : layer === 2 ? 2.2 : 3.2,
        vx: (layer * 0.12) * (Math.random() > 0.5 ? 1 : -1),
        vy: layer === 1 ? 0.3 : layer === 2 ? 0.55 : 0.9,
        phase: Math.random() * Math.PI * 2,
        isPetal: i % 11 === 0,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.phase += 0.025;
        f.x += f.vx + Math.sin(f.phase) * (0.18 * f.layer);
        f.y += f.vy;

        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        if (f.x > w + 8) f.x = -8;
        if (f.x < -8) f.x = w + 8;

        if (f.isPetal) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.phase);
          ctx.fillStyle = 'rgba(242, 184, 181, 0.9)';
          ctx.beginPath();
          ctx.ellipse(0, 0, 3.8, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          const alpha = f.layer === 1 ? 0.45 : f.layer === 2 ? 0.72 : 0.92;
          ctx.fillStyle = `rgba(252, 246, 232, ${alpha})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // 1. 点击桂小太郎（三连击举牌特写 / 刚点完轻松熊触发星星眼联动 / 常规切换原作台词）
  const handleKatsuraClick = () => {
    if (katsuraMood === 'signCutIn') return;

    const now = Date.now();
    const recentTaps = katsuraTapTimesRef.current.filter((t) => now - t < 1150);
    recentTaps.push(now);
    katsuraTapTimesRef.current = recentTaps;

    // 彩蛋 1：连续快速点击 3 次 -> 高光速度线分镜「不是假发，是桂！」
    if (recentTaps.length >= 3) {
      katsuraTapTimesRef.current = [];
      if (katsuraTimerRef.current) window.clearTimeout(katsuraTimerRef.current);

      soundEngine.playKatsuraCutIn();
      setKatsuraMood('signCutIn');
      onUnlockEgg('katsuraSign');
      spawnSfx('唰!!', 'left-[14%] top-[28%] sm:left-[24%] sm:top-[24%]', '#D95843');
      setDialogue({
        target: 'katsura',
        text: NEW_YEAR_CONFIG.katsuraSignLine,
        variant: 'burst',
        speaker: '桂小太郎',
      });

      katsuraTimerRef.current = window.setTimeout(() => {
        setKatsuraMood('calm');
      }, 2400);
      return;
    }

    // 彩蛋 2：刚点过轻松熊（8秒内）再点桂 -> 星星眼与爱心气泡反差萌
    if (now - lastClickedRilakkumaRef.current < 8000 && lastClickedRilakkumaRef.current > 0) {
      lastClickedRilakkumaRef.current = 0;
      if (katsuraTimerRef.current) window.clearTimeout(katsuraTimerRef.current);

      soundEngine.playSparkleHeart();
      setKatsuraMood('starryLove');
      onUnlockEgg('katsuraCombo');
      spawnSfx('心动✦', 'left-[18%] top-[32%] sm:left-[26%] sm:top-[26%]', '#E06368');
      setDialogue({
        target: 'katsura',
        text: NEW_YEAR_CONFIG.katsuraRilakkumaComboLine,
        variant: 'normal',
        speaker: '桂小太郎',
      });

      katsuraTimerRef.current = window.setTimeout(() => {
        setKatsuraMood('calm');
      }, 2600);
      return;
    }

    // 常规点击：切换桂的跨年待机语录
    soundEngine.playBubbleTap();
    lineIndexRef.current.katsura =
      (lineIndexRef.current.katsura + 1) % NEW_YEAR_CONFIG.katsuraLines.length;
    setDialogue({
      target: 'katsura',
      text: NEW_YEAR_CONFIG.katsuraLines[lineIndexRef.current.katsura],
      variant: 'normal',
      speaker: '桂小太郎',
    });
  };

  // 2. 点击轻松熊身体（记录联动时间戳 + 弹出云朵内心框）
  const handleRilakkumaClick = () => {
    lastClickedRilakkumaRef.current = Date.now();
    soundEngine.playBubbleTap();
    lineIndexRef.current.rilakkuma =
      (lineIndexRef.current.rilakkuma + 1) % NEW_YEAR_CONFIG.rilakkumaLines.length;
    setDialogue({
      target: 'rilakkuma',
      text: NEW_YEAR_CONFIG.rilakkumaLines[lineIndexRef.current.rilakkuma],
      variant: 'cloud',
      speaker: '轻松熊',
    });
  };

  // 彩蛋 3：轻松熊烤年糕拖拽拉丝 & 回弹
  const handleMochiStretchSfx = () => {
    lastClickedRilakkumaRef.current = Date.now();
    spawnSfx('滋溜—', 'right-[16%] top-[36%] sm:right-[24%] sm:top-[32%]', '#C77A3B');
  };

  const handleMochiSnapped = () => {
    lastClickedRilakkumaRef.current = Date.now();
    soundEngine.playMochiSnap();
    onUnlockEgg('rilakkumaMochi');
    spawnSfx('啵！', 'right-[14%] top-[33%] sm:right-[22%] sm:top-[28%]', '#D95843');
    setDialogue({
      target: 'rilakkuma',
      text: NEW_YEAR_CONFIG.rilakkumaMochiStretchLine,
      variant: 'cloud',
      speaker: '轻松熊',
    });
  };

  const handleRilakkumaZipper = () => {
    lastClickedRilakkumaRef.current = Date.now();
    soundEngine.playZipperSlide();
    spawnSfx('刺啦～', 'right-[8%] top-[42%] sm:right-[16%] sm:top-[36%]', '#4B8BB2');
    setDialogue({
      target: 'rilakkuma',
      text: NEW_YEAR_CONFIG.rilakkumaZipperLine,
      variant: 'cloud',
      speaker: '轻松熊',
    });
  };

  // 彩蛋 4：点击鼻孔鸡跺脚喷白气
  const handleKiiroClick = () => {
    soundEngine.playKiiroPuff();
    setKiiroAngry(true);
    onUnlockEgg('kiiroPuff');
    spawnSfx('噗嘶!!', 'left-[10%] bottom-[34%] sm:left-[18%] sm:bottom-[32%]', '#D95843');

    const line = NEW_YEAR_CONFIG.kiiroitoriLines[lineIndexRef.current.kiiro];
    lineIndexRef.current.kiiro =
      (lineIndexRef.current.kiiro + 1) % NEW_YEAR_CONFIG.kiiroitoriLines.length;

    setDialogue({
      target: 'kiiroitori',
      text: line,
      variant: 'burst',
      speaker: '鼻孔鸡',
    });

    window.setTimeout(() => {
      setKiiroAngry(false);
    }, 1100);
  };

  // 彩蛋 5A：点击橘子筐里的 Justaway 滴答微爆 + 炸翘鼻孔鸡两根毛
  const handleJustawayClick = () => {
    if (justawayTicking || justawayPopping) return;
    soundEngine.playJustawayPop();
    setJustawayTicking(true);
    onUnlockEgg('desktopGuest');

    window.setTimeout(() => {
      setJustawayTicking(false);
      setJustawayPopping(true);
      setKiiroFrizzy(true);
      spawnSfx('砰!!', 'left-[44%] bottom-[36%]', '#D95843');
      setDialogue({
        target: 'kiiroitori',
        text: '噗嘶！！杰士塔威把我的头顶呆毛炸翘啦！！',
        variant: 'burst',
        speaker: '鼻孔鸡',
      });

      window.setTimeout(() => {
        setJustawayPopping(false);
        setKiiroFrizzy(false);
      }, 1750);
    }, 360);
  };

  // 彩蛋 5B：点击窗台偷偷露头的伊丽莎白举牌夸奖
  const handleElizabethClick = () => {
    soundEngine.playBubbleTap();
    onUnlockEgg('desktopGuest');
    const sign = NEW_YEAR_CONFIG.elizabethSigns[lineIndexRef.current.elizabeth];
    lineIndexRef.current.elizabeth =
      (lineIndexRef.current.elizabeth + 1) % NEW_YEAR_CONFIG.elizabethSigns.length;

    setElizabethSign(sign);
    spawnSfx('举牌!', 'right-[14%] top-[20%] sm:right-[20%]', '#385A8F');

    if (elizabethTimerRef.current) window.clearTimeout(elizabethTimerRef.current);
    elizabethTimerRef.current = window.setTimeout(() => {
      setElizabethSign(null);
    }, 3600);
  };

  return (
    <div className="touch-none-strict relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#FCF6E8] p-2 sm:p-4">
      {/* 漫画单行本主画框舞台 */}
      <div className="relative mx-auto flex h-full w-full max-w-5xl flex-col justify-between overflow-hidden rounded-lg border-[2.8px] border-[#2E2420] bg-[#EFE3CA] shadow-[4px_5px_0_rgba(46,36,32,0.16)]">
        {/* ==================== 顶部：2027 实时倒计时 + 提前放烟花按钮 ==================== */}
        <header className="relative z-30 flex flex-wrap items-center justify-between gap-2 px-2.5 pt-2.5 pr-24 sm:px-5 sm:pt-3.5 sm:pr-32">
          {/* 倒计时漫画牌 */}
          <div className="manga-panel-soft flex items-center gap-2 rounded-md px-3 py-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#D95843]" />
            <div>
              <div className="text-[10px] font-bold tracking-widest text-[#7A5B43]">
                2027 除夕待机倒计时
              </div>
              <div className="font-serif text-sm font-black tracking-wider text-[#2E2420] sm:text-base">
                {countdownText}
              </div>
            </div>
          </div>

          {/* 桂等不及了 · 提前放烟花 */}
          <button
            type="button"
            onClick={onStartFireworks}
            className="group flex items-center gap-1.5 rounded-full border-[2.2px] border-[#2E2420] bg-[#D95843] px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#FFFDF7] shadow-[2.5px_2.5px_0_#2E2420] transition-transform hover:scale-[1.03] active:scale-95 sm:px-4 sm:py-2 sm:text-[13px]"
          >
            {/* 手绘火花 SVG 小图标（绝不用 Emoji） */}
            <svg width="15" height="15" viewBox="0 0 20 20" className="shrink-0">
              <path
                d="M 10,1 L 11.8,7.5 L 18.5,9.5 L 11.8,11.5 L 10,18 L 8.2,11.5 L 1.5,9.5 L 8.2,7.5 Z"
                fill="#FFE4B5"
              />
            </svg>
            <span>桂等不及了 · 提前放烟花</span>
          </button>
        </header>

        {/* ==================== 桂三连击高光日漫速度线特写分镜背景层 ==================== */}
        {katsuraMood === 'signCutIn' && (
          <div className="pointer-events-none absolute inset-x-0 top-14 z-20 h-[56%] overflow-hidden border-y-[3.5px] border-[#2E2420] bg-[#FCF6E8]">
            <div className="bg-halftone-sakura absolute inset-0 opacity-75" />
            <svg
              viewBox="0 0 800 400"
              preserveAspectRatio="none"
              className="animate-speedlines absolute inset-0 h-full w-full"
            >
              {Array.from({ length: 36 }).map((_, idx) => {
                const angle = (idx / 36) * Math.PI * 2;
                const x1 = 260 + Math.cos(angle) * 115;
                const y1 = 210 + Math.sin(angle) * 90;
                const x2 = 260 + Math.cos(angle) * 650;
                const y2 = 210 + Math.sin(angle) * 450;
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#2E2420"
                    strokeWidth={idx % 3 === 0 ? '3.2' : '1.4'}
                    strokeOpacity={idx % 2 === 0 ? '0.32' : '0.18'}
                  />
                );
              })}
            </svg>
            <div className="absolute right-4 top-3 rotate-2 rounded-sm border-[2.2px] border-[#2E2420] bg-[#FFFDF7] px-2.5 py-0.5 font-serif text-xs font-black tracking-widest text-[#D95843] shadow-[2px_2px_0_#2E2420]">
              攘夷待机 · 特写分镜
            </div>
          </div>
        )}

        {/* ==================== 室内墙面、挂轴与雪见木窗（含视差飘雪 & 伊丽莎白） ==================== */}
        <div className="relative flex-1">
          {/* 江户和室木柱与横梁 */}
          <div className="pointer-events-none absolute inset-x-0 top-2 h-3 border-y-[2px] border-[#2E2420] bg-[#845C3E]" />
          <div className="pointer-events-none absolute inset-y-0 left-3 w-3 border-x-[2px] border-[#2E2420] bg-[#845C3E] sm:left-7 sm:w-4" />

          {/* 左侧墙面和风跨年小挂轴 */}
          <div className="pointer-events-none absolute left-7 top-8 hidden flex-col items-center sm:flex md:left-14">
            <div className="h-1.5 w-16 rounded-full border border-[#2E2420] bg-[#5C3D28]" />
            <div className="flex h-32 w-14 flex-col items-center justify-between border-[2px] border-[#2E2420] bg-[#FCF6E8] py-2.5 shadow-[2px_2px_0_rgba(46,36,32,0.14)]">
              <span className="font-serif text-[10px] tracking-widest text-[#D95843]">丁未</span>
              <span
                className="font-serif text-base font-bold leading-tight text-[#2E2420]"
                style={{ writingMode: 'vertical-rl' }}
              >
                迎春待机
              </span>
              <span className="h-2.5 w-2.5 rounded-sm border border-[#D95843] text-[7px] leading-[9px] text-[#D95843]">
                吉
              </span>
            </div>
            <div className="h-1.5 w-16 rounded-full border border-[#2E2420] bg-[#5C3D28]" />
          </div>

          {/* 右中宽幅江户雪见木窗（远方江户暖窗 + 冬梅 + 三层视差飘雪 + 偷看的伊丽莎白） */}
          <div className="absolute right-3 top-6 h-[175px] w-[66%] max-w-[440px] rounded-sm border-[3.5px] border-[#2E2420] bg-gradient-to-b from-[#1C2740] via-[#243352] to-[#2B3B5C] p-1.5 shadow-[3px_3px_0_rgba(46,36,32,0.16)] sm:right-10 sm:top-7 sm:h-[215px] sm:w-[56%]">
            <div className="relative h-full w-full overflow-hidden border-[2px] border-[#2E2420]">
              {/* 窗外远方江户屋檐剪影与暖黄灯火 */}
              <svg
                viewBox="0 0 400 180"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                {/* 弯月与微星 */}
                <circle cx="64" cy="36" r="13" fill="#FFE4B5" fillOpacity="0.9" />
                <circle cx="70" cy="33" r="11" fill="#1F2C47" />
                <circle cx="140" cy="28" r="1.5" fill="#FCF6E8" />
                <circle cx="245" cy="22" r="1.8" fill="#FFE4B5" />
                <circle cx="320" cy="40" r="1.3" fill="#FCF6E8" />

                {/* 远方积雪江户町屋屋顶与温暖小窗 */}
                <path
                  d="M 0,152 L 42,130 L 98,148 L 136,124 L 210,145 L 256,126 L 325,146 L 368,128 L 400,142 L 400,180 L 0,180 Z"
                  fill="#151E31"
                />
                <path
                  d="M 2,152 L 42,130 L 96,147 M 136,124 L 208,145 M 256,126 L 324,146"
                  fill="none"
                  stroke="#DCE5F2"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {/* 远处人家温暖灯窗 */}
                <rect x="46" y="148" width="9" height="7" rx="1" fill="#F6B06C" opacity="0.85" />
                <rect x="158" y="145" width="11" height="7" rx="1" fill="#FFE4B5" opacity="0.8" />
                <rect x="173" y="145" width="8" height="7" rx="1" fill="#F6B06C" opacity="0.75" />
                <rect x="275" y="146" width="10" height="7" rx="1" fill="#F6B06C" opacity="0.85" />

                {/* 窗角斜伸的冬梅花枝 */}
                <path
                  d="M 400,18 Q 342,32 302,64 M 355,29 Q 336,16 316,18"
                  fill="none"
                  stroke="#3A2822"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle cx="302" cy="64" r="6.5" fill="#F2B8B5" stroke="#2E2420" strokeWidth="1.6" />
                <circle cx="302" cy="64" r="2" fill="#FFE4B5" />
                <circle cx="332" cy="44" r="5.5" fill="#D95843" stroke="#2E2420" strokeWidth="1.5" />
                <circle cx="316" cy="18" r="5" fill="#F2B8B5" stroke="#2E2420" strokeWidth="1.5" />
              </svg>

              {/* 窗外三层视差飘雪 Canvas */}
              <canvas
                ref={windowCanvasRef}
                className="pointer-events-none absolute inset-0 h-full w-full"
              />

              {/* 木窗中梃格条 */}
              <div className="pointer-events-none absolute inset-y-0 left-1/3 w-[3px] bg-[#5C3D28]" />
            </div>

            {/* 窗台边偷偷露头的伊丽莎白（可点彩蛋） */}
            <WindowElizabeth
              signText={elizabethSign}
              onClick={handleElizabethClick}
              className="absolute -bottom-1 right-4 z-20 h-[56px] w-[68px] sm:right-6 sm:h-[66px] sm:w-[80px]"
            />
          </div>

          {/* ==================== 榻榻米地面与江户暖桌全角色互动舞台 ==================== */}
          <div className="absolute inset-x-0 bottom-0 h-[62%] sm:h-[64%]">
            {/* 榻榻米地板背景 */}
            <div
              className="absolute inset-x-0 bottom-0 h-[68%] border-t-[3px] border-[#2E2420]"
              style={{
                backgroundColor: '#DFD3B6',
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(46,36,32,0.045) 0px, rgba(46,36,32,0.045) 1px, transparent 1px, transparent 5px)',
              }}
            >
              {/* 榻榻米墨绿织锦边 */}
              <div className="mt-16 h-2.5 w-full border-y-[1.8px] border-[#2E2420] bg-[#526B50]/80" />
            </div>

            {/* 暖桌室内呼吸暖光晕 */}
            <div
              className="animate-lantern pointer-events-none absolute bottom-6 left-1/2 h-64 w-[88%] -translate-x-1/2 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(246,176,108,0.34) 0%, rgba(255,228,181,0.12) 55%, rgba(246,176,108,0) 76%)',
              }}
            />

            {/* 核心角色与暖桌容器（横竖屏自适应黄金比例） */}
            <div className="relative mx-auto h-full w-full max-w-3xl">
              {/* --- 角色气泡对话层（自动对齐当前说话角色） --- */}
              <div
                className={`pointer-events-none absolute z-30 transition-all duration-200 ${
                  dialogue.target === 'katsura'
                    ? 'left-3 -top-6 sm:left-10 sm:-top-8'
                    : dialogue.target === 'rilakkuma'
                      ? 'right-3 -top-5 sm:right-10 sm:-top-7'
                      : 'left-3 bottom-[44%] sm:left-8 sm:bottom-[46%]'
                }`}
              >
                <MangaBubble
                  text={dialogue.text}
                  variant={dialogue.variant}
                  speakerTag={dialogue.speaker}
                  tail={
                    dialogue.target === 'rilakkuma'
                      ? 'bottom-right'
                      : 'bottom-left'
                  }
                />
              </div>

              {/* --- 手绘拟声词特效层 --- */}
              {sfxList.map((sfx) => (
                <div key={sfx.id} className={`pointer-events-none absolute z-40 ${sfx.posClass}`}>
                  <MangaSfxWord text={sfx.text} color={sfx.color} />
                </div>
              ))}

              {/* --- 左侧暖桌后：桂小太郎 --- */}
              <KatsuraCharacter
                mood={katsuraMood}
                signText={NEW_YEAR_CONFIG.katsuraSignText}
                onClick={handleKatsuraClick}
                className="absolute bottom-[27%] left-[2%] z-20 h-[205px] w-[195px] sm:bottom-[26%] sm:left-[7%] sm:h-[265px] sm:w-[255px]"
              />

              {/* --- 右侧暖桌被里：轻松熊（含可拖拽烤年糕与背后波点小拉链） --- */}
              <RilakkumaCharacter
                onBodyClick={handleRilakkumaClick}
                onMochiStretched={handleMochiSnapped}
                onStretchSfx={handleMochiStretchSfx}
                onZipperToggle={handleRilakkumaZipper}
                className="absolute bottom-[25%] right-[1%] z-20 h-[185px] w-[198px] sm:bottom-[24%] sm:right-[6%] sm:h-[240px] sm:w-[258px]"
              />

              {/* --- 中央前景：江户红白格纹被暖桌（Kotatsu） --- */}
              <div className="pointer-events-none absolute bottom-[6%] left-1/2 z-20 h-[36%] w-[90%] -translate-x-1/2 sm:h-[38%] sm:w-[82%]">
                <svg
                  viewBox="0 0 640 210"
                  preserveAspectRatio="none"
                  className="h-full w-full overflow-visible"
                >
                  {/* 暖桌底部暖橘发热灯柔光 */}
                  <ellipse cx="320" cy="176" rx="250" ry="26" fill="url(#lantern-warm-glow)" />

                  {/* 红白格纹暖桌棉被（裙摆自然铺在榻榻米上） */}
                  <path
                    d="M 86,56 L 554,56 C 594,95 620,148 626,184 C 520,204 120,204 14,184 C 20,148 46,95 86,56 Z"
                    fill="url(#kotatsu-gingham)"
                    stroke="#2E2420"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  {/* 棉被褶皱手绘线 */}
                  <path
                    d="M 145,86 Q 124,138 112,186 M 320,90 Q 318,142 320,192 M 495,86 Q 516,138 528,186"
                    fill="none"
                    stroke="#2E2420"
                    strokeOpacity="0.28"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />

                  {/* 胡桃木暖桌桌面 */}
                  <path
                    d="M 102,28 L 538,28 L 574,74 L 66,74 Z"
                    fill="#784E32"
                    stroke="#2E2420"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  {/* 桌面厚度立体边 */}
                  <path
                    d="M 66,74 L 574,74 L 570,86 L 70,86 Z"
                    fill="#573722"
                    stroke="#2E2420"
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                  />
                  {/* 桌面温润木纹高光 */}
                  <line
                    x1="130"
                    y1="42"
                    x2="510"
                    y2="42"
                    stroke="#966846"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>

                {/* 桌面中央：蜜柑竹筐与 Justaway（开启点击交互） */}
                <MikanJustawayBasket
                  ticking={justawayTicking}
                  popping={justawayPopping}
                  onClick={handleJustawayClick}
                  className="pointer-events-auto absolute -top-11 left-[44%] h-[84px] w-[92px] -translate-x-1/2 sm:-top-14 sm:h-[105px] sm:w-[115px]"
                />

                {/* 桌面右侧：参考图同款三色团子碟 & 鼻孔鸡白瓷绿茶杯 */}
                <TeaAndDangoSet className="pointer-events-none absolute -top-6 left-[60%] h-[52px] w-[92px] sm:-top-8 sm:left-[62%] sm:h-[64px] sm:w-[112px]" />

                {/* 桌角呼吸发光迷你和纸行灯 */}
                <div className="pointer-events-none absolute -top-9 right-[6%] sm:-top-11 sm:right-[8%]">
                  <div className="relative">
                    <div
                      className="animate-lantern absolute -inset-4 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(255,228,181,0.75) 0%, rgba(246,176,108,0) 72%)',
                      }}
                    />
                    <svg width="36" height="50" viewBox="0 0 42 58" className="relative">
                      <rect
                        x="7"
                        y="8"
                        width="28"
                        height="40"
                        rx="3"
                        fill="#FFE4B5"
                        stroke="#2E2420"
                        strokeWidth="2.6"
                      />
                      <rect x="11" y="13" width="20" height="30" fill="#F6B06C" fillOpacity="0.45" />
                      <line x1="7" y1="28" x2="35" y2="28" stroke="#2E2420" strokeWidth="1.8" />
                      <rect x="4" y="48" width="34" height="5" rx="1.5" fill="#573722" stroke="#2E2420" strokeWidth="2.2" />
                      <rect x="5" y="4" width="32" height="4" rx="1.5" fill="#573722" stroke="#2E2420" strokeWidth="2.2" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* --- 前景左侧榻榻米旁：系红白头巾拿小扫把的鼻孔鸡 --- */}
              <KiiroitoriCharacter
                angryPuff={kiiroAngry}
                frizzyHair={kiiroFrizzy}
                onClick={handleKiiroClick}
                className="absolute bottom-[6%] left-[3%] z-30 h-[98px] w-[98px] sm:bottom-[7%] sm:left-[7%] sm:h-[126px] sm:w-[126px]"
              />
            </div>
          </div>
        </div>

        {/* ==================== 底部栏：左下角 5 枚淡粉梅花彩蛋印记 + 抽签直达入口 ==================== */}
        <footer className="relative z-30 flex flex-wrap items-center justify-between gap-2 px-3 pb-2.5 pt-1 sm:px-5 sm:pb-3">
          {/* 5 枚淡粉梅花彩蛋收集条 */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEggHint((v) => !v)}
              className="manga-panel-soft flex items-center gap-1.5 rounded-full px-3 py-1 transition-transform active:scale-95"
              title="点击查看暖桌屋彩蛋线索"
            >
              <div className="flex items-center gap-1">
                {eggKeys.map((key) => {
                  const active = unlockedEggs[key];
                  return (
                    <svg
                      key={key}
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      className={`transition-transform duration-300 ${
                        active ? 'scale-110' : 'opacity-45'
                      }`}
                    >
                      {[0, 72, 144, 216, 288].map((deg) => (
                        <circle
                          key={deg}
                          cx={12 + Math.cos((deg * Math.PI) / 180) * 5}
                          cy={12 + Math.sin((deg * Math.PI) / 180) * 5}
                          r="3.7"
                          fill={active ? '#F2B8B5' : '#EFE3CA'}
                          stroke="#2E2420"
                          strokeWidth="1.4"
                        />
                      ))}
                      <circle
                        cx="12"
                        cy="12"
                        r="2.4"
                        fill={active ? '#D95843' : '#D5C7AD'}
                      />
                    </svg>
                  );
                })}
              </div>

              <span className="ml-0.5 text-[11px] font-bold text-[#2E2420]">
                {allUnlocked
                  ? '全彩蛋达成 · 已解锁隐藏樱花雨烟花！'
                  : `冬梅印记 ${unlockedCount}/5`}
              </span>
            </button>

            {/* 轻触梅花条弹出的漫画小线索卡片 */}
            {showEggHint && (
              <div className="animate-manga-pop manga-panel absolute bottom-10 left-0 z-40 w-64 rounded-lg p-2.5 text-[11.5px] leading-relaxed text-[#2E2420]">
                <div className="mb-1 flex items-center justify-between font-bold text-[#D95843]">
                  <span>暖桌屋 5 枚冬梅彩蛋线索</span>
                  <button
                    type="button"
                    onClick={() => setShowEggHint(false)}
                    className="px-1 text-[#2E2420]"
                  >
                    ✕
                  </button>
                </div>
                <ul className="space-y-0.5 text-[11px]">
                  <li>{unlockedEggs.katsuraSign ? '✦' : '○'} 连续快点桂 3 次触发举牌分镜</li>
                  <li>{unlockedEggs.katsuraCombo ? '✦' : '○'} 先摸摸轻松熊，再点桂看反差萌</li>
                  <li>{unlockedEggs.rilakkumaMochi ? '✦' : '○'} 按住拖拽轻松熊手里的烤年糕拉丝</li>
                  <li>{unlockedEggs.kiiroPuff ? '✦' : '○'} 点鼻孔鸡看它气鼓鼓鼻孔喷白气</li>
                  <li>{unlockedEggs.desktopGuest ? '✦' : '○'} 点橘子筐杰士塔威或窗台伊丽莎白</li>
                </ul>
              </div>
            )}
          </div>

          {/* 右下角轻巧操作提示 / 御神签直达 */}
          <div className="flex items-center gap-2">
            <span className="hidden text-[11px] font-medium text-[#6D533F] md:inline">
              提示：试试按住年糕拉丝、快点桂三次或摸摸背后小拉链
            </span>
            <button
              type="button"
              onClick={onGoToOmikuji}
              className="manga-panel-soft rounded-full px-3 py-1 text-[11.5px] font-bold text-[#2E2420] transition-transform hover:scale-105 active:scale-95"
            >
              新年御神签 & 信笺 →
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

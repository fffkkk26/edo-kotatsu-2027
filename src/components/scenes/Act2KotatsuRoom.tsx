import React, { useEffect, useRef, useState } from 'react';
import edoRoomBgUrl from '../../assets/art/edo_room_bg.webp';
import kotatsuTableUrl from '../../assets/art/kotatsu_table.webp';
import katsuraCalmUrl from '../../assets/art/katsura_calm.webp';
import rilakkumaUrl from '../../assets/art/rilakkuma_main.webp';
import kiiroUrl from '../../assets/art/kiiroitori_main.webp';
import elizabethUrl from '../../assets/art/elizabeth.webp';
import { NEW_YEAR_CONFIG } from '../../config/newYearConfig';
import { soundEngine } from '../../audio/soundEngine';
import { KatsuraCharacter, KatsuraMood } from '../svg/KatsuraCharacter';
import { RilakkumaCharacter } from '../svg/RilakkumaCharacter';
import { KiiroitoriCharacter } from '../svg/KiiroitoriCharacter';
import { MikanJustawayBasket, WindowElizabeth } from '../svg/GuestEasterEggs';
import { MangaSfxWord } from '../manga/MangaBubble';

export type EasterEggKey =
  | 'katsuraSign'
  | 'rilakkumaMochi'
  | 'kiiroPuff'
  | 'katsuraCombo'
  | 'desktopGuest';

interface Act2Props {
  unlockedEggs: Record<EasterEggKey, boolean>;
  onUnlockEgg: (egg: EasterEggKey) => void;
  onStartFireworks: () => void;
}

interface StoryDialogue {
  speaker: string;
  avatar: string;
  badgeColor: string;
  text: string;
}

interface ActiveSfx {
  id: number;
  text: string;
  posClass: string;
  color: string;
}

const ORDERED_STEPS: Array<{
  key: EasterEggKey;
  shortLabel: string;
  nextPrompt: string;
}> = [
  {
    key: 'katsuraSign',
    shortLabel: '① 喊他假发',
    nextPrompt: '第 1 步：逗一逗桂「喂，假发！」 →',
  },
  {
    key: 'rilakkumaMochi',
    shortLabel: '② 拉丝年糕',
    nextPrompt: '第 2 步：尝一口轻松熊的拉丝烤年糕 →',
  },
  {
    key: 'kiiroPuff',
    shortLabel: '③ 鼻孔鸡催场',
    nextPrompt: '第 3 步：听听桌前鼻孔鸡在催什么 →',
  },
  {
    key: 'katsuraCombo',
    shortLabel: '④ 桂的反差萌',
    nextPrompt: '第 4 步：看桂偷瞄轻松熊的反差萌 →',
  },
  {
    key: 'desktopGuest',
    shortLabel: '⑤ 窗边惊喜',
    nextPrompt: '第 5 步：看窗边伊丽莎白与跨年礼花 →',
  },
];

/**
 * 幕二：江户暖桌屋（零遮挡原著立绘舞台 + 底部独立台词栏 + 5 步循序渐进跨年小剧场）
 */
export const Act2KotatsuRoom: React.FC<Act2Props> = ({
  unlockedEggs,
  onUnlockEgg,
  onStartFireworks,
}) => {
  const snowCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [countdownText, setCountdownText] = useState<string>('计算中…');
  const zeroTriggeredRef = useRef(false);

  // 角色动作状态
  const [katsuraMood, setKatsuraMood] = useState<KatsuraMood>('calm');
  const [mochiActive, setMochiActive] = useState(false);
  const [kiiroAngry, setKiiroAngry] = useState(false);
  const [kiiroFrizzy, setKiiroFrizzy] = useState(false);
  const [justawayTicking, setJustawayTicking] = useState(false);
  const [justawayPopping, setJustawayPopping] = useState(false);
  const [elizabethSign, setElizabethSign] = useState<string | null>(null);

  const [dialogue, setDialogue] = useState<StoryDialogue>({
    speaker: '桂小太郎',
    avatar: katsuraCalmUrl,
    badgeColor: '#385A8F',
    text: '外头雪大，快坐进暖桌暖暖手。距离 2027 零点还有一会儿，我们边吃跨年荞麦面边等吧。',
  });
  const [sfxList, setSfxList] = useState<ActiveSfx[]>([]);

  const lineIdxRef = useRef({ elizabeth: 0, kiiro: 0, katsura: 0, rilakkuma: 0 });
  const moodTimerRef = useRef<number | null>(null);

  const unlockedCount = ORDERED_STEPS.filter((s) => unlockedEggs[s.key]).length;
  const allCompleted = unlockedCount === ORDERED_STEPS.length;

  // 计算当前循序渐进建议体验的下一步
  const nextPendingStep = ORDERED_STEPS.find((s) => !unlockedEggs[s.key]) ?? null;

  const spawnSfx = (text: string, posClass: string, color = '#D95843') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setSfxList((prev) => [...prev.slice(-2), { id, text, posClass, color }]);
    window.setTimeout(() => {
      setSfxList((prev) => prev.filter((item) => item.id !== id));
    }, 1350);
  };

  // 2027 跨年实时倒计时
  useEffect(() => {
    const targetMs = new Date(NEW_YEAR_CONFIG.targetNewYearIso).getTime();
    const tick = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setCountdownText('2027 零点已至');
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
      setCountdownText(
        days > 0
          ? `${days}天 ${pad(hours)}:${pad(mins)}:${pad(secs)}`
          : `${pad(hours)}:${pad(mins)}:${pad(secs)}`
      );
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [onStartFireworks]);

  // 窗外轻柔飘雪与梅花瓣粒子
  useEffect(() => {
    const canvas = snowCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let w = 0;
    let h = 0;
    const flakes: Array<{
      x: number;
      y: number;
      r: number;
      vy: number;
      phase: number;
      petal: boolean;
    }> = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || 360;
      h = canvas.clientHeight || 260;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 32; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.4 + Math.random() * 2.2,
        vy: 0.35 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        petal: i % 8 === 0,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.phase += 0.024;
        f.x += Math.sin(f.phase) * 0.35;
        f.y += f.vy;
        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        if (f.petal) {
          ctx.fillStyle = 'rgba(242, 184, 181, 0.85)';
          ctx.beginPath();
          ctx.ellipse(f.x, f.y, 3.4, 2, f.phase, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(252, 246, 232, 0.78)';
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // === 五幕渐进小剧场动作实现 ===

  // 剧场 ①：桂小太郎高光举木牌「不是假发，是桂！」
  const playStepKatsuraSign = () => {
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    soundEngine.playKatsuraCutIn();
    setKatsuraMood('signCutIn');
    onUnlockEgg('katsuraSign');
    spawnSfx('唰!!', 'left-[10%] top-[16%] sm:left-[18%]', '#D95843');
    setDialogue({
      speaker: '桂小太郎',
      avatar: katsuraCalmUrl,
      badgeColor: '#D95843',
      text: NEW_YEAR_CONFIG.katsuraSignLine,
    });
    moodTimerRef.current = window.setTimeout(() => {
      setKatsuraMood('calm');
    }, 3200);
  };

  // 剧场 ②：轻松熊拉丝烤年糕与三色团子
  const playStepRilakkumaMochi = () => {
    soundEngine.playMochiSnap();
    setMochiActive(true);
    onUnlockEgg('rilakkumaMochi');
    spawnSfx('滋溜—啵！', 'right-[10%] top-[22%] sm:right-[16%]', '#C76D32');
    const lines = [
      NEW_YEAR_CONFIG.rilakkumaMochiStretchLine,
      ...NEW_YEAR_CONFIG.rilakkumaLines,
    ];
    const pick = lines[lineIdxRef.current.rilakkuma % lines.length];
    lineIdxRef.current.rilakkuma++;
    setDialogue({
      speaker: '轻松熊',
      avatar: rilakkumaUrl,
      badgeColor: '#9D6538',
      text: pick,
    });
    window.setTimeout(() => setMochiActive(false), 2400);
  };

  // 剧场 ③：桌面 C 位鼻孔鸡气鼓鼓跺脚、双鼻孔喷白气催场
  const playStepKiiroPuff = () => {
    soundEngine.playKiiroPuff();
    setKiiroAngry(true);
    onUnlockEgg('kiiroPuff');
    spawnSfx('噗嘶!!', 'left-[36%] bottom-[34%]', '#D95843');
    const pick =
      NEW_YEAR_CONFIG.kiiroitoriLines[
        lineIdxRef.current.kiiro % NEW_YEAR_CONFIG.kiiroitoriLines.length
      ];
    lineIdxRef.current.kiiro++;
    setDialogue({
      speaker: '鼻孔鸡',
      avatar: kiiroUrl,
      badgeColor: '#D4881E',
      text: pick,
    });
    window.setTimeout(() => setKiiroAngry(false), 1600);
  };

  // 剧场 ④：桂偷瞄轻松熊软肉球的星星眼反差萌
  const playStepKatsuraStarry = () => {
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    soundEngine.playSparkleHeart();
    setKatsuraMood('starryLove');
    setMochiActive(true);
    onUnlockEgg('katsuraCombo');
    spawnSfx('心动✦', 'left-[16%] top-[18%]', '#E06368');
    setDialogue({
      speaker: '桂小太郎',
      avatar: katsuraCalmUrl,
      badgeColor: '#385A8F',
      text: NEW_YEAR_CONFIG.katsuraRilakkumaComboLine,
    });
    moodTimerRef.current = window.setTimeout(() => {
      setKatsuraMood('calm');
      setMochiActive(false);
    }, 3000);
  };

  // 剧场 ⑤：窗边伊丽莎白举木牌夸奖 + 桌面杰士塔威迎春花瓣雨
  const playStepWindowAndConfetti = () => {
    soundEngine.playJustawayPop();
    onUnlockEgg('desktopGuest');

    const sign =
      NEW_YEAR_CONFIG.elizabethSigns[
        lineIdxRef.current.elizabeth % NEW_YEAR_CONFIG.elizabethSigns.length
      ];
    lineIdxRef.current.elizabeth++;
    setElizabethSign(sign);
    setJustawayTicking(true);

    window.setTimeout(() => {
      setJustawayTicking(false);
      setJustawayPopping(true);
      setKiiroFrizzy(true);
      spawnSfx('砰!! 迎春花雨', 'right-[24%] top-[24%]', '#D95843');
      setDialogue({
        speaker: '伊丽莎白举牌',
        avatar: elizabethUrl,
        badgeColor: '#385A8F',
        text: `窗边的伊丽莎白默默举起木牌：「${sign}」——桌上的杰士塔威也炸出了迎春梅花雨！`,
      });

      window.setTimeout(() => {
        setJustawayPopping(false);
        setKiiroFrizzy(false);
      }, 2200);
    }, 320);
  };

  const triggerStepByKey = (key: EasterEggKey) => {
    switch (key) {
      case 'katsuraSign':
        playStepKatsuraSign();
        break;
      case 'rilakkumaMochi':
        playStepRilakkumaMochi();
        break;
      case 'kiiroPuff':
        playStepKiiroPuff();
        break;
      case 'katsuraCombo':
        playStepKatsuraStarry();
        break;
      case 'desktopGuest':
        playStepWindowAndConfetti();
        break;
    }
  };

  // 点击舞台上的桂：若还没触发过举牌则先触发举牌，否则轮换星星眼与暖心跨年语录
  const handleStageKatsuraTap = () => {
    if (!unlockedEggs.katsuraSign) {
      playStepKatsuraSign();
    } else if (!unlockedEggs.katsuraCombo) {
      playStepKatsuraStarry();
    } else {
      soundEngine.playBubbleTap();
      const line =
        NEW_YEAR_CONFIG.katsuraLines[
          lineIdxRef.current.katsura % NEW_YEAR_CONFIG.katsuraLines.length
        ];
      lineIdxRef.current.katsura++;
      setDialogue({
        speaker: '桂小太郎',
        avatar: katsuraCalmUrl,
        badgeColor: '#385A8F',
        text: line,
      });
    }
  };

  return (
    <div className="touch-none-strict relative flex h-[100dvh] w-full items-center justify-center bg-[#FCF6E8] p-2 sm:p-3.5">
      <div className="relative flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl border-[2.8px] border-[#2E2420] bg-[#EFE3CA] shadow-[4px_5px_0_rgba(46,36,32,0.16)]">
        {/* ==================== 区域一：顶部精简章节与倒计时条（绝不遮挡画面） ==================== */}
        <header className="relative z-30 flex flex-wrap items-center justify-between gap-2 border-b-[2px] border-[#2E2420] bg-[#FCF6E8] px-3 py-2 pr-24 sm:px-5 sm:pr-32">
          <div className="flex items-center gap-2.5">
            <span className="rounded-sm border-[1.6px] border-[#2E2420] bg-[#D95843] px-2 py-0.5 font-serif text-[11px] font-bold tracking-wider text-[#FFFDF7]">
              第二幕 · 围炉待机
            </span>
            <div className="text-xs font-bold text-[#2E2420] sm:text-sm">
              <span className="mr-1 text-[11px] text-[#7A5B43]">距 2027 零点</span>
              <span className="font-serif font-black tracking-wider">{countdownText}</span>
            </div>
          </div>

          {/* 5 朵冬梅剧情进度 + 随时跳往烟花轻入口 */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1" title="暖桌小剧场进度">
              {ORDERED_STEPS.map((s) => {
                const done = unlockedEggs[s.key];
                return (
                  <svg key={s.key} width="16" height="16" viewBox="0 0 24 24">
                    {[0, 72, 144, 216, 288].map((deg) => (
                      <circle
                        key={deg}
                        cx={12 + Math.cos((deg * Math.PI) / 180) * 4.8}
                        cy={12 + Math.sin((deg * Math.PI) / 180) * 4.8}
                        r="3.6"
                        fill={done ? '#F2B8B5' : '#E7DAC2'}
                        stroke="#2E2420"
                        strokeWidth="1.4"
                      />
                    ))}
                    <circle cx="12" cy="12" r="2.2" fill={done ? '#D95843' : '#C9B99C'} />
                  </svg>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onStartFireworks}
              className="rounded-full border-[1.6px] border-[#2E2420] bg-[#FFFDF7] px-2.5 py-0.5 text-[11px] font-bold text-[#2E2420] transition-colors hover:bg-[#FFE4B5] active:scale-95"
            >
              直接看烟花 →
            </button>
          </div>
        </header>

        {/* ==================== 区域二：中央零遮挡 2D 赛璐璐江户暖桌主舞台 ==================== */}
        <div className="relative flex-1 overflow-hidden bg-[#EADBC2]">
          {/* 同画风干净 2D 赛璐璐和室背景 */}
          <img
            src={edoRoomBgUrl}
            alt="江户冬夜和室"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />

          {/* 窗外轻柔飘雪粒子层 */}
          <canvas
            ref={snowCanvasRef}
            className="pointer-events-none absolute left-[42%] top-[18%] z-10 h-[33%] w-[28%]"
          />

          {/* 1. 窗框遮罩层（底边对齐木窗台 top 50.8%，让伊丽莎白下半身藏在窗外，自然从窗台外探头进来！） */}
          <div className="pointer-events-none absolute inset-x-0 top-[20%] z-10 h-[30.8%] overflow-hidden">
            <div className="relative mx-auto h-full w-full max-w-4xl">
              <WindowElizabeth
                signText={elizabethSign}
                highlighted={nextPendingStep?.key === 'desktopGuest'}
                onClick={playStepWindowAndConfetti}
                className="pointer-events-auto absolute -bottom-[16%] left-[51%] h-[96%] w-[22%] max-w-[116px] sm:left-[49%]"
              />
            </div>
          </div>

          {/* 桂举牌名场面触发时的日漫速度线背景分镜层 */}
          {katsuraMood === 'signCutIn' && (
            <div className="pointer-events-none absolute inset-x-0 top-3 z-20 h-[74%] overflow-hidden border-y-[3px] border-[#2E2420] bg-[#FCF6E8]/92">
              <div className="bg-halftone-sakura absolute inset-0 opacity-80" />
              <svg
                viewBox="0 0 800 400"
                preserveAspectRatio="none"
                className="animate-speedlines absolute inset-0 h-full w-full"
              >
                {Array.from({ length: 34 }).map((_, idx) => {
                  const angle = (idx / 34) * Math.PI * 2;
                  return (
                    <line
                      key={idx}
                      x1={250 + Math.cos(angle) * 105}
                      y1={200 + Math.sin(angle) * 85}
                      x2={250 + Math.cos(angle) * 680}
                      y2={200 + Math.sin(angle) * 460}
                      stroke="#2E2420"
                      strokeWidth={idx % 3 === 0 ? '3' : '1.4'}
                      strokeOpacity="0.26"
                    />
                  );
                })}
              </svg>
            </div>
          )}

          {/* 拟声词冲击特效层 */}
          {sfxList.map((sfx) => (
            <div key={sfx.id} className={`pointer-events-none absolute z-40 ${sfx.posClass}`}>
              <MangaSfxWord text={sfx.text} color={sfx.color} />
            </div>
          ))}

          {/* 核心舞台对齐框 */}
          <div className="relative mx-auto h-full w-full max-w-4xl">
            {/* 2. 暖桌左侧后排：桂小太郎（底边自然贴合画框与 2D 赛璐璐暖桌棉被，彻底消除腰部截断线） */}
            <KatsuraCharacter
              mood={katsuraMood}
              signText={NEW_YEAR_CONFIG.katsuraSignText}
              highlighted={
                nextPendingStep?.key === 'katsuraSign' ||
                nextPendingStep?.key === 'katsuraCombo'
              }
              onClick={handleStageKatsuraTap}
              className="absolute bottom-[9%] left-0 z-20 h-[72%] max-h-[345px] w-[52%] max-w-[280px] sm:bottom-0 sm:left-[12%] sm:h-[78%] sm:max-h-[375px] sm:w-[47%]"
            />

            {/* 3. 中央前景：同画风 2D 赛璐璐手绘红白格纹暖桌贴图 + 榻榻米底部柔和阴影 */}
            <div className="pointer-events-none absolute bottom-0 left-1/2 z-20 flex h-[35%] w-[96%] -translate-x-1/2 items-end justify-center sm:w-[78%]">
              <div
                aria-hidden="true"
                className="absolute bottom-[3%] h-[18%] w-[90%] rounded-full bg-[#4A301A]/28 blur-[8px]"
              />
              <img
                src={kotatsuTableUrl}
                alt="江户红白格纹暖桌"
                draggable={false}
                className="relative h-full w-full object-contain object-bottom"
              />
            </div>

            {/* 4. 暖桌右侧榻榻米坐席（z-30）：轻松熊完整露出，带柔和地面接触影 */}
            <RilakkumaCharacter
              mochiActive={mochiActive}
              highlighted={nextPendingStep?.key === 'rilakkumaMochi'}
              onTriggerMochi={playStepRilakkumaMochi}
              className="absolute bottom-[7%] right-[1%] z-30 h-[58%] max-h-[268px] w-[42%] max-w-[235px] sm:right-[7%]"
            />

            {/* 5. 暖桌木桌面中央（z-30）：蜜柑竹筐里的杰士塔威 */}
            <MikanJustawayBasket
              ticking={justawayTicking}
              popping={justawayPopping}
              highlighted={nextPendingStep?.key === 'desktopGuest'}
              onClick={playStepWindowAndConfetti}
              className="absolute bottom-[22%] left-[48%] z-30 h-[24%] max-h-[112px] w-[21%] max-w-[112px] -translate-x-1/2 sm:left-[49%]"
            />

            {/* 6. 前景正中 C 位棉被边（z-40）：系红白头巾拿小扫把的鼻孔鸡 */}
            <KiiroitoriCharacter
              angryPuff={kiiroAngry}
              frizzyHair={kiiroFrizzy}
              highlighted={nextPendingStep?.key === 'kiiroPuff'}
              onClick={playStepKiiroPuff}
              className="absolute bottom-[3%] left-[34%] z-40 h-[31%] max-h-[142px] w-[25%] max-w-[138px] -translate-x-1/2 sm:left-[37%]"
            />
          </div>

          {/* 动画后期「摄影」统一暖光环境滤镜层：让背景、暖桌与所有角色共享和纸行灯的温柔暖杏色温 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-40 mix-blend-soft-light"
            style={{
              background:
                'radial-gradient(circle at 76% 68%, rgba(255, 212, 140, 0.42) 0%, rgba(255, 226, 176, 0.18) 55%, rgba(36, 48, 78, 0.15) 100%)',
            }}
          />
        </div>

        {/* ==================== 区域三：底部独立漫画台词框 + 循序渐进剧情推进栏 ==================== */}
        <footer className="relative z-30 border-t-[2.6px] border-[#2E2420] bg-[#FCF6E8] px-3 py-2.5 sm:px-5 sm:py-3">
          {/* 独立日漫分镜对白栏（带角色圆形小头像特写，永远不挡舞台上的角色） */}
          <div className="manga-panel-soft flex items-center gap-3 rounded-xl px-3 py-2 sm:px-4 sm:py-2.5">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border-[2px] border-[#2E2420] bg-[#EFE3CA] sm:h-12 sm:w-12">
              <img
                src={dialogue.avatar}
                alt={dialogue.speaker}
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-0.5 flex items-center gap-2">
                <span
                  style={{ backgroundColor: dialogue.badgeColor }}
                  className="rounded-sm px-2 py-[1px] text-[10.5px] font-bold tracking-wider text-[#FFFDF7]"
                >
                  {dialogue.speaker}
                </span>
                <span className="text-[10.5px] text-[#85674E]">
                  可点画面角色，也可按下方步骤循序体验
                </span>
              </div>
              <p className="text-xs font-medium leading-relaxed text-[#2E2420] sm:text-[13.5px]">
                {dialogue.text}
              </p>
            </div>
          </div>

          {/* 循序渐进主推进按钮 + 5 步小剧场快捷回看签 */}
          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            {/* 5 步小剧场明牌标签（随点随看，毫无隐藏门槛） */}
            <div className="flex flex-wrap items-center gap-1.5">
              {ORDERED_STEPS.map((step) => {
                const done = unlockedEggs[step.key];
                return (
                  <button
                    key={step.key}
                    type="button"
                    onClick={() => triggerStepByKey(step.key)}
                    className={`rounded-full border-[1.8px] border-[#2E2420] px-2.5 py-1 text-[11px] font-bold transition-all active:scale-95 ${
                      done
                        ? 'bg-[#FBE4E2] text-[#2E2420]'
                        : 'bg-[#FFFDF7] text-[#5C4636] hover:bg-[#FFE4B5]/50'
                    }`}
                  >
                    {done ? `✦ ${step.shortLabel}` : step.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* 循序渐进主行动按钮 */}
            {nextPendingStep ? (
              <button
                type="button"
                onClick={() => triggerStepByKey(nextPendingStep.key)}
                className="shrink-0 rounded-full border-[2.2px] border-[#2E2420] bg-[#FFE4B5] px-4 py-1.5 text-xs font-black tracking-wide text-[#2E2420] shadow-[2.5px_2.5px_0_#2E2420] transition-transform hover:scale-[1.02] active:scale-95 sm:text-[13px]"
              >
                {nextPendingStep.nextPrompt}
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartFireworks}
                className="shrink-0 rounded-full border-[2.2px] border-[#2E2420] bg-[#D95843] px-5 py-1.5 text-xs font-black tracking-wider text-[#FFFDF7] shadow-[2.5px_2.5px_0_#2E2420] transition-transform hover:scale-[1.03] active:scale-95 sm:text-[13px]"
              >
                {allCompleted
                  ? '✦ 待机圆满 · 推开窗迎接 2027 零点烟花 →'
                  : '推开窗迎接 2027 零点烟花 →'}
              </button>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
};

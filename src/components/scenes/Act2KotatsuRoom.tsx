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
  left: string;
  bottom: string;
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
    nextPrompt: '第 3 步：听听榻榻米旁鼻孔鸡在催什么 →',
  },
  {
    key: 'katsuraCombo',
    shortLabel: '④ 桂的反差萌',
    nextPrompt: '第 4 步：看桂偷瞄轻松熊的反差萌 →',
  },
  {
    key: 'desktopGuest',
    shortLabel: '⑤ 窗边惊喜',
    nextPrompt: '第 5 步：看窗外伊丽莎白与跨年礼花 →',
  },
];

/**
 * 幕二：江户暖桌屋
 * - 统一 16:9 场景世界坐标系：全部定位层均采用独立纯 position: absolute 容器（left / bottom / width 百分比），零 relative/absolute 冲突
 * - 严格三层前后遮挡：
 *   Layer 1 (z-10)：和室背景 + 窗外雪景 + 窗框外冷夜滤镜伊丽莎白
 *   Layer 2 (z-20)：桂小太郎（跪坐暖桌左后方，腰部延伸进暖桌后）、轻松熊（约为桂上半身 0.65 倍，紧贴暖桌右侧半身窝进暖桌被）
 *   Layer 3 (z-30)：前景暖桌桌面与红白格纹被（实实在在盖住桂腰部以下与轻松熊下半身）+ 桌面橘子筐/Justaway + 前侧榻榻米上的鼻孔鸡（约为轻松熊 0.45 倍）
 * - 光影融合：右侧落地暖灯统一受光色温 + 朝向左下方的深暖棕椭圆接触投影 + soft-light 暖光罩层
 */
export const Act2KotatsuRoom: React.FC<Act2Props> = ({
  unlockedEggs,
  onUnlockEgg,
  onStartFireworks,
}) => {
  const snowCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [countdownText, setCountdownText] = useState<string>('计算中…');
  const zeroTriggeredRef = useRef(false);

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
    text: '外头雪大，快钻进暖桌暖暖手。距离 2027 零点还有一会儿，我们边吃跨年荞麦面边等吧。',
  });
  const [sfxList, setSfxList] = useState<ActiveSfx[]>([]);

  const lineIdxRef = useRef({ elizabeth: 0, kiiro: 0, katsura: 0, rilakkuma: 0 });
  const moodTimerRef = useRef<number | null>(null);

  const unlockedCount = ORDERED_STEPS.filter((s) => unlockedEggs[s.key]).length;
  const allCompleted = unlockedCount === ORDERED_STEPS.length;
  const nextPendingStep = ORDERED_STEPS.find((s) => !unlockedEggs[s.key]) ?? null;

  const spawnSfx = (text: string, left: string, bottom: string, color = '#D95843') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setSfxList((prev) => [...prev.slice(-2), { id, text, left, bottom, color }]);
    window.setTimeout(() => {
      setSfxList((prev) => prev.filter((item) => item.id !== id));
    }, 1350);
  };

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
      w = canvas.clientWidth || 240;
      h = canvas.clientHeight || 180;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 26; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.2 + Math.random() * 1.9,
        vy: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        petal: i % 8 === 0,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.phase += 0.024;
        f.x += Math.sin(f.phase) * 0.3;
        f.y += f.vy;
        if (f.y > h + 6) {
          f.y = -6;
          f.x = Math.random() * w;
        }
        if (f.petal) {
          ctx.fillStyle = 'rgba(232, 172, 174, 0.8)';
          ctx.beginPath();
          ctx.ellipse(f.x, f.y, 3, 1.8, f.phase, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(236, 240, 248, 0.72)';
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

  const playStepKatsuraSign = () => {
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    soundEngine.playKatsuraCutIn();
    setKatsuraMood('signCutIn');
    onUnlockEgg('katsuraSign');
    spawnSfx('唰!!', '36%', '62%', '#D95843');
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

  const playStepRilakkumaMochi = () => {
    soundEngine.playMochiSnap();
    setMochiActive(true);
    onUnlockEgg('rilakkumaMochi');
    spawnSfx('滋溜—啵！', '55%', '48%', '#C76D32');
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

  const playStepKiiroPuff = () => {
    soundEngine.playKiiroPuff();
    setKiiroAngry(true);
    onUnlockEgg('kiiroPuff');
    spawnSfx('噗嘶!!', '33%', '21%', '#D95843');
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

  const playStepKatsuraStarry = () => {
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    soundEngine.playSparkleHeart();
    setKatsuraMood('starryLove');
    setMochiActive(true);
    onUnlockEgg('katsuraCombo');
    spawnSfx('心动✦', '38%', '60%', '#E06368');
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
      spawnSfx('砰!! 迎春花雨', '46%', '42%', '#D95843');
      setDialogue({
        speaker: '伊丽莎白举牌',
        avatar: elizabethUrl,
        badgeColor: '#385A8F',
        text: `窗外的伊丽莎白默默举起木牌：「${sign}」——暖桌上的杰士塔威也炸出了迎春梅花雨！`,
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
      <div className="relative flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl border-[2.8px] border-[#2E2420] bg-[#EADBC0] shadow-[4px_5px_0_rgba(46,36,32,0.16)]">
        {/* ==================== 顶部：章节与跨年倒计时条 ==================== */}
        <header className="relative z-30 flex flex-wrap items-center justify-between gap-1.5 border-b-[2px] border-[#2E2420] bg-[#FCF6E8] px-2.5 py-2 pr-24 sm:px-5 sm:pr-32">
          <div className="flex items-center gap-2">
            <span className="rounded-sm border-[1.5px] border-[#2E2420] bg-[#D95843] px-2 py-0.5 font-serif text-[11px] font-bold tracking-wider text-[#FFFDF7]">
              第二幕 · 围炉待机
            </span>
            <div className="text-xs font-bold text-[#2E2420] sm:text-sm">
              <span className="mr-1 hidden text-[11px] text-[#7A5B43] sm:inline">距 2027 零点</span>
              <span className="font-serif font-black tracking-wider">{countdownText}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1" title="暖桌小剧场进度">
              {ORDERED_STEPS.map((s) => {
                const done = unlockedEggs[s.key];
                return (
                  <svg key={s.key} width="15" height="15" viewBox="0 0 24 24">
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
              看零点烟花 →
            </button>
          </div>
        </header>

        {/* ==================== 中央：和室主舞台视口（全画幅铺满、严格锁定 16:9 一点透视百分比世界坐标） ==================== */}
        <div className="relative flex-1 overflow-hidden bg-[#DDD0B3]">
          {/*
            统一 16:9 世界画布：
            - 桌面端与手机竖屏均 100% 顶天立地铺满舞台高度（无上下留白条）
            - 手机端水平取景锚点微调至 49.2%，恰好完整囊括 x: 30%..68.5% 的桂、轻松熊、鼻孔鸡、暖桌与雪夜木窗
          */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: '49.2%',
              transform: 'translateX(-49.2%)',
              height: '100%',
              minWidth: '100%',
              aspectRatio: '16 / 9',
            }}
            className="overflow-hidden"
          >
              {/* ==================== Layer 1 (z-10)：最底层 和室背景 + 窗外雪景 + 窗外冷光伊丽莎白 ==================== */}
              <img
                src={edoRoomBgUrl}
                alt="江户冬夜和室"
                draggable={false}
                style={{ position: 'absolute', inset: 0, zIndex: 10 }}
                className="pointer-events-none h-full w-full object-cover"
              />

              {/* 窗框开口区域 (底边紧贴木窗台内沿 bottom 49.0%，让伊丽莎白严丝合缝从窗台后探出) */}
              <div
                style={{
                  position: 'absolute',
                  left: '48.1%',
                  bottom: '49.0%',
                  width: '15.1%',
                  height: '29.6%',
                  zIndex: 12,
                }}
                className="overflow-hidden"
              >
                <canvas
                  ref={snowCanvasRef}
                  className="pointer-events-none absolute inset-0 h-full w-full"
                />
                <div
                  style={{
                    position: 'absolute',
                    left: '16%',
                    bottom: '-22%',
                    width: '64%',
                  }}
                >
                  <WindowElizabeth
                    signText={elizabethSign}
                    highlighted={nextPendingStep?.key === 'desktopGuest'}
                    onClick={playStepWindowAndConfetti}
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#1B2948]/18"
                />
              </div>

              {/* 桂举牌名场面触发时的局部日漫集中线衬底 */}
              {katsuraMood === 'signCutIn' && (
                <div
                  style={{
                    position: 'absolute',
                    left: '27%',
                    bottom: '20%',
                    width: '35%',
                    height: '56%',
                    zIndex: 18,
                  }}
                  className="pointer-events-none overflow-hidden rounded-xl border-[2.5px] border-[#2E2420] bg-[#FCF6E8]/92 shadow-md"
                >
                  <div className="bg-halftone-sakura absolute inset-0 opacity-80" />
                  <svg
                    viewBox="0 0 400 300"
                    preserveAspectRatio="none"
                    className="animate-speedlines absolute inset-0 h-full w-full"
                  >
                    {Array.from({ length: 28 }).map((_, idx) => {
                      const angle = (idx / 28) * Math.PI * 2;
                      return (
                        <line
                          key={idx}
                          x1={200 + Math.cos(angle) * 55}
                          y1={150 + Math.sin(angle) * 45}
                          x2={200 + Math.cos(angle) * 340}
                          y2={150 + Math.sin(angle) * 260}
                          stroke="#2E2420"
                          strokeWidth={idx % 3 === 0 ? '2.8' : '1.3'}
                          strokeOpacity="0.28"
                        />
                      );
                    })}
                  </svg>
                </div>
              )}

              {/* 暖桌被下方的榻榻米左下方接触大投影（与右侧落地灯光源一致） */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: '27.2%',
                  bottom: '2.8%',
                  width: '42.5%',
                  height: '8.5%',
                  zIndex: 19,
                  transform: 'skewX(-16deg)',
                }}
                className="pointer-events-none rounded-full bg-[#3A2210]/36 blur-[7px]"
              />

              {/* ==================== Layer 2 (z-20)：人物层（真正“坐进”暖桌后方与被窝里） ==================== */}

              {/* 桂小太郎：跪坐在暖桌后方偏左，腰部以下始终被 Layer 3 暖桌桌面完整遮盖，高举的木牌自然伸出桌面上方 */}
              <div
                style={{
                  position: 'absolute',
                  left: '34.4%',
                  bottom: '14.2%',
                  width: '17.6%',
                  zIndex: 20,
                }}
              >
                <KatsuraCharacter
                  mood={katsuraMood}
                  signText={NEW_YEAR_CONFIG.katsuraSignText}
                  highlighted={
                    nextPendingStep?.key === 'katsuraSign' ||
                    nextPendingStep?.key === 'katsuraCombo'
                  }
                  onClick={handleStageKatsuraTap}
                />
              </div>

              {/* 轻松熊：约为桂上半身 0.65 倍，紧贴暖桌右侧，下半身双腿实实在在窝进暖桌红白格纹被里，同时露出白嘴套、烤年糕与团子 */}
              <div
                style={{
                  position: 'absolute',
                  left: '52.2%',
                  bottom: '19.6%',
                  width: '13.0%',
                  zIndex: 21,
                }}
              >
                <RilakkumaCharacter
                  mochiActive={mochiActive}
                  highlighted={nextPendingStep?.key === 'rilakkumaMochi'}
                  onTriggerMochi={playStepRilakkumaMochi}
                />
              </div>

              {/* ==================== Layer 3 (z-30)：前景遮挡层（暖桌桌面、红白格纹被、桌面道具与桌前榻榻米上的鼻孔鸡） ==================== */}

              {/* 暖桌本体：实实在在盖住桂腰部以下与轻松熊下半身 */}
              <div
                style={{
                  position: 'absolute',
                  left: '29.2%',
                  bottom: '3.5%',
                  width: '41.6%',
                  zIndex: 30,
                }}
                className="pointer-events-none"
              >
                <img
                  src={kotatsuTableUrl}
                  alt="江户红白格纹暖桌"
                  draggable={false}
                  style={{
                    filter: 'drop-shadow(-2px 2px 3px rgba(52, 30, 14, 0.22))',
                  }}
                  className="block h-auto w-full select-none"
                />
              </div>

              {/* 暖桌木桌面上的蜜柑竹筐与 Justaway（带左下方桌面接触投影） */}
              <div
                style={{
                  position: 'absolute',
                  left: '46.2%',
                  bottom: '22.2%',
                  width: '7.4%',
                  zIndex: 31,
                }}
              >
                <MikanJustawayBasket
                  ticking={justawayTicking}
                  popping={justawayPopping}
                  highlighted={nextPendingStep?.key === 'desktopGuest'}
                  onClick={playStepWindowAndConfetti}
                />
              </div>

              {/* 鼻孔鸡：小巧圆润（约为轻松熊的 0.45 倍），稳稳站在暖桌左前侧榻榻米上，带左下方地面接触阴影 */}
              <div
                style={{
                  position: 'absolute',
                  left: '32.2%',
                  bottom: '3.8%',
                  width: '6.0%',
                  zIndex: 32,
                }}
              >
                <KiiroitoriCharacter
                  angryPuff={kiiroAngry}
                  frizzyHair={kiiroFrizzy}
                  showGroundShadow={true}
                  highlighted={nextPendingStep?.key === 'kiiroPuff'}
                  onClick={playStepKiiroPuff}
                />
              </div>

              {/* 拟声词冲击特效层 */}
              {sfxList.map((sfx) => (
                <div
                  key={sfx.id}
                  style={{
                    position: 'absolute',
                    left: sfx.left,
                    bottom: sfx.bottom,
                    zIndex: 38,
                  }}
                  className="pointer-events-none"
                >
                  <MangaSfxWord text={sfx.text} color={sfx.color} />
                </div>
              ))}

              {/* ==================== 全局和纸落地灯暖色温环境融合层 ==================== */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 35,
                  background:
                    'radial-gradient(circle at 81% 62%, rgba(255, 196, 112, 0.34) 0%, rgba(255, 218, 158, 0.16) 46%, rgba(42, 34, 30, 0.12) 100%)',
                }}
                className="pointer-events-none mix-blend-soft-light"
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 35,
                  backgroundColor: 'rgba(255, 236, 206, 0.13)',
                }}
                className="pointer-events-none mix-blend-multiply"
              />
          </div>
        </div>

        {/* ==================== 底部：独立漫画分镜台词框 + 5 步渐进引导 ==================== */}
        <footer className="relative z-30 border-t-[2.6px] border-[#2E2420] bg-[#FCF6E8] px-3 py-2 sm:px-5 sm:py-2.5">
          <div className="manga-panel-soft flex items-center gap-2.5 rounded-xl px-3 py-2 sm:gap-3 sm:px-4">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-[2px] border-[#2E2420] bg-[#EFE3CA] sm:h-11 sm:w-11">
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
                  className="rounded-sm px-2 py-[1px] text-[10px] font-bold tracking-wider text-[#FFFDF7] sm:text-[10.5px]"
                >
                  {dialogue.speaker}
                </span>
                <span className="hidden text-[10.5px] text-[#85674E] sm:inline">
                  点画面角色或按下方步骤循序推进
                </span>
              </div>
              <p className="text-xs font-medium leading-snug text-[#2E2420] sm:text-[13.5px] sm:leading-relaxed">
                {dialogue.text}
              </p>
            </div>
          </div>

          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {ORDERED_STEPS.map((step) => {
                const done = unlockedEggs[step.key];
                return (
                  <button
                    key={step.key}
                    type="button"
                    onClick={() => triggerStepByKey(step.key)}
                    className={`rounded-full border-[1.8px] border-[#2E2420] px-2.5 py-0.5 text-[10.5px] font-bold transition-all active:scale-95 sm:py-1 sm:text-[11px] ${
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

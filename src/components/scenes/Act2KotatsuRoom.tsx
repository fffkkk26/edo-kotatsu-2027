import React, { useEffect, useRef, useState } from 'react';
import edoRoomBgUrl from '../../assets/art/edo_room_bg.webp';
import kotatsuTableUrl from '../../assets/art/kotatsu_table.webp';
import katsuraCalmUrl from '../../assets/art/katsura_calm.webp';
import rilakkumaUrl from '../../assets/art/rilakkuma_main.webp';
import kiiroUrl from '../../assets/art/kiiroitori_main.webp';
import elizabethUrl from '../../assets/art/elizabeth.webp';
import justawayUrl from '../../assets/art/justaway.webp';
import { NEW_YEAR_CONFIG } from '../../config/newYearConfig';
import { soundEngine } from '../../audio/soundEngine';
import { KatsuraCharacter, KatsuraMood } from '../svg/KatsuraCharacter';
import { RilakkumaCharacter } from '../svg/RilakkumaCharacter';
import { KiiroitoriCharacter } from '../svg/KiiroitoriCharacter';
import { MikanJustawayBasket, WindowElizabeth } from '../svg/GuestEasterEggs';
import { MangaSfxWord } from '../manga/MangaBubble';

export type PrepStep = 0 | 1 | 2 | 3;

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

const PREP_CHECKLIST = [
  '唤醒待机中的桂（端上荞麦面）',
  '帮轻松熊拉丝烤年糕',
  '检查橘子筐里的异响',
] as const;

/**
 * 幕二：江户暖桌屋 ——「3 步跨年筹备小剧场」
 * - 主线步骤状态机 step: 0 | 1 | 2 | 3
 *   - step 0: 刚进屋，鼻孔鸡开场引导叫醒发呆待机的桂（箭头指桂）
 *   - step 1: 桂举牌「不是假发，是桂！」后端好荞麦面 (1/3 ✓)，鼻孔鸡引导去帮轻松熊拉丝烤年糕（箭头指轻松熊）
 *   - step 2: 轻松熊拉丝年糕回弹 (2/3 ✓) -> 自动触发桂星星眼反差吐槽 -> 鼻孔鸡惊慌发现橘子筐滴答响（箭头指橘子筐）
 *   - step 3: 点 Justaway 摇晃后「砰!!」炸出迷你迎春花瓣烟花 & 炸翘鼻孔鸡呆毛 (3/3 ✓) -> 窗外升起第一束零点星火，浮现推门跨年主按钮，并开放全角色自由彩蛋（含轻松熊拉链、伊丽莎白举牌等）
 */
export const Act2KotatsuRoom: React.FC<Act2Props> = ({
  onUnlockEgg,
  onStartFireworks,
}) => {
  const snowCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [countdownText, setCountdownText] = useState<string>('计算中…');
  const zeroTriggeredRef = useRef(false);

  // 核心 3 步跨年筹备状态机
  const [step, setStep] = useState<PrepStep>(0);
  const [isActing, setIsActing] = useState(false);

  // 角色动作表现状态
  const [katsuraMood, setKatsuraMood] = useState<KatsuraMood>('calm');
  const [mochiActive, setMochiActive] = useState(false);
  const [zipperOpen, setZipperOpen] = useState(false);
  const [kiiroAngry, setKiiroAngry] = useState(false);
  const [kiiroFrizzy, setKiiroFrizzy] = useState(false);
  const [justawayTicking, setJustawayTicking] = useState(false);
  const [justawayPopping, setJustawayPopping] = useState(false);
  const [elizabethSign, setElizabethSign] = useState<string | null>(null);

  // 刚进屋 step = 0：鼻孔鸡主动弹出开场引导台词
  const [dialogue, setDialogue] = useState<StoryDialogue>({
    speaker: '鼻孔鸡',
    avatar: kiiroUrl,
    badgeColor: '#D4881E',
    text: '你可算来啦！离 2027 零点就差最后 3 件准备了，快帮我叫醒那边发呆的桂！',
  });
  const [sfxList, setSfxList] = useState<ActiveSfx[]>([]);

  const timersRef = useRef<number[]>([]);
  const katsuraMoodResetRef = useRef<number | null>(null);
  const mochiResetRef = useRef<number | null>(null);
  const freePlayIdxRef = useRef({ katsura: 0, rilakkuma: 0, kiiro: 0, elizabeth: 0 });
  const stepRef = useRef<PrepStep>(0);
  stepRef.current = step;

  const scheduleTimer = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  };

  /** 每次拉年糕时，让桂小太郎立刻切换为害羞星星眼可爱表情并延时恢复 */
  const triggerKatsuraCuteReaction = (durationMs = 2600, withSparkle = true) => {
    if (katsuraMoodResetRef.current !== null) {
      window.clearTimeout(katsuraMoodResetRef.current);
      katsuraMoodResetRef.current = null;
    }
    setKatsuraMood('starryLove');
    if (withSparkle) {
      soundEngine.playSparkleHeart();
      spawnSfx('心动✦', '38%', '60%', '#E06368');
    }
    katsuraMoodResetRef.current = window.setTimeout(() => {
      setKatsuraMood('calm');
      katsuraMoodResetRef.current = null;
    }, durationMs);
  };

  useEffect(() => {
    // 刚进屋鼻孔鸡轻跳打招呼
    setKiiroAngry(true);
    const t = window.setTimeout(() => setKiiroAngry(false), 750);
    return () => {
      window.clearTimeout(t);
      if (katsuraMoodResetRef.current !== null) window.clearTimeout(katsuraMoodResetRef.current);
      if (mochiResetRef.current !== null) window.clearTimeout(mochiResetRef.current);
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const spawnSfx = (text: string, left: string, bottom: string, color = '#D95843') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setSfxList((prev) => [...prev.slice(-2), { id, text, left, bottom, color }]);
    scheduleTimer(() => {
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

  // 窗外飘雪 + (step === 3 全部完成后) 窗外升起第一束零点金色升空光点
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

    // 窗外预热升空光点状态
    const spark = {
      x: 0,
      y: 0,
      active: false,
      cooldown: 10,
      trail: [] as Array<{ x: number; y: number; a: number }>,
    };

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

      // 筹备完成 (step === 3) 后：窗外亮起温柔升空的金色烟花光点与尾迹
      if (stepRef.current === 3 && w > 0 && h > 0) {
        if (!spark.active) {
          spark.cooldown--;
          if (spark.cooldown <= 0) {
            spark.active = true;
            spark.x = w * (0.35 + Math.random() * 0.35);
            spark.y = h * 0.92;
            spark.trail = [];
          }
        } else {
          spark.y -= 1.45;
          spark.x += Math.sin(spark.y * 0.08) * 0.35;
          spark.trail.push({ x: spark.x, y: spark.y, a: 1 });

          for (let i = spark.trail.length - 1; i >= 0; i--) {
            const pt = spark.trail[i];
            pt.a -= 0.045;
            if (pt.a <= 0) {
              spark.trail.splice(i, 1);
              continue;
            }
            ctx.fillStyle = `rgba(255, 224, 158, ${pt.a * 0.75})`;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 2.2 * pt.a, 0, Math.PI * 2);
            ctx.fill();
          }

          // 升空星火亮核与柔光晕
          ctx.fillStyle = 'rgba(255, 198, 112, 0.36)';
          ctx.beginPath();
          ctx.arc(spark.x, spark.y, 8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FFFDF5';
          ctx.beginPath();
          ctx.arc(spark.x, spark.y, 2.8, 0, Math.PI * 2);
          ctx.fill();

          if (spark.y < h * 0.16) {
            // 顶部温柔微闪后等待下一束升空
            ctx.fillStyle = 'rgba(255, 228, 181, 0.85)';
            ctx.beginPath();
            ctx.arc(spark.x, spark.y, 12, 0, Math.PI * 2);
            ctx.fill();
            spark.active = false;
            spark.cooldown = 75;
          }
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

  // ==================== 四段连贯主线与自由彩蛋交互处理器 ====================

  // 1. 点击桂小太郎
  const handleKatsuraInteraction = () => {
    if (isActing) return;

    // 主线第 1 步（step 0 -> step 1）：叫醒待机的桂！
    if (step === 0) {
      setIsActing(true);
      soundEngine.playKatsuraCutIn();
      setKatsuraMood('signCutIn');
      onUnlockEgg('katsuraSign');
      spawnSfx('唰!!', '36%', '62%', '#D95843');
      setDialogue({
        speaker: '桂小太郎',
        avatar: katsuraCalmUrl,
        badgeColor: '#D95843',
        text: '我没在发呆，是在为 2027 零点待机！还有——不是假发，是桂！！',
      });

      // 2 秒后认真端好跨年荞麦面，清单 1/3 打勾，鼻孔鸡顺势引导第 2 步
      scheduleTimer(() => {
        setKatsuraMood('calm');
        setStep(1);
        soundEngine.playBubbleTap();
        setKiiroAngry(true);
        setDialogue({
          speaker: '鼻孔鸡',
          avatar: kiiroUrl,
          badgeColor: '#D4881E',
          text: '面端好啦！快按住暖桌右边轻松熊手里的烤年糕「向上拖拽」拉出长丝吧~（轻点也能拉丝哦）',
        });
        scheduleTimer(() => {
          setKiiroAngry(false);
          setIsActing(false);
        }, 600);
      }, 2100);
      return;
    }

    // step 1 时提前再点桂：温和引导去帮轻松熊
    if (step === 1) {
      soundEngine.playBubbleTap();
      setDialogue({
        speaker: '桂小太郎',
        avatar: katsuraCalmUrl,
        badgeColor: '#385A8F',
        text: '跨年荞麦面我已经稳稳端好了，先去帮右边眼巴巴等着烤年糕的轻松熊吧。',
      });
      return;
    }

    // step 2 时点桂：桂警觉提示先查橘子筐异响
    if (step === 2) {
      soundEngine.playBubbleTap();
      setDialogue({
        speaker: '桂小太郎',
        avatar: katsuraCalmUrl,
        badgeColor: '#385A8F',
        text: '嘘……你听见了吗？暖桌正中间那个橘子筐里好像在滴答作响，快点开检查一下！',
      });
      return;
    }

    // step === 3 筹备完成后：自由彩蛋对话（轮换语录与再次举牌）
    const idx = freePlayIdxRef.current.katsura++;
    if (idx % 4 === 3) {
      soundEngine.playKatsuraCutIn();
      setKatsuraMood('signCutIn');
      spawnSfx('唰!!', '36%', '62%', '#D95843');
      setDialogue({
        speaker: '桂小太郎',
        avatar: katsuraCalmUrl,
        badgeColor: '#D95843',
        text: NEW_YEAR_CONFIG.katsuraSignLine,
      });
      scheduleTimer(() => setKatsuraMood('calm'), 2200);
    } else {
      soundEngine.playBubbleTap();
      setDialogue({
        speaker: '桂小太郎',
        avatar: katsuraCalmUrl,
        badgeColor: '#385A8F',
        text: NEW_YEAR_CONFIG.katsuraLines[idx % NEW_YEAR_CONFIG.katsuraLines.length],
      });
    }
  };

  // 拖拽烤年糕进行中：桂实时切换成害羞星星眼可爱表情
  const handleMochiStretchStart = () => {
    if (isActing || step === 0) return;
    triggerKatsuraCuteReaction(2600, false);
  };

  // 2. 点击或向上拖拽轻松熊烤年糕（每次拉年糕都会让桂切换成可爱的星星眼表情）
  const handleRilakkumaInteraction = () => {
    if (isActing) return;

    // step 0 提前点轻松熊：迷糊可爱吐槽并引回桂
    if (step === 0) {
      soundEngine.playBubbleTap();
      spawnSfx('Zzz…', '56%', '46%', '#8C6239');
      setDialogue({
        speaker: '轻松熊',
        avatar: rilakkumaUrl,
        badgeColor: '#9D6538',
        text: 'Zzz……暖桌里好暖和呀，先帮鼻孔鸡叫醒左边发呆的桂，再来按住烤年糕向上拉丝吧～',
      });
      return;
    }

    // 主线第 2 步（step 1 -> step 2）：拉丝弹回 + 桂立刻换上可爱星星眼表情 + 鼻孔鸡发现橘子筐异响！
    if (step === 1) {
      setIsActing(true);
      soundEngine.playMochiSnap();
      setMochiActive(true);
      onUnlockEgg('rilakkumaMochi');
      onUnlockEgg('katsuraCombo');
      spawnSfx('滋溜—啵！', '54%', '48%', '#C76D32');
      setStep(2);

      // 立刻让桂切换成可爱的害羞星星眼表情
      triggerKatsuraCuteReaction(3300, true);
      setDialogue({
        speaker: '轻松熊',
        avatar: rilakkumaUrl,
        badgeColor: '#9D6538',
        text: NEW_YEAR_CONFIG.rilakkumaMochiStretchLine,
      });

      // 1.5 秒后：桂的星星眼反差吐槽台词
      scheduleTimer(() => {
        setDialogue({
          speaker: '桂小太郎',
          avatar: katsuraCalmUrl,
          badgeColor: '#385A8F',
          text: '这软乎乎的肉球和年糕……太犯规了吧！',
        });
      }, 1500);

      // 3.3 秒后：鼻孔鸡惊慌指着滴答响的橘子筐！
      scheduleTimer(() => {
        setMochiActive(false);
        soundEngine.playKiiroPuff();
        setKiiroAngry(true);
        setJustawayTicking(true);
        spawnSfx('滴答…?!', '46%', '36%', '#D95843');
        setDialogue({
          speaker: '鼻孔鸡',
          avatar: kiiroUrl,
          badgeColor: '#D95843',
          text: '等等！橘子筐里怎么在「滴答滴答」响？！快点开橘子筐检查一下！',
        });
        scheduleTimer(() => {
          setKiiroAngry(false);
          setIsActing(false);
        }, 650);
      }, 3350);
      return;
    }

    // step 2 时再拉烤年糕：同样触发拉丝 & 桂可爱星星眼，再提醒检查橘子筐
    if (step === 2) {
      soundEngine.playMochiSnap();
      setMochiActive(true);
      if (mochiResetRef.current !== null) window.clearTimeout(mochiResetRef.current);
      mochiResetRef.current = window.setTimeout(() => setMochiActive(false), 1800);
      spawnSfx('滋溜—啵！', '54%', '48%', '#C76D32');
      triggerKatsuraCuteReaction(2400, true);
      setDialogue({
        speaker: '轻松熊',
        avatar: rilakkumaUrl,
        badgeColor: '#9D6538',
        text: '哇又拉出长丝啦，看桂都看入迷了～不过桌中间的橘子筐还在滴答响，先点它看看吧！',
      });
      return;
    }

    // step === 3 筹备完成后：每次拉年糕都让桂换上可爱的星星眼表情 + 轮换轻松熊/桂的温馨互动台词
    soundEngine.playMochiSnap();
    setMochiActive(true);
    if (mochiResetRef.current !== null) window.clearTimeout(mochiResetRef.current);
    mochiResetRef.current = window.setTimeout(() => setMochiActive(false), 2000);
    spawnSfx('滋溜—啵！', '55%', '48%', '#C76D32');
    triggerKatsuraCuteReaction(2600, true);

    const idx = freePlayIdxRef.current.rilakkuma++;
    if (idx % 2 === 0) {
      setDialogue({
        speaker: '桂小太郎',
        avatar: katsuraCalmUrl,
        badgeColor: '#385A8F',
        text: '每次看轻松熊拉烤年糕……这软乎乎的画面实在太治愈、太犯规了！',
      });
    } else {
      setDialogue({
        speaker: '轻松熊',
        avatar: rilakkumaUrl,
        badgeColor: '#9D6538',
        text: NEW_YEAR_CONFIG.rilakkumaLines[idx % NEW_YEAR_CONFIG.rilakkumaLines.length],
      });
    }
  };

  // 轻松熊背后小拉链自由彩蛋（step === 3 开放）
  const handleRilakkumaZipper = () => {
    if (isActing || zipperOpen) return;
    soundEngine.playZipperSlide();
    setZipperOpen(true);
    spawnSfx('刺啦～', '61%', '44%', '#4B8BB2');
    setDialogue({
      speaker: '轻松熊',
      avatar: rilakkumaUrl,
      badgeColor: '#4B8BB2',
      text: NEW_YEAR_CONFIG.rilakkumaZipperLine,
    });
    scheduleTimer(() => setZipperOpen(false), 2500);
  };

  // 3. 点击橘子筐里的 Justaway
  const handleJustawayInteraction = () => {
    if (isActing) return;

    if (step === 0) {
      soundEngine.playBubbleTap();
      setDialogue({
        speaker: '鼻孔鸡',
        avatar: kiiroUrl,
        badgeColor: '#D4881E',
        text: '橘子筐现在安安静静的，先帮我把左边发呆待机的桂叫醒呀！',
      });
      return;
    }

    if (step === 1) {
      soundEngine.playBubbleTap();
      setDialogue({
        speaker: '鼻孔鸡',
        avatar: kiiroUrl,
        badgeColor: '#D4881E',
        text: '先去帮右边的轻松熊把烤年糕拉丝尝一口，橘子留到最后检查！',
      });
      return;
    }

    // 主线第 3 步（step 2 -> step 3 全部筹备完成！）：剧烈摇晃 -> 砰!! 迷你迎春花瓣烟花 & 炸翘呆毛
    if (step === 2) {
      setIsActing(true);
      soundEngine.playJustawayPop();
      setJustawayTicking(true);
      onUnlockEgg('desktopGuest');
      onUnlockEgg('kiiroPuff');

      scheduleTimer(() => {
        setJustawayTicking(false);
        setJustawayPopping(true);
        setKiiroFrizzy(true);
        setStep(3);
        spawnSfx('砰!!', '46%', '39%', '#D95843');
        setDialogue({
          speaker: '鼻孔鸡',
          avatar: justawayUrl,
          badgeColor: '#D95843',
          text: '噗嘶！！原来杰士塔威是个无害的迎春花瓣礼花筒，把我的呆毛都炸翘啦！',
        });
      }, 420);

      // 花瓣落下，窗外第一束星火升起，桂温柔收束引出第三幕零点烟花
      scheduleTimer(() => {
        setJustawayPopping(false);
        setKiiroFrizzy(false);
        soundEngine.playSparkleHeart();
        setDialogue({
          speaker: '桂小太郎',
          avatar: katsuraCalmUrl,
          badgeColor: '#385A8F',
          text: '跨年筹备全部就绪了！你看窗外，第一束迎新星火已经升空——我们推开纸门迎接 2027 吧。',
        });
        setIsActing(false);
      }, 2500);
      return;
    }

    // step === 3 完成后再次点 Justaway：随时再放一朵迷你花瓣礼花
    soundEngine.playJustawayPop();
    setJustawayTicking(true);
    scheduleTimer(() => {
      setJustawayTicking(false);
      setJustawayPopping(true);
      setKiiroFrizzy(true);
      spawnSfx('砰!!', '46%', '39%', '#D95843');
      setDialogue({
        speaker: '暖桌彩蛋',
        avatar: justawayUrl,
        badgeColor: '#D95843',
        text: NEW_YEAR_CONFIG.justawayPopLine,
      });
      scheduleTimer(() => {
        setJustawayPopping(false);
        setKiiroFrizzy(false);
      }, 1600);
    }, 340);
  };

  // 4. 点击鼻孔鸡
  const handleKiiroInteraction = () => {
    if (isActing) return;
    soundEngine.playKiiroPuff();
    setKiiroAngry(true);
    spawnSfx('噗嘶!!', '33%', '21%', '#D95843');
    scheduleTimer(() => setKiiroAngry(false), 1200);

    if (step === 0) {
      setDialogue({
        speaker: '鼻孔鸡',
        avatar: kiiroUrl,
        badgeColor: '#D4881E',
        text: '噗嘶！别戳我啦，快点上面箭头指着的桂，把他叫醒端荞麦面！',
      });
    } else if (step === 1) {
      setDialogue({
        speaker: '鼻孔鸡',
        avatar: kiiroUrl,
        badgeColor: '#D4881E',
        text: '第 2 步啦！快点暖桌右边的轻松熊，帮它把烤年糕拉出丝来～',
      });
    } else if (step === 2) {
      setDialogue({
        speaker: '鼻孔鸡',
        avatar: kiiroUrl,
        badgeColor: '#D95843',
        text: '橘子筐还在滴答响呢！快点桌中间的橘子筐看看是什么！',
      });
    } else {
      const idx = freePlayIdxRef.current.kiiro++;
      setDialogue({
        speaker: '鼻孔鸡',
        avatar: kiiroUrl,
        badgeColor: '#D4881E',
        text: NEW_YEAR_CONFIG.kiiroitoriLines[idx % NEW_YEAR_CONFIG.kiiroitoriLines.length],
      });
    }
  };

  // 5. 点击窗外伊丽莎白
  const handleElizabethInteraction = () => {
    if (isActing) return;
    soundEngine.playBubbleTap();

    if (step < 3) {
      const hints = [
        '桂从昨晚待机到现在快睡着了，先点他！',
        '轻松熊正眼巴巴等着你帮它拉烤年糕呢！',
        '桌中间橘子筐里的杰士塔威有惊喜，快点它！',
      ];
      setElizabethSign('指路中');
      setDialogue({
        speaker: '伊丽莎白举牌',
        avatar: elizabethUrl,
        badgeColor: '#385A8F',
        text: `窗外的伊丽莎白悄悄举起木牌提示：「${hints[step]}」`,
      });
      scheduleTimer(() => setElizabethSign(null), 2400);
      return;
    }

    const idx = freePlayIdxRef.current.elizabeth++;
    const sign =
      NEW_YEAR_CONFIG.elizabethSigns[idx % NEW_YEAR_CONFIG.elizabethSigns.length];
    setElizabethSign(sign);
    setDialogue({
      speaker: '伊丽莎白举牌',
      avatar: elizabethUrl,
      badgeColor: '#385A8F',
      text: `窗外的伊丽莎白高高举起专属木牌：「${sign}」`,
    });
  };

  // 当前步骤对应的目标上方跳动漫画引导坐标（统一 16:9 世界百分比坐标，纯 absolute）
  const activeGuide =
    !isActing && step === 0
      ? {
          left: '43.2%',
          bottom: '56.5%',
          label: '点我叫醒桂',
          onTap: handleKatsuraInteraction,
        }
      : !isActing && step === 1
        ? {
            left: '58.7%',
            bottom: '45.8%',
            label: '按住向上拖拉年糕 ↑',
            onTap: handleRilakkumaInteraction,
          }
        : !isActing && step === 2
          ? {
              left: '49.9%',
              bottom: '34.8%',
              label: '滴答异响?!',
              onTap: handleJustawayInteraction,
            }
          : null;

  return (
    <div className="touch-none-strict relative flex h-[100dvh] w-full items-center justify-center bg-[#FCF6E8] p-2 sm:p-3.5">
      <div className="relative flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl border-[2.8px] border-[#2E2420] bg-[#EADBC0] shadow-[4px_5px_0_rgba(46,36,32,0.16)]">
        {/* ==================== 顶部：清爽章节名、倒计时与低调「直接看烟花」跳过入口 ==================== */}
        <header className="relative z-30 flex items-center justify-between gap-1.5 border-b-[2px] border-[#2E2420] bg-[#FCF6E8] px-2.5 py-2 pr-24 sm:px-5 sm:pr-32">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <span className="shrink-0 whitespace-nowrap rounded-sm border-[1.5px] border-[#2E2420] bg-[#D95843] px-1.5 py-0.5 font-serif text-[10.5px] font-bold tracking-wide text-[#FFFDF7] sm:px-2 sm:text-[11px]">
              第二幕·暖桌屋
            </span>
            <div className=" truncate text-[11.5px] font-bold text-[#2E2420] sm:text-sm">
              <span className="mr-1 hidden text-[11px] text-[#7A5B43] sm:inline">距 2027 零点</span>
              <span className="whitespace-nowrap font-serif font-black tracking-wide">{countdownText}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartFireworks}
            className="shrink-0 whitespace-nowrap rounded-full border-[1.5px] border-[#2E2420]/55 bg-[#FFFDF7] px-2 py-0.5 text-[10.5px] font-medium text-[#6A523F] transition-colors hover:border-[#2E2420] hover:bg-[#FFE4B5] hover:text-[#2E2420] active:scale-95 sm:px-2.5 sm:text-[11px]"
          >
            直接看烟花 →
          </button>
        </header>

        {/* ==================== 中央：和室主舞台视口 ==================== */}
        <div className="relative flex-1 overflow-hidden bg-[#DDD0B3]">
          {/* 左上角精致漫画风「跨年筹备清单（0/3 ~ 3/3）」（悬浮于左上留白墙面区，绝不遮挡角色与窗景） */}
          <aside
            style={{ position: 'absolute', left: '10px', top: '10px', zIndex: 38 }}
            className="w-[204px] rounded-lg border-[2px] border-[#2E2420] bg-[#FCF6E8]/95 px-2.5 py-2 shadow-[2.5px_2.5px_0_rgba(46,36,32,0.18)] sm:w-[222px] sm:px-3 sm:py-2.5"
          >
            <div className="mb-1.5 flex items-center justify-between border-b border-dashed border-[#2E2420]/30 pb-1">
              <span className="font-serif text-[11.5px] font-black tracking-wide text-[#2E2420] sm:text-xs">
                跨年筹备清单
              </span>
              <span
                className={`rounded-full px-1.5 py-[0.5px] text-[10px] font-black ${
                  step === 3
                    ? 'bg-[#D95843] text-[#FFFDF7]'
                    : 'bg-[#FFE4B5] text-[#2E2420]'
                }`}
              >
                {step}/3
              </span>
            </div>

            <ul className="space-y-1">
              {PREP_CHECKLIST.map((label, idx) => {
                const done = step > idx;
                const current = step === idx;
                return (
                  <li
                    key={label}
                    className={`flex items-center gap-1.5 text-[10.5px] leading-tight sm:text-[11.5px] ${
                      done
                        ? 'text-[#6A7B5E] line-through'
                        : current
                          ? 'font-bold text-[#2E2420]'
                          : 'text-[#9A8570]'
                    }`}
                  >
                    {/* 漫画手绘勾选方框 */}
                    <span
                      className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] text-[9px] font-black ${
                        done
                          ? 'border-[#5D7A58] bg-[#E3EFE0] text-[#456340]'
                          : current
                            ? 'border-[#D95843] bg-[#FFF4DC] text-[#D95843]'
                            : 'border-[#B8A58E] bg-[#FFFDF8] text-transparent'
                      }`}
                    >
                      {done ? '✓' : current ? '•' : ''}
                    </span>
                    <span className="truncate">{label}</span>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* 统一 16:9 世界画布（纯 absolute 百分比坐标，双端零错位） */}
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
            {/* ==================== Layer 1 (z-10)：和室背景 + 窗外雪景/升空星火 + 窗外伊丽莎白 ==================== */}
            <img
              src={edoRoomBgUrl}
              alt="江户冬夜和室"
              draggable={false}
              style={{ position: 'absolute', inset: 0, zIndex: 10 }}
              className="pointer-events-none h-full w-full object-cover"
            />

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
                  highlighted={false}
                  onClick={handleElizabethInteraction}
                />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#1B2948]/18"
              />
            </div>

            {/* 桂举牌时的日漫速度线分镜衬底 */}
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

            {/* 暖桌被下方的榻榻米左下方接触大投影 */}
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

            {/* ==================== Layer 2 (z-20)：人物层 ==================== */}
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
                highlighted={!isActing && step === 0}
                onClick={handleKatsuraInteraction}
              />
            </div>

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
                zipperOpen={zipperOpen}
                showZipperPull={step === 3}
                showDragHint={!isActing && step === 1}
                highlighted={!isActing && step === 1}
                onMochiStretchStart={handleMochiStretchStart}
                onTriggerMochi={handleRilakkumaInteraction}
                onTriggerZipper={handleRilakkumaZipper}
              />
            </div>

            {/* ==================== Layer 3 (z-30)：前景暖桌遮挡层、桌面道具与榻榻米鼻孔鸡 ==================== */}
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
                ticking={justawayTicking || (!isActing && step === 2)}
                popping={justawayPopping}
                highlighted={!isActing && step === 2}
                onClick={handleJustawayInteraction}
              />
            </div>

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
                highlighted={false}
                onClick={handleKiiroInteraction}
              />
            </div>

            {/* ==================== 当前步骤目标上方的轻柔跳动漫画小箭头与「点我」引导气泡 ==================== */}
            {activeGuide && (
              <div
                style={{
                  position: 'absolute',
                  left: activeGuide.left,
                  bottom: activeGuide.bottom,
                  transform: 'translateX(-50%)',
                  zIndex: 37,
                }}
              >
                <button
                  type="button"
                  onClick={activeGuide.onTap}
                  className="animate-bounce flex flex-col items-center cursor-pointer"
                >
                  <span className="whitespace-nowrap rounded-full border-[2px] border-[#2E2420] bg-[#FFE4B5] px-2.5 py-0.5 text-[11px] font-black tracking-wide text-[#2E2420] shadow-[2px_2px_0_#2E2420]">
                    {activeGuide.label}
                  </span>
                  <svg
                    width="14"
                    height="10"
                    viewBox="0 0 14 10"
                    className="-mt-[1.5px] drop-shadow-[1px_1px_0_#2E2420]"
                  >
                    <polygon
                      points="1,0 13,0 7,9"
                      fill="#FFE4B5"
                      stroke="#2E2420"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            )}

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

        {/* ==================== 底部：清爽连贯漫画对白栏 + 全部完成后的推门跨年主按钮 ==================== */}
        <footer className="relative z-30 border-t-[2.6px] border-[#2E2420] bg-[#FCF6E8] px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="manga-panel-soft flex items-center gap-2.5 rounded-xl px-3 py-2 sm:gap-3.5 sm:px-4 sm:py-2.5">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-[2px] border-[#2E2420] bg-[#EFE3CA] sm:h-11 sm:w-11">
              <img
                src={dialogue.avatar}
                alt={dialogue.speaker}
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="mb-0.5 flex items-center justify-between gap-2">
                <span
                  style={{ backgroundColor: dialogue.badgeColor }}
                  className="shrink-0 whitespace-nowrap rounded-sm px-2 py-[1px] text-[10px] font-bold tracking-wider text-[#FFFDF7] sm:text-[10.5px]"
                >
                  {dialogue.speaker}
                </span>
                <span className="truncate text-[10px] font-medium text-[#85674E] sm:text-[10.5px]">
                  {step === 1
                    ? '提示：按住轻松熊烤年糕向上拖（或轻点）拉丝'
                    : step < 3
                      ? `进度 ${step}/3 · 点击画面引导目标`
                      : '提示：按住烤年糕向上拉，每次都会让桂冒星星眼哦'}
                </span>
              </div>
              <p
                key={dialogue.text}
                className="animate-manga-pop text-xs font-medium leading-snug text-[#2E2420] sm:text-[13.5px] sm:leading-relaxed"
              >
                {dialogue.text}
              </p>
            </div>
          </div>

          {/* 3/3 全部完成后，温柔浮现醒目的跨年主按钮 */}
          {step === 3 && (
            <div className="animate-manga-pop mt-2.5 flex justify-center">
              <button
                type="button"
                onClick={onStartFireworks}
                className="w-full rounded-full border-[2.4px] border-[#2E2420] bg-[#D95843] px-6 py-2.5 text-center text-xs font-black tracking-wider text-[#FFFDF7] shadow-[3px_3px_0_#2E2420] transition-transform hover:scale-[1.02] active:scale-95 sm:w-auto sm:px-8 sm:text-sm"
              >
                ✦ 筹备完成 · 推开纸门迎接 2027 新年快乐！
              </button>
            </div>
          )}
        </footer>
      </div>
    </div>
  );
};

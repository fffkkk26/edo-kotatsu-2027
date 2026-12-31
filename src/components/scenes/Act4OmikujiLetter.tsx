import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getLetterSalutation,
  getLetterSignature,
  NEW_YEAR_CONFIG,
  OmikujiFortune,
} from '../../config/newYearConfig';
import { soundEngine } from '../../audio/soundEngine';
import { KiiroitoriCharacter } from '../svg/KiiroitoriCharacter';

interface Act4Props {
  drawnFortune: OmikujiFortune | null;
  onSelectFortune: (fortune: OmikujiFortune) => void;
  onGeneratePostcard: (fortuneToUse: OmikujiFortune) => void;
  onBackToFireworks: () => void;
  onBackToRoom: () => void;
}

const UNLOCK_TIMESTAMP = new Date(NEW_YEAR_CONFIG.targetNewYearIso).getTime();

const LOCKED_TOAST_LINES = [
  '桂正在门口严肃站岗：零点之前谁也不能偷看！',
  '轻松熊说先吃口烤年糕，2027.1.1 00:00 再拆封嘛～',
  '火漆还没松开呢，新年第一秒就能打开啦！',
];

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function formatRemaining(ms: number) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

/**
 * 幕四：终幕祈愿 —— 分两步循序渐进呈现，画面从容不拥挤：
 * - 第一步 ('omikuji')：鼻孔鸡与神社木签筒专场，摇出 2027 专属吉签
 * - 第二步 ('letter')：
 *   - 2027.01.01 00:00 (+08:00) 前：显示火漆封缄信封与倒计时，严格隐藏正文并锁定纪念卡生成
 *   - 2027.01.01 00:00 (+08:00) 起：火漆松开，点击拆开信封后逐行浮现跨年信笺并可生成 9:16 纪念卡
 */
export const Act4OmikujiLetter: React.FC<Act4Props> = ({
  drawnFortune,
  onSelectFortune,
  onGeneratePostcard,
  onBackToFireworks,
  onBackToRoom,
}) => {
  const forceUnlockPreview = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('previewLetter') === '1';
  }, []);

  const [subStage, setSubStage] = useState<'omikuji' | 'letter'>('omikuji');
  const [isShaking, setIsShaking] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);
  const [generatingCard, setGeneratingCard] = useState(false);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isEnvelopeOpened, setIsEnvelopeOpened] = useState(false);
  const [envelopeShake, setEnvelopeShake] = useState(false);
  const [lockedToast, setLockedToast] = useState<string | null>(null);

  const lastShakeTimeRef = useRef(0);
  const motionPermRequestedRef = useRef(false);
  const toastIdxRef = useRef(0);
  const shakeTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const remainingMs = forceUnlockPreview ? 0 : Math.max(0, UNLOCK_TIMESTAMP - nowMs);
  const isTimeUnlocked = remainingMs === 0;
  const countdown = formatRemaining(remainingMs);

  // 未解锁时每秒刷新一次倒计时，到达 2027.1.1 00:00 自动解锁
  useEffect(() => {
    if (forceUnlockPreview || isTimeUnlocked) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [forceUnlockPreview, isTimeUnlocked]);

  // 清理信封轻摇与气泡提示定时器
  useEffect(() => {
    return () => {
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // 只有到达 2027.1.1 00:00 且用户拆开信封后，才启动逐行渐显动画
  useEffect(() => {
    if (subStage !== 'letter' || !isTimeUnlocked || !isEnvelopeOpened) {
      setVisibleLines(0);
      return;
    }
    setVisibleLines(0);
    const total = NEW_YEAR_CONFIG.letter.paragraphs.length + 2;
    const timers: number[] = [];
    for (let i = 1; i <= total; i++) {
      timers.push(
        window.setTimeout(() => {
          setVisibleLines(i);
        }, i * 360)
      );
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [subStage, isTimeUnlocked, isEnvelopeOpened]);

  const triggerDrawFortune = useCallback(() => {
    if (isShaking) return;
    setIsShaking(true);
    soundEngine.playOmikujiShake();

    window.setTimeout(() => {
      const list = NEW_YEAR_CONFIG.omikujiList;
      const pool =
        drawnFortune && list.length > 1
          ? list.filter((item) => item.id !== drawnFortune.id)
          : list;
      const picked = pool[Math.floor(Math.random() * pool.length)];

      setIsShaking(false);
      soundEngine.playOmikujiReveal();
      onSelectFortune(picked);
    }, 800);
  }, [drawnFortune, isShaking, onSelectFortune]);

  const requestMotionIfAvailable = async () => {
    if (motionPermRequestedRef.current || typeof window === 'undefined') return;
    motionPermRequestedRef.current = true;
    try {
      const DME = window.DeviceMotionEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (DME && typeof DME.requestPermission === 'function') {
        await DME.requestPermission();
      }
    } catch {
      // ignore on non-HTTPS / restricted WebViews
    }
  };

  useEffect(() => {
    if (subStage !== 'omikuji') return;
    const handleMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.hypot(acc.x ?? 0, acc.y ?? 0, acc.z ?? 0);
      if (mag > 22.5) {
        const now = Date.now();
        if (now - lastShakeTimeRef.current > 1800) {
          lastShakeTimeRef.current = now;
          triggerDrawFortune();
        }
      }
    };
    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [subStage, triggerDrawFortune]);

  const handleBoxClick = () => {
    requestMotionIfAvailable();
    triggerDrawFortune();
  };

  const handleOpenLetter = () => {
    soundEngine.playDoorSlide();
    if (!drawnFortune) {
      const fallback =
        NEW_YEAR_CONFIG.omikujiList[
          Math.floor(Math.random() * NEW_YEAR_CONFIG.omikujiList.length)
        ];
      onSelectFortune(fallback);
    }
    setSubStage('letter');
  };

  const handleEnvelopeClick = () => {
    if (!isTimeUnlocked) {
      soundEngine.playBubbleTap();
      setEnvelopeShake(false);
      // 强制重新触发摇晃动画
      window.requestAnimationFrame(() => {
        setEnvelopeShake(true);
      });
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = window.setTimeout(() => setEnvelopeShake(false), 460);

      const line = LOCKED_TOAST_LINES[toastIdxRef.current % LOCKED_TOAST_LINES.length];
      toastIdxRef.current += 1;
      setLockedToast(line);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => setLockedToast(null), 3200);
      return;
    }

    soundEngine.playOmikujiReveal();
    setLockedToast(null);
    setIsEnvelopeOpened(true);
  };

  const handleOpenPostcard = async () => {
    if (generatingCard || !isTimeUnlocked || !isEnvelopeOpened) return;
    setGeneratingCard(true);
    soundEngine.playBubbleTap();
    const fortune =
      drawnFortune ??
      NEW_YEAR_CONFIG.omikujiList[
        Math.floor(Math.random() * NEW_YEAR_CONFIG.omikujiList.length)
      ];
    if (!drawnFortune) onSelectFortune(fortune);
    await onGeneratePostcard(fortune);
    setGeneratingCard(false);
  };

  const isLetterVisible = isTimeUnlocked && isEnvelopeOpened;

  return (
    <div className="relative flex h-[100dvh] w-full items-center justify-center bg-[#FCF6E8] p-2 sm:p-4">
      <div className="relative flex h-full w-full max-w-3xl flex-col overflow-hidden rounded-xl border-[2.8px] border-[#2E2420] bg-[#FAF2E1] shadow-[4px_5px_0_rgba(46,36,32,0.16)]">
        {/* 顶部章节与返回导航条 */}
        <header className="flex items-center justify-between gap-2 border-b-[2px] border-[#2E2420] bg-[#FCF6E8] px-3 py-2.5 pr-28 sm:px-5 sm:pr-32">
          <div className="flex shrink-0 items-center gap-2">
            {subStage === 'letter' ? (
              <button
                type="button"
                onClick={() => setSubStage('omikuji')}
                className="shrink-0 whitespace-nowrap rounded-full border-[1.8px] border-[#2E2420] bg-[#FFFDF7] px-3 py-1 text-[11px] font-bold text-[#2E2420] active:scale-95"
              >
                ← 重看吉签
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onBackToFireworks}
                  className="shrink-0 whitespace-nowrap rounded-full border-[1.8px] border-[#2E2420] bg-[#FFFDF7] px-2.5 py-1 text-[11px] font-bold text-[#2E2420] active:scale-95"
                >
                  ← 星空烟花
                </button>
                <button
                  type="button"
                  onClick={onBackToRoom}
                  className="shrink-0 whitespace-nowrap rounded-full border-[1.8px] border-[#2E2420] bg-[#FFFDF7] px-2.5 py-1 text-[11px] font-bold text-[#2E2420] active:scale-95"
                >
                  暖桌屋
                </button>
              </>
            )}
          </div>

          <span className="shrink-0 whitespace-nowrap rounded-sm border-[1.5px] border-[#2E2420] bg-[#FFFDF7] px-2 py-0.5 font-serif text-[11px] font-bold tracking-wider text-[#8C5B3C] sm:px-2.5">
            <span className="hidden sm:inline">
              {subStage === 'omikuji'
                ? '终幕 (1/2) · 新岁御神签'
                : isLetterVisible
                  ? '终幕 (2/2) · 跨年寄语信笺'
                  : '终幕 (2/2) · 2027 封缄信封'}
            </span>
            <span className="sm:hidden">
              {subStage === 'omikuji'
                ? '御神签'
                : isLetterVisible
                  ? '跨年信笺'
                  : '封缄信封'}
            </span>
          </span>
        </header>

        {/* ==================== 步骤 1：专注抽签仪式 ==================== */}
        {subStage === 'omikuji' ? (
          <div className="manga-scroll flex flex-1 flex-col items-center justify-center px-4 py-5 sm:px-8">
            <div className="manga-panel relative w-full max-w-xl overflow-hidden rounded-2xl p-5 sm:p-7">
              <div className="bg-halftone-warm pointer-events-none absolute inset-0 opacity-45" />

              <div className="relative z-10 flex flex-col items-center text-center">
                <span className="rounded-sm border-[1.8px] border-[#2E2420] bg-[#D95843] px-3 py-0.5 text-xs font-bold tracking-widest text-[#FFFDF7]">
                  银魂 × 轻松熊 · 2027 限定御神签
                </span>
                <p className="mt-2 text-xs text-[#6E543F] sm:text-sm">
                  新岁伊始，点一下木签筒（或摇一摇手机），抽出你的 2027 第一支吉签
                </p>

                {/* 鼻孔鸡高清立绘 + 神社木签筒 */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={handleBoxClick}
                  onKeyDown={(e) => e.key === 'Enter' && handleBoxClick()}
                  className="group my-3 flex cursor-pointer items-end justify-center gap-3"
                >
                  <KiiroitoriCharacter
                    angryPuff={false}
                    highlighted={!drawnFortune}
                    onClick={handleBoxClick}
                    className="h-28 w-28 sm:h-32 sm:w-32"
                  />

                  <div
                    className={
                      isShaking
                        ? 'animate-omikuji-shake'
                        : 'transition-transform group-hover:-rotate-3'
                    }
                  >
                    <svg width="88" height="126" viewBox="0 0 96 136" className="overflow-visible">
                      <g
                        className="transition-transform duration-300"
                        transform={
                          isShaking
                            ? 'translate(0, -14)'
                            : drawnFortune
                              ? 'translate(0, -18)'
                              : 'translate(0, 8)'
                        }
                      >
                        <rect
                          x="44"
                          y="4"
                          width="8"
                          height="34"
                          rx="1.5"
                          fill="#F3DFC1"
                          stroke="#2E2420"
                          strokeWidth="2.2"
                        />
                        <rect
                          x="44"
                          y="4"
                          width="8"
                          height="9"
                          rx="1"
                          fill="#D95843"
                          stroke="#2E2420"
                          strokeWidth="1.8"
                        />
                      </g>
                      <polygon
                        points="26,28 70,28 80,38 16,38"
                        fill="#DFB67E"
                        stroke="#2E2420"
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                      />
                      <circle cx="48" cy="33" r="4" fill="#2E2420" />
                      <rect
                        x="16"
                        y="38"
                        width="64"
                        height="86"
                        rx="3"
                        fill="#C9985B"
                        stroke="#2E2420"
                        strokeWidth="2.8"
                      />
                      <rect x="33" y="39" width="30" height="84" fill="#D8AA6D" />
                      <line x1="33" y1="38" x2="33" y2="124" stroke="#2E2420" strokeWidth="1.8" />
                      <line x1="63" y1="38" x2="63" y2="124" stroke="#2E2420" strokeWidth="1.8" />
                      <rect
                        x="36"
                        y="48"
                        width="24"
                        height="64"
                        rx="1.5"
                        fill="#FFFDF7"
                        stroke="#2E2420"
                        strokeWidth="2"
                      />
                      <text
                        x="48"
                        y="67"
                        textAnchor="middle"
                        fill="#D95843"
                        fontSize="11"
                        fontWeight="900"
                        className="font-serif"
                      >
                        御神
                      </text>
                      <text
                        x="48"
                        y="84"
                        textAnchor="middle"
                        fill="#2E2420"
                        fontSize="12"
                        fontWeight="900"
                        className="font-serif"
                      >
                        籤
                      </text>
                      <text
                        x="48"
                        y="103"
                        textAnchor="middle"
                        fill="#8C6A4F"
                        fontSize="8.5"
                        fontWeight="700"
                      >
                        2027
                      </text>
                      <line x1="16" y1="45" x2="80" y2="45" stroke="#D95843" strokeWidth="3.2" />
                    </svg>
                  </div>
                </div>

                {/* 抽签按钮或签文展开卡片 */}
                {!drawnFortune ? (
                  <button
                    type="button"
                    onClick={handleBoxClick}
                    disabled={isShaking}
                    className="mt-2 rounded-full border-[2.4px] border-[#2E2420] bg-[#FFE4B5] px-6 py-2.5 text-sm font-black tracking-wider text-[#2E2420] shadow-[3px_3px_0_#2E2420] transition-transform hover:scale-105 active:scale-95"
                  >
                    {isShaking ? '哗啦哗啦摇签中…' : '点我摇一摇 · 抽取 2027 第一签'}
                  </button>
                ) : (
                  <div
                    key={drawnFortune.id}
                    className="animate-manga-pop mt-2 w-full rounded-xl border-[2.4px] border-[#D95843] bg-[#FFFDF8] p-4 text-left shadow-[3px_3px_0_rgba(217,88,67,0.22)]"
                  >
                    <div className="flex items-center justify-between border-b-[1.5px] border-dashed border-[#D95843]/50 pb-2">
                      <span className="rounded-sm bg-[#D95843] px-3 py-0.5 font-serif text-sm font-black tracking-widest text-[#FFFDF7]">
                        {drawnFortune.rank}
                      </span>
                      <span className="font-serif text-base font-bold text-[#2E2420]">
                        「{drawnFortune.title}」
                      </span>
                    </div>

                    <div className="mt-3 space-y-2 text-xs leading-relaxed text-[#2E2420] sm:text-[13.5px]">
                      <div>
                        <span className="mr-1.5 inline-block rounded-sm border border-[#385A8F] bg-[#EDF2F8] px-1.5 py-[1px] text-[10.5px] font-bold text-[#385A8F]">
                          桂的判词
                        </span>
                        <span>{drawnFortune.gintamaVerdict}</span>
                      </div>
                      <div>
                        <span className="mr-1.5 inline-block rounded-sm border border-[#9D6538] bg-[#FBF3E8] px-1.5 py-[1px] text-[10.5px] font-bold text-[#9D6538]">
                          轻松熊宜忌
                        </span>
                        <span>{drawnFortune.rilakkumaAdvice}</span>
                      </div>
                      <div className="pt-1 text-xs font-bold text-[#82644B]">
                        ✦ 2027 幸运物：{drawnFortune.luckyItem}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-between">
                      <button
                        type="button"
                        onClick={handleBoxClick}
                        disabled={isShaking}
                        className="rounded-full border-[1.8px] border-[#2E2420] bg-[#FFFDF7] px-4 py-1.5 text-xs font-bold text-[#2E2420] active:scale-95"
                      >
                        {isShaking ? '摇签中…' : '再摇一支看看'}
                      </button>

                      <button
                        type="button"
                        onClick={handleOpenLetter}
                        className="rounded-full border-[2.2px] border-[#2E2420] bg-[#D95843] px-5 py-2 text-xs font-black tracking-wider text-[#FFFDF7] shadow-[2.5px_2.5px_0_#2E2420] transition-transform hover:scale-[1.02] active:scale-95 sm:text-sm"
                      >
                        {isTimeUnlocked
                          ? '收好吉签 · 拆开给你的 2027 跨年信 →'
                          : '收好吉签 · 查看 2027 封缄信封 →'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : !isLetterVisible ? (
          /* ==================== 步骤 2A：2027.1.1 00:00 火漆封缄信封 ==================== */
          <>
            <div className="manga-scroll flex flex-1 flex-col px-3.5 py-4 sm:px-7 sm:py-6">
              {drawnFortune && (
                <div className="mb-3 flex items-center justify-between rounded-lg border-[1.8px] border-[#D95843]/70 bg-[#FFFDF8] px-3 py-1.5 text-xs">
                  <div>
                    <span className="mr-2 rounded-sm bg-[#D95843] px-2 py-0.5 font-serif font-bold text-[#FFFDF7]">
                      {drawnFortune.rank}
                    </span>
                    <span className="font-serif font-bold text-[#2E2420]">
                      {drawnFortune.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#8C6A4F]">
                    {isTimeUnlocked ? '可一并印入纪念卡' : '纪念卡将于零点解锁'}
                  </span>
                </div>
              )}

              <section className="manga-panel-soft relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-xl px-5 py-6 text-center sm:px-8 sm:py-8">
                <div className="bg-halftone-warm pointer-events-none absolute inset-0 opacity-45" />

                <div className="relative z-10 flex w-full max-w-md flex-col items-center">
                  <span className="text-[10.5px] font-bold tracking-[0.24em] text-[#D95843]">
                    SEALED LETTER · 2027.01.01 00:00
                  </span>
                  <h2 className="mt-1 font-serif text-xl font-black tracking-wider text-[#2E2420] sm:text-2xl">
                    {isTimeUnlocked ? '零点已至 · 可以拆信啦' : '给你的 2027 跨年信'}
                  </h2>

                  {/* 轻点未解锁信封时的漫画风提醒气泡 */}
                  <div className="mt-2.5 flex min-h-[34px] items-center justify-center">
                    {lockedToast && (
                      <div className="animate-manga-pop rounded-full border-[1.8px] border-[#2E2420] bg-[#FFE4B5] px-3.5 py-1 text-xs font-bold text-[#2E2420] shadow-[2px_2px_0_rgba(46,36,32,0.16)]">
                        {lockedToast}
                      </div>
                    )}
                  </div>

                  {/* 2D 手绘漫画火漆信封 */}
                  <button
                    type="button"
                    onClick={handleEnvelopeClick}
                    aria-label={isTimeUnlocked ? '点击拆开 2027 跨年信封' : '2027.1.1 00:00 后方可拆封'}
                    className={`group relative mt-1 w-full max-w-[330px] cursor-pointer focus:outline-none ${
                      envelopeShake
                        ? 'animate-envelope-wiggle'
                        : 'transition-transform duration-300 hover:-translate-y-1 active:scale-[0.98]'
                    }`}
                  >
                    <svg viewBox="0 0 360 235" className="h-auto w-full overflow-visible">
                      {/* 纸片硬朗阴影 */}
                      <rect
                        x="14"
                        y="16"
                        width="336"
                        height="208"
                        rx="12"
                        fill="rgba(46,36,32,0.14)"
                      />
                      {/* 信封主体 */}
                      <rect
                        x="8"
                        y="10"
                        width="336"
                        height="208"
                        rx="12"
                        fill="#FFFDF7"
                        stroke="#2E2420"
                        strokeWidth="2.8"
                      />
                      {/* 内衬微暖底纹 */}
                      <rect
                        x="16"
                        y="18"
                        width="320"
                        height="192"
                        rx="8"
                        fill="none"
                        stroke="#E2D3BA"
                        strokeWidth="1.4"
                        strokeDasharray="6 5"
                      />
                      {/* 信封下方折痕 */}
                      <path
                        d="M 12,212 L 154,116 M 340,212 L 198,116"
                        stroke="#E2D3BA"
                        strokeWidth="1.6"
                      />
                      {/* 顶部三角封盖 */}
                      <path
                        d="M 10,16 L 176,130 L 342,16"
                        fill="#F8EDD6"
                        stroke="#2E2420"
                        strokeWidth="2.6"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M 28,22 L 176,119 L 324,22"
                        fill="none"
                        stroke="#D4C0A1"
                        strokeWidth="1.3"
                        strokeDasharray="5 4"
                      />

                      {/* 右上角新年小邮票 */}
                      <g transform="translate(278, 28)">
                        <rect
                          x="0"
                          y="0"
                          width="48"
                          height="56"
                          rx="3"
                          fill="#FCF6E8"
                          stroke="#D95843"
                          strokeWidth="1.8"
                          strokeDasharray="4 2"
                        />
                        <circle cx="24" cy="23" r="9" fill="#F2B8B5" />
                        <circle cx="24" cy="23" r="3" fill="#D95843" />
                        <text
                          x="24"
                          y="47"
                          textAnchor="middle"
                          fill="#D95843"
                          fontSize="10"
                          fontWeight="900"
                          className="font-serif"
                        >
                          2027
                        </text>
                      </g>

                      {/* 左下角收件人称呼与邮戳提示 */}
                      <text
                        x="28"
                        y="174"
                        fill="#2E2420"
                        fontSize="16"
                        fontWeight="900"
                        className="font-serif"
                      >
                        {getLetterSalutation()}
                      </text>
                      <text x="28" y="196" fill="#8C6A4F" fontSize="11" fontWeight="700">
                        2027.1.1 00:00 启封
                      </text>

                      {/* 中央山茶朱红火漆印章（用纯 SVG animate 做光晕，避免 CSS transform 覆盖 translate） */}
                      <g transform="translate(176, 126)">
                        {isTimeUnlocked && (
                          <circle cx="0" cy="0" r="33" fill="#F6B06C" fillOpacity="0.34">
                            <animate
                              attributeName="r"
                              values="30;39;30"
                              dur="2.2s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="fill-opacity"
                              values="0.22;0.52;0.22"
                              dur="2.2s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        )}
                        <circle
                          cx="0"
                          cy="0"
                          r="27"
                          fill={isTimeUnlocked ? '#D95843' : '#C84E3A'}
                          stroke="#9E3322"
                          strokeWidth="2.6"
                        />
                        <circle
                          cx="0"
                          cy="0"
                          r="21"
                          fill="none"
                          stroke="#FCF6E8"
                          strokeOpacity="0.82"
                          strokeWidth="1.5"
                          strokeDasharray={isTimeUnlocked ? 'none' : '4 2.5'}
                        />
                        <text
                          x="0"
                          y={isTimeUnlocked ? 7 : 3}
                          textAnchor="middle"
                          fill="#FCF6E8"
                          fontSize="21"
                          fontWeight="900"
                          className="font-serif"
                        >
                          {isTimeUnlocked ? '启' : '封'}
                        </text>
                        {!isTimeUnlocked && (
                          <g transform="translate(0, 12)">
                            <rect
                              x="-5.5"
                              y="-1"
                              width="11"
                              height="8"
                              rx="1.5"
                              fill="#FCF6E8"
                            />
                            <path
                              d="M -3.2,-1 V -3.8 A 3.2,3.2 0 0,1 3.2,-3.8 V -1"
                              fill="none"
                              stroke="#FCF6E8"
                              strokeWidth="1.6"
                            />
                          </g>
                        )}
                      </g>
                    </svg>
                  </button>

                  {/* 倒计时或拆封引导 */}
                  {!isTimeUnlocked ? (
                    <div className="mt-5 w-full">
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {countdown.days > 0 && (
                          <div className="rounded-lg border-[1.8px] border-[#2E2420] bg-[#FCF6E8] px-3 py-1.5 shadow-[2px_2px_0_rgba(46,36,32,0.12)]">
                            <span className="font-serif text-lg font-black tabular-nums text-[#D95843] sm:text-xl">
                              {countdown.days}
                            </span>
                            <span className="ml-1 text-[11px] font-bold text-[#6E543F]">天</span>
                          </div>
                        )}
                        <div className="rounded-lg border-[1.8px] border-[#2E2420] bg-[#FCF6E8] px-3 py-1.5 shadow-[2px_2px_0_rgba(46,36,32,0.12)]">
                          <span className="font-serif text-lg font-black tabular-nums text-[#D95843] sm:text-xl">
                            {pad2(countdown.hours)}
                          </span>
                          <span className="ml-1 text-[11px] font-bold text-[#6E543F]">时</span>
                        </div>
                        <div className="rounded-lg border-[1.8px] border-[#2E2420] bg-[#FCF6E8] px-3 py-1.5 shadow-[2px_2px_0_rgba(46,36,32,0.12)]">
                          <span className="font-serif text-lg font-black tabular-nums text-[#D95843] sm:text-xl">
                            {pad2(countdown.minutes)}
                          </span>
                          <span className="ml-1 text-[11px] font-bold text-[#6E543F]">分</span>
                        </div>
                        <div className="rounded-lg border-[1.8px] border-[#2E2420] bg-[#FCF6E8] px-3 py-1.5 shadow-[2px_2px_0_rgba(46,36,32,0.12)]">
                          <span className="font-serif text-lg font-black tabular-nums text-[#D95843] sm:text-xl">
                            {pad2(countdown.seconds)}
                          </span>
                          <span className="ml-1 text-[11px] font-bold text-[#6E543F]">秒</span>
                        </div>
                      </div>

                      <p className="mt-3 text-xs leading-relaxed text-[#6E543F] sm:text-[13px]">
                        火漆已封缄，将于 <strong className="text-[#2E2420]">2027.1.1 00:00</strong> 准时解锁
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-col items-center">
                      <p className="text-xs font-bold text-[#8C5B3C] sm:text-sm">
                        ✨ 2027 零点已至，火漆已松开
                      </p>
                      <button
                        type="button"
                        onClick={handleEnvelopeClick}
                        className="mt-3 rounded-full border-[2.4px] border-[#2E2420] bg-[#D95843] px-6 py-2.5 text-sm font-black tracking-wider text-[#FFFDF7] shadow-[3px_3px_0_#2E2420] transition-transform hover:scale-105 active:scale-95"
                      >
                        轻触火漆 · 拆开给你的 2027 跨年信
                      </button>
                    </div>
                  )}
                </div>
              </section>
            </div>

            <footer className="flex flex-col items-center justify-between gap-2 border-t-[2px] border-[#2E2420] bg-[#FCF6E8] px-4 py-3 sm:flex-row">
              {!isTimeUnlocked ? (
                <>
                  <p className="text-[11.5px] text-[#6E543F]">
                    🔒 跨年信与 9:16 纪念卡将于 2027.1.1 00:00 准时解锁
                  </p>
                  <button
                    type="button"
                    disabled
                    className="w-full cursor-not-allowed rounded-full border-[2px] border-[#2E2420]/40 bg-[#E6DCC8] px-5 py-2 text-xs font-bold tracking-wider text-[#6E543F] sm:w-auto sm:text-sm"
                  >
                    2027.1.1 00:00 解锁
                  </button>
                </>
              ) : (
                <>
                  <p className="text-[11.5px] text-[#6E543F]">
                    拆开信封后可展读全文并生成 9:16 纪念明信片
                  </p>
                  <button
                    type="button"
                    onClick={handleEnvelopeClick}
                    className="w-full rounded-full border-[2.4px] border-[#2E2420] bg-[#D95843] px-6 py-2.5 text-sm font-black tracking-wider text-[#FFFDF7] shadow-[3px_3px_0_#2E2420] transition-transform hover:scale-[1.02] active:scale-95 sm:w-auto"
                  >
                    拆开 2027 跨年信封
                  </button>
                </>
              )}
            </footer>
          </>
        ) : (
          /* ==================== 步骤 2B：展读跨年信笺与生成纪念卡 ==================== */
          <>
            <div className="manga-scroll flex-1 px-3.5 py-4 sm:px-7 sm:py-6">
              {/* 顶部已抽中吉签迷你胶囊提示 */}
              {drawnFortune && (
                <div className="mb-3 flex items-center justify-between rounded-lg border-[1.8px] border-[#D95843]/70 bg-[#FFFDF8] px-3 py-1.5 text-xs">
                  <div>
                    <span className="mr-2 rounded-sm bg-[#D95843] px-2 py-0.5 font-serif font-bold text-[#FFFDF7]">
                      {drawnFortune.rank}
                    </span>
                    <span className="font-serif font-bold text-[#2E2420]">
                      {drawnFortune.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#8C6A4F]">将一并印入纪念卡</span>
                </div>
              )}

              <section className="manga-panel-soft relative overflow-hidden rounded-xl px-5 py-6 sm:px-8 sm:py-7">
                <div
                  className="pointer-events-none absolute inset-0 opacity-35"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(transparent, transparent 31px, #DFD2BC 32px)',
                  }}
                />

                <div className="relative z-10">
                  <div className="mb-4 border-b-[2px] border-[#2E2420] pb-3 text-center sm:text-left">
                    <span className="text-[10.5px] font-bold tracking-[0.25em] text-[#D95843]">
                      NEW YEAR LETTER · 2027
                    </span>
                    <h2 className="mt-0.5 font-serif text-2xl font-black tracking-wider text-[#2E2420] sm:text-3xl">
                      {NEW_YEAR_CONFIG.letter.headline}
                    </h2>
                  </div>

                  <p
                    className={`font-serif text-base font-bold text-[#2E2420] transition-all duration-700 ${
                      visibleLines >= 1 ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                    }`}
                  >
                    {getLetterSalutation()}
                  </p>

                  <div className="mt-3 space-y-3 break-words text-[13.5px] leading-7 text-[#2E2420] sm:text-[14.5px] sm:leading-8">
                    {NEW_YEAR_CONFIG.letter.paragraphs.map((para, index) => {
                      const show = visibleLines >= index + 2;
                      return (
                        <p
                          key={index}
                          className={`indent-7 transition-all duration-700 ${
                            show ? 'translate-y-0 opacity-100' : 'translate-y-2.5 opacity-0'
                          }`}
                        >
                          {para}
                        </p>
                      );
                    })}
                  </div>

                  <div
                    className={`mt-6 flex items-center justify-end gap-3.5 transition-all duration-700 ${
                      visibleLines >= NEW_YEAR_CONFIG.letter.paragraphs.length + 2
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-2 opacity-0'
                    }`}
                  >
                    <div className="text-right">
                      <div className="font-serif text-sm font-bold text-[#2E2420]">
                        {getLetterSignature()}
                      </div>
                      <div className="mt-0.5 text-[11px] tracking-wider text-[#7D634D]">
                        {NEW_YEAR_CONFIG.letter.dateNote}
                      </div>
                    </div>

                    <svg
                      width="54"
                      height="54"
                      viewBox="0 0 64 64"
                      className="-rotate-3 shrink-0 drop-shadow-[1px_1px_0_rgba(217,88,67,0.25)]"
                    >
                      <rect
                        x="4"
                        y="4"
                        width="56"
                        height="56"
                        rx="4"
                        fill="#D95843"
                        fillOpacity="0.92"
                        stroke="#B93B28"
                        strokeWidth="2.5"
                      />
                      <rect
                        x="8"
                        y="8"
                        width="48"
                        height="48"
                        rx="2"
                        fill="none"
                        stroke="#FCF6E8"
                        strokeWidth="1.5"
                        strokeDasharray="18 2 24 2"
                      />
                      <text
                        x="32"
                        y="26"
                        textAnchor="middle"
                        fill="#FCF6E8"
                        fontSize="11"
                        fontWeight="900"
                        letterSpacing="0.5"
                        className="font-serif"
                      >
                        {NEW_YEAR_CONFIG.letter.stampTop}
                      </text>
                      <line
                        x1="13"
                        y1="33"
                        x2="51"
                        y2="33"
                        stroke="#FCF6E8"
                        strokeOpacity="0.65"
                        strokeWidth="1.2"
                      />
                      <text
                        x="32"
                        y="47"
                        textAnchor="middle"
                        fill="#FCF6E8"
                        fontSize="11"
                        fontWeight="900"
                        letterSpacing="0.5"
                        className="font-serif"
                      >
                        {NEW_YEAR_CONFIG.letter.stampBottom}
                      </text>
                    </svg>
                  </div>
                </div>
              </section>
            </div>

            <footer className="flex flex-col items-center justify-between gap-2 border-t-[2px] border-[#2E2420] bg-[#FCF6E8] px-4 py-3 sm:flex-row">
              <p className="text-[11.5px] text-[#6E543F]">
                合成含原著画风暖桌插画、吉签与信笺的 9:16 纪念明信片
              </p>
              <button
                type="button"
                onClick={handleOpenPostcard}
                disabled={generatingCard}
                className="w-full rounded-full border-[2.4px] border-[#2E2420] bg-[#D95843] px-6 py-2.5 text-sm font-black tracking-wider text-[#FFFDF7] shadow-[3px_3px_0_#2E2420] transition-transform hover:scale-[1.02] active:scale-95 disabled:opacity-60 sm:w-auto"
              >
                {generatingCard ? '正在合成彩漫纪念卡…' : '生成 2027 彩漫跨年纪念卡'}
              </button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
};

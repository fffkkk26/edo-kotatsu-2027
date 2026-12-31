import React, { useCallback, useEffect, useRef, useState } from 'react';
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

/**
 * 幕四：终幕祈愿 —— 分两步循序渐进呈现，画面从容不拥挤：
 * - 第一步 ('omikuji')：鼻孔鸡与神社木签筒专场，摇出 2027 专属吉签 → 点击「拆开给你的 2027 跨年信 →」
 * - 第二步 ('letter')：跨年漫画信笺逐行温柔浮现、盖朱红印章 → 点击「生成 2027 彩漫跨年纪念卡」
 */
export const Act4OmikujiLetter: React.FC<Act4Props> = ({
  drawnFortune,
  onSelectFortune,
  onGeneratePostcard,
  onBackToFireworks,
  onBackToRoom,
}) => {
  const [subStage, setSubStage] = useState<'omikuji' | 'letter'>('omikuji');
  const [isShaking, setIsShaking] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);
  const [generatingCard, setGeneratingCard] = useState(false);

  const lastShakeTimeRef = useRef(0);
  const motionPermRequestedRef = useRef(false);

  // 进入第二步（跨年信笺）时再启动逐行渐显动画，仪式感十足
  useEffect(() => {
    if (subStage !== 'letter') return;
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
  }, [subStage]);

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

  const handleOpenPostcard = async () => {
    if (generatingCard) return;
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

  return (
    <div className="relative flex h-[100dvh] w-full items-center justify-center bg-[#FCF6E8] p-2 sm:p-4">
      <div className="relative flex h-full w-full max-w-3xl flex-col overflow-hidden rounded-xl border-[2.8px] border-[#2E2420] bg-[#FAF2E1] shadow-[4px_5px_0_rgba(46,36,32,0.16)]">
        {/* 顶部章节与返回导航条 */}
        <header className="flex items-center justify-between border-b-[2px] border-[#2E2420] bg-[#FCF6E8] px-3 py-2.5 pr-24 sm:px-5 sm:pr-32">
          <div className="flex items-center gap-2">
            {subStage === 'letter' ? (
              <button
                type="button"
                onClick={() => setSubStage('omikuji')}
                className="rounded-full border-[1.8px] border-[#2E2420] bg-[#FFFDF7] px-3 py-1 text-[11px] font-bold text-[#2E2420] active:scale-95"
              >
                ← 重看吉签
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onBackToFireworks}
                  className="rounded-full border-[1.8px] border-[#2E2420] bg-[#FFFDF7] px-2.5 py-1 text-[11px] font-bold text-[#2E2420] active:scale-95"
                >
                  ← 星空烟花
                </button>
                <button
                  type="button"
                  onClick={onBackToRoom}
                  className="rounded-full border-[1.8px] border-[#2E2420] bg-[#FFFDF7] px-2.5 py-1 text-[11px] font-bold text-[#2E2420] active:scale-95"
                >
                  暖桌屋
                </button>
              </>
            )}
          </div>

          <span className="rounded-sm border-[1.5px] border-[#2E2420] bg-[#FFFDF7] px-2.5 py-0.5 font-serif text-[11px] font-bold tracking-wider text-[#8C5B3C]">
            {subStage === 'omikuji' ? '终幕 (1/2) · 新岁御神签' : '终幕 (2/2) · 跨年寄语信笺'}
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
                        收好吉签 · 拆开给你的 2027 跨年信 →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ==================== 步骤 2：展读跨年信笺与生成纪念卡 ==================== */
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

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
 * 幕四：纪念收尾 —— 2027 限定御神签 & 专属跨年信笺
 * - BGM 转为温柔细腻的八音盒慢板
 * - 鼻孔鸡端出神社木质签筒，点击（同时兼容手机摇一摇）抽出《银魂 × 轻松熊》限定 2027 运势签
 * - 下方漫画信笺卡片逐行渐显跨年寄语，盖朱红色手绘方章「新年快乐 / 岁岁平安」
 * - 一键生成 9:16 日系彩漫明信片 PNG（兼容微信长按保存）
 */
export const Act4OmikujiLetter: React.FC<Act4Props> = ({
  drawnFortune,
  onSelectFortune,
  onGeneratePostcard,
  onBackToFireworks,
  onBackToRoom,
}) => {
  const [isShaking, setIsShaking] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);
  const lastShakeTimeRef = useRef(0);
  const motionPermRequestedRef = useRef(false);

  // 信笺段落逐行温柔渐显
  useEffect(() => {
    setVisibleLines(0);
    const total = NEW_YEAR_CONFIG.letter.paragraphs.length + 2;
    const timers: number[] = [];
    for (let i = 1; i <= total; i++) {
      timers.push(
        window.setTimeout(() => {
          setVisibleLines(i);
        }, i * 380)
      );
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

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
    }, 820);
  }, [drawnFortune, isShaking, onSelectFortune]);

  // 请求 iOS 13+ 微信摇一摇权限并启动加速度监听（点击签筒手势内安全调用，绝不阻塞主抽签）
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
      // 非 HTTPS 或受限 WebView 静默忽略，点击抽签始终可用
    }
  };

  useEffect(() => {
    const handleMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const mag = Math.hypot(acc.x ?? 0, acc.y ?? 0, acc.z ?? 0);
      // 超过约 22 m/s^2 视为手机摇一摇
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
  }, [triggerDrawFortune]);

  const handleBoxClick = () => {
    requestMotionIfAvailable();
    triggerDrawFortune();
  };

  const handleOpenPostcard = () => {
    soundEngine.playBubbleTap();
    if (drawnFortune) {
      onGeneratePostcard(drawnFortune);
    } else {
      const fallback =
        NEW_YEAR_CONFIG.omikujiList[
          Math.floor(Math.random() * NEW_YEAR_CONFIG.omikujiList.length)
        ];
      onSelectFortune(fallback);
      onGeneratePostcard(fallback);
    }
  };

  return (
    <div className="relative flex h-[100dvh] w-full items-center justify-center bg-[#FCF6E8] p-2 sm:p-4">
      <div className="relative flex h-full w-full max-w-4xl flex-col overflow-hidden rounded-lg border-[2.8px] border-[#2E2420] bg-[#FAF2E1] shadow-[4px_5px_0_rgba(46,36,32,0.16)]">
        {/* 顶部导航条 */}
        <header className="flex items-center justify-between border-b-[2px] border-[#2E2420] bg-[#FCF6E8] px-3 py-2.5 pr-24 sm:px-5 sm:pr-32">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToRoom}
              className="rounded-full border-[1.8px] border-[#2E2420] bg-[#FFFDF7] px-2.5 py-1 text-[11px] font-bold text-[#2E2420] active:scale-95"
            >
              ← 暖桌屋
            </button>
            <button
              type="button"
              onClick={onBackToFireworks}
              className="rounded-full border-[1.8px] border-[#2E2420] bg-[#FFFDF7] px-2.5 py-1 text-[11px] font-bold text-[#2E2420] active:scale-95"
            >
              星空烟花
            </button>
          </div>
          <span className="hidden font-serif text-xs font-bold tracking-widest text-[#8C6A4F] sm:inline">
            终幕 · 二〇二七迎春祈愿与寄语
          </span>
        </header>

        {/* 主体可滚动内容区（适配小屏手机顺滑阅读） */}
        <div className="manga-scroll flex-1 space-y-5 px-3 py-4 sm:px-7 sm:py-6">
          {/* ==================== 模块一：鼻孔鸡与神社木质签筒抽签 ==================== */}
          <section className="manga-panel relative overflow-hidden rounded-xl p-4 sm:p-5">
            <div className="bg-halftone-warm pointer-events-none absolute inset-0 opacity-45" />

            <div className="relative z-10 flex flex-col items-center gap-4 md:flex-row md:items-center md:justify-between">
              {/* 左侧：鼻孔鸡捧神社签筒交互区 */}
              <div className="flex flex-col items-center text-center md:w-[42%]">
                <div className="mb-1 inline-block rounded-sm border-[1.8px] border-[#2E2420] bg-[#D95843] px-2.5 py-0.5 text-[11px] font-bold tracking-widest text-[#FFFDF7]">
                  银魂 × 轻松熊 · 2027 限定御神签
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={handleBoxClick}
                  onKeyDown={(e) => e.key === 'Enter' && handleBoxClick()}
                  className="group mt-2 flex cursor-pointer items-end justify-center gap-1 py-1"
                >
                  {/* 守护签筒的鼻孔鸡 */}
                  <KiiroitoriCharacter
                    angryPuff={false}
                    frizzyHair={false}
                    holdingOmikuji={true}
                    onClick={handleBoxClick}
                    className="h-24 w-24 sm:h-28 sm:w-28"
                  />

                  {/* 神社六角木质御神签筒 SVG */}
                  <div className={isShaking ? 'animate-omikuji-shake' : 'transition-transform group-hover:-rotate-3'}>
                    <svg width="86" height="122" viewBox="0 0 96 136" className="overflow-visible">
                      {/* 摇签时探出的朱红头竹签 */}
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

                      {/* 签筒木顶面 */}
                      <polygon
                        points="26,28 70,28 80,38 16,38"
                        fill="#DFB67E"
                        stroke="#2E2420"
                        strokeWidth="2.8"
                        strokeLinejoin="round"
                      />
                      <circle cx="48" cy="33" r="4" fill="#2E2420" />

                      {/* 六角木质签筒筒身 */}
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
                      {/* 六角棱面光影 */}
                      <rect x="33" y="39" width="30" height="84" fill="#D8AA6D" />
                      <line x1="33" y1="38" x2="33" y2="124" stroke="#2E2420" strokeWidth="1.8" />
                      <line x1="63" y1="38" x2="63" y2="124" stroke="#2E2420" strokeWidth="1.8" />

                      {/* 签筒和纸题签 */}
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

                      {/* 红白祈福系绳 */}
                      <line x1="16" y1="45" x2="80" y2="45" stroke="#D95843" strokeWidth="3.2" />
                    </svg>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleBoxClick}
                  disabled={isShaking}
                  className="mt-2 rounded-full border-[2.2px] border-[#2E2420] bg-[#FFE4B5] px-4 py-1.5 text-xs font-black tracking-wider text-[#2E2420] shadow-[2.5px_2.5px_0_#2E2420] transition-transform hover:scale-105 active:scale-95 disabled:opacity-65"
                >
                  {isShaking
                    ? '哗啦哗啦摇签中…'
                    : drawnFortune
                      ? '再摇一支新年签'
                      : '点击签筒摇一摇 · 抽取 2027 运势签'}
                </button>
                <p className="mt-1 text-[10.5px] text-[#7A5E47]">
                  支持轻触点击签筒，手机端亦可直接摇一摇
                </p>
              </div>

              {/* 右侧：御神签签纸展示区 */}
              <div className="w-full md:w-[56%]">
                {drawnFortune ? (
                  <div
                    key={drawnFortune.id}
                    className="animate-manga-pop rounded-lg border-[2.4px] border-[#D95843] bg-[#FFFDF8] p-3.5 shadow-[3px_3px_0_rgba(217,88,67,0.22)] sm:p-4"
                  >
                    <div className="flex items-center justify-between border-b-[1.5px] border-dashed border-[#D95843]/50 pb-2">
                      <span className="rounded-sm bg-[#D95843] px-2.5 py-0.5 font-serif text-sm font-black tracking-widest text-[#FFFDF7]">
                        {drawnFortune.rank}
                      </span>
                      <span className="font-serif text-sm font-bold text-[#2E2420] sm:text-base">
                        「{drawnFortune.title}」
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#2E2420] sm:text-[13px]">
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
                      <div className="pt-0.5 text-[11.5px] font-medium text-[#82644B]">
                        ✦ 2027 幸运物：{drawnFortune.luckyItem}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex min-h-[152px] flex-col items-center justify-center rounded-lg border-[2px] border-dashed border-[#C7B59B] bg-[#FFFDF8]/75 p-4 text-center">
                    <p className="font-serif text-sm font-bold text-[#6E543F]">
                      「新岁第一签，正在签筒里待机中」
                    </p>
                    <p className="mt-1 text-xs text-[#8C715B]">
                      点一下旁边的木签筒，看看桂与轻松熊为你准备了哪支上上签
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* ==================== 模块二：专属跨年漫画信笺卡片 ==================== */}
          <section className="manga-panel-soft relative overflow-hidden rounded-xl px-5 py-6 sm:px-8 sm:py-7">
            {/* 信笺淡雅横线底纹 */}
            <div
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(transparent, transparent 31px, #DFD2BC 32px)',
              }}
            />

            {/* 右上角冬梅与肉球水印装饰 */}
            <svg
              width="74"
              height="74"
              viewBox="0 0 80 80"
              className="pointer-events-none absolute right-3 top-3 opacity-35"
            >
              {[0, 72, 144, 216, 288].map((deg) => (
                <circle
                  key={deg}
                  cx={48 + Math.cos((deg * Math.PI) / 180) * 12}
                  cy={28 + Math.sin((deg * Math.PI) / 180) * 12}
                  r="8"
                  fill="#F2B8B5"
                />
              ))}
              <circle cx="48" cy="28" r="5" fill="#D95843" />
            </svg>

            <div className="relative z-10">
              {/* 醒目抬头「2027 新年快乐」 */}
              <div className="mb-4 border-b-[2px] border-[#2E2420] pb-3 text-center sm:text-left">
                <span className="text-[10.5px] font-bold tracking-[0.25em] text-[#D95843]">
                  NEW YEAR LETTER · 2027
                </span>
                <h2 className="mt-0.5 font-serif text-2xl font-black tracking-wider text-[#2E2420] sm:text-3xl">
                  {NEW_YEAR_CONFIG.letter.headline}
                </h2>
              </div>

              {/* 称呼 */}
              <p
                className={`font-serif text-base font-bold text-[#2E2420] transition-all duration-700 ${
                  visibleLines >= 1 ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
                }`}
              >
                {getLetterSalutation()}
              </p>

              {/* 正文逐行温柔渐显 */}
              <div className="mt-3 space-y-3 text-[13.5px] leading-7 text-[#2E2420] sm:text-[14.5px] sm:leading-8">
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

              {/* 落款与朱红色手绘方章「新年快乐 / 岁岁平安」 */}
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

                {/* 手绘篆刻质感朱红方章 SVG */}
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
                    y="27"
                    textAnchor="middle"
                    fill="#FCF6E8"
                    fontSize="14.5"
                    fontWeight="900"
                    letterSpacing="2"
                    className="font-serif"
                  >
                    {NEW_YEAR_CONFIG.letter.stampTop.slice(0, 2)}
                    {NEW_YEAR_CONFIG.letter.stampTop.slice(2, 4)}
                  </text>
                  <line x1="13" y1="33" x2="51" y2="33" stroke="#FCF6E8" strokeOpacity="0.65" strokeWidth="1.2" />
                  <text
                    x="32"
                    y="49"
                    textAnchor="middle"
                    fill="#FCF6E8"
                    fontSize="14.5"
                    fontWeight="900"
                    letterSpacing="2"
                    className="font-serif"
                  >
                    {NEW_YEAR_CONFIG.letter.stampBottom}
                  </text>
                </svg>
              </div>
            </div>
          </section>
        </div>

        {/* 底部固定纪念卡生成栏 */}
        <footer className="flex flex-col items-center justify-center border-t-[2px] border-[#2E2420] bg-[#FCF6E8] px-4 py-3 sm:flex-row sm:justify-between">
          <p className="mb-2 text-[11.5px] text-[#6E543F] sm:mb-0">
            将你抽中的 2027 御神签与跨年寄语合成为 9:16 彩漫封面明信片
          </p>
          <button
            type="button"
            onClick={handleOpenPostcard}
            className="w-full rounded-full border-[2.4px] border-[#2E2420] bg-[#D95843] px-6 py-2.5 text-sm font-black tracking-wider text-[#FFFDF7] shadow-[3px_3px_0_#2E2420] transition-transform hover:scale-[1.02] active:scale-95 sm:w-auto"
          >
            生成 2027 彩漫跨年纪念卡
          </button>
        </footer>
      </div>
    </div>
  );
};

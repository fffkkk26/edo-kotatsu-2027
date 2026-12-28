import React, { useEffect, useRef, useState } from 'react';
import { NEW_YEAR_CONFIG } from '../../config/newYearConfig';
import { soundEngine } from '../../audio/soundEngine';

interface Act1Props {
  onEnterRoom: () => void;
}

interface SnowPetal {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  wobble: number;
  isPlum: boolean;
  rot: number;
}

/**
 * 幕一：漫画扉页入场 —— 掀开飘雪的暖帘
 * - 2D 日漫单行本彩页封面外框 + 微斜「2027 新年特别篇」角标
 * - 飘着柔雪与淡樱粉冬梅花瓣的江户木屋门面、微晃和纸提灯、印着轻松熊肉球与冬梅的藏青分片暖帘
 * - 支持轻触或上滑掀开暖帘，木格纸拉门向两侧拉开过渡进江户暖桌屋
 */
export const Act1NorenEntrance: React.FC<Act1Props> = ({ onEnterRoom }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [opening, setOpening] = useState(false);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    const particles: SnowPetal[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 52; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.8 + Math.random() * 3.1,
        vy: 0.45 + Math.random() * 0.85,
        vx: -0.25 + Math.random() * 0.5,
        wobble: Math.random() * Math.PI * 2,
        isPlum: i % 8 === 0,
        rot: Math.random() * Math.PI * 2,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.wobble += 0.022;
        p.x += p.vx + Math.sin(p.wobble) * 0.35;
        p.y += p.vy;
        p.rot += 0.015;

        if (p.y > height + 12) {
          p.y = -12;
          p.x = Math.random() * width;
        }
        if (p.x > width + 12) p.x = -12;
        if (p.x < -12) p.x = width + 12;

        if (p.isPlum) {
          // 淡樱粉冬梅花瓣
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = 'rgba(242, 184, 181, 0.88)';
          ctx.strokeStyle = 'rgba(46, 36, 32, 0.45)';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.45, p.r * 0.9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        } else {
          // 柔和手绘雪粒
          ctx.fillStyle = 'rgba(252, 246, 232, 0.86)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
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

  const triggerOpen = () => {
    if (opening) return;
    setOpening(true);
    soundEngine.playDoorSlide();
    window.setTimeout(() => {
      onEnterRoom();
    }, 920);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
    if (touchStartYRef.current - endY > 24) {
      triggerOpen();
    }
    touchStartYRef.current = null;
  };

  return (
    <div
      onClick={triggerOpen}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="touch-none-strict relative flex h-[100dvh] w-full cursor-pointer items-center justify-center bg-[#FCF6E8] p-2.5 sm:p-5"
    >
      {/* 彩漫单行本封面外框 */}
      <div className="relative flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-lg border-[3px] border-[#2E2420] bg-gradient-to-b from-[#1C2740] via-[#253453] to-[#2B3B5C] shadow-[5px_6px_0_rgba(46,36,32,0.18)]">
        {/* 左上角微斜「2027 新年特别篇」漫画角标 */}
        <div className="pointer-events-none absolute left-3 top-3 z-30 -rotate-2 sm:left-5 sm:top-5">
          <div className="inline-flex items-center gap-1.5 rounded-sm border-[2.2px] border-[#2E2420] bg-[#D95843] px-3 py-1 text-[#FFFDF7] shadow-[2.5px_2.5px_0_#2E2420]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FFE4B5]" />
            <span className="font-serif text-xs font-bold tracking-widest sm:text-sm">
              {NEW_YEAR_CONFIG.mangaBadge}
            </span>
          </div>
        </div>

        {/* 漫画扉页主标题竖/横排版 */}
        <div className="pointer-events-none relative z-20 mt-14 px-4 text-center sm:mt-12">
          <p className="text-[11px] font-medium tracking-[0.25em] text-[#FFE4B5]/90 sm:text-xs">
            EDO KOTATSU WINTER STORY
          </p>
          <h1
            className="mt-1 font-serif text-2xl font-bold tracking-wider text-[#FCF6E8] sm:text-4xl"
            style={{ textShadow: '2px 2px 0px #2E2420' }}
          >
            {NEW_YEAR_CONFIG.mangaTitle}
          </h1>
          <p className="mt-1.5 inline-block rounded-full border border-[#FFE4B5]/40 bg-[#1C2740]/65 px-3 py-0.5 text-xs tracking-widest text-[#FFE4B5]">
            {NEW_YEAR_CONFIG.mangaSubtitle}
          </p>
        </div>

        {/* 江户木屋檐下与双开障子门主体舞台 */}
        <div className="relative mx-auto mt-3 flex w-full max-w-2xl flex-1 flex-col items-center justify-end px-3 pb-6 sm:pb-8">
          {/* 积雪木屋瓦檐 SVG */}
          <div className="relative z-20 w-full">
            <svg viewBox="0 0 640 92" className="w-full overflow-visible">
              {/* 木梁阴影 */}
              <rect
                x="18"
                y="54"
                width="604"
                height="26"
                fill="#593B28"
                stroke="#2E2420"
                strokeWidth="3"
              />
              {/* 江户瓦顶斜坡 */}
              <path
                d="M 4,58 L 54,14 L 586,14 L 636,58 Z"
                fill="#2A3140"
                stroke="#2E2420"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              {/* 瓦楞线条 */}
              {[90, 150, 210, 270, 330, 390, 450, 510, 550].map((x) => (
                <line
                  key={x}
                  x1={x}
                  y1="16"
                  x2={x + (x < 320 ? -18 : 18)}
                  y2="56"
                  stroke="#1C222D"
                  strokeWidth="2.4"
                />
              ))}
              {/* 屋檐柔软积雪 */}
              <path
                d="M 10,56 Q 55,44 108,54 Q 170,45 232,55 Q 318,43 398,55 Q 478,44 548,54 Q 595,46 630,56 L 634,63 Q 320,70 6,63 Z"
                fill="#FCF6E8"
                stroke="#2E2420"
                strokeWidth="2.6"
              />
              {/* 屋角斜探出的冬梅枝 */}
              <path
                d="M 14,32 Q 64,45 104,72 M 58,45 Q 76,34 94,36"
                fill="none"
                stroke="#463128"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              {/* 冬梅小花 */}
              <circle cx="96" cy="36" r="6" fill="#D95843" stroke="#2E2420" strokeWidth="1.8" />
              <circle cx="96" cy="36" r="2" fill="#FFE4B5" />
              <circle cx="105" cy="72" r="5.5" fill="#F2B8B5" stroke="#2E2420" strokeWidth="1.8" />
              <circle cx="76" cy="56" r="4.5" fill="#F2B8B5" stroke="#2E2420" strokeWidth="1.6" />
            </svg>

            {/* 右侧屋檐下微晃的暖黄和纸提灯 */}
            <div className="animate-sway pointer-events-none absolute -bottom-24 right-4 z-30 sm:-bottom-28 sm:right-8">
              <div className="relative flex flex-col items-center">
                {/* 提灯呼吸暖光晕 */}
                <div
                  className="animate-lantern absolute -inset-6 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(246,176,108,0.52) 0%, rgba(246,176,108,0) 72%)',
                  }}
                />
                <svg width="58" height="92" viewBox="0 0 64 100" className="relative">
                  <line x1="32" y1="0" x2="32" y2="14" stroke="#2E2420" strokeWidth="2.8" />
                  <rect
                    x="18"
                    y="14"
                    width="28"
                    height="7"
                    rx="2"
                    fill="#3B2B23"
                    stroke="#2E2420"
                    strokeWidth="2.2"
                  />
                  {/* 和纸灯笼肚 */}
                  <ellipse
                    cx="32"
                    cy="49"
                    rx="23"
                    ry="29"
                    fill="#FFE4B5"
                    stroke="#2E2420"
                    strokeWidth="2.8"
                  />
                  <ellipse cx="32" cy="49" rx="16" ry="22" fill="#F6B06C" fillOpacity="0.45" />
                  {/* 灯笼竹骨横纹 */}
                  <path
                    d="M 11,38 Q 32,42 53,38 M 10,50 Q 32,54 54,50 M 12,62 Q 32,66 52,62"
                    fill="none"
                    stroke="#2E2420"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                  {/* 灯笼手写字 */}
                  <text
                    x="32"
                    y="47"
                    textAnchor="middle"
                    fill="#D95843"
                    fontSize="12"
                    fontWeight="900"
                    className="font-serif"
                  >
                    迎春
                  </text>
                  <text
                    x="32"
                    y="61"
                    textAnchor="middle"
                    fill="#2E2420"
                    fontSize="9.5"
                    fontWeight="800"
                    className="font-serif"
                  >
                    待机
                  </text>
                  <rect
                    x="19"
                    y="76"
                    width="26"
                    height="6"
                    rx="2"
                    fill="#3B2B23"
                    stroke="#2E2420"
                    strokeWidth="2.2"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* 木屋门框（内透屋内暖桌柔光 + 左右双开障子纸拉门 + 藏青分片暖帘） */}
          <div className="relative flex h-[300px] w-[92%] flex-col overflow-hidden border-x-[6px] border-b-[6px] border-[#2E2420] bg-[#5E3E29] shadow-inner sm:h-[360px]">
            {/* 门后透出的屋内温暖杏橘光芒（拉门滑开时显现） */}
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{
                background:
                  'radial-gradient(circle at 50% 62%, #FFF3D1 0%, #F6B06C 58%, #C97D42 100%)',
              }}
            >
              <div className="text-center opacity-85">
                <p className="font-serif text-base font-bold tracking-widest text-[#2E2420] sm:text-lg">
                  暖桌已热 · 请进屋
                </p>
              </div>
            </div>

            {/* 左扇木格和纸拉门 */}
            <div
              className={`absolute inset-y-0 left-0 z-10 w-1/2 border-r-[3px] border-[#2E2420] bg-[#714B32] p-2.5 transition-transform duration-700 ease-in-out ${
                opening ? '-translate-x-full' : 'translate-x-0'
              }`}
            >
              <div className="grid h-[78%] w-full grid-cols-3 grid-rows-4 gap-1.5 border-[2.4px] border-[#2E2420] bg-[#623F29] p-1">
                {Array.from({ length: 12 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="rounded-[1px] border border-[#2E2420]/45 bg-gradient-to-br from-[#FFE9BF] to-[#F6BA77]"
                  />
                ))}
              </div>
              {/* 下方障子腰板 */}
              <div className="mt-2 h-[18%] w-full border-[2.2px] border-[#2E2420] bg-[#543623]" />
            </div>

            {/* 右扇木格和纸拉门 */}
            <div
              className={`absolute inset-y-0 right-0 z-10 w-1/2 border-l-[3px] border-[#2E2420] bg-[#714B32] p-2.5 transition-transform duration-700 ease-in-out ${
                opening ? 'translate-x-full' : 'translate-x-0'
              }`}
            >
              <div className="grid h-[78%] w-full grid-cols-3 grid-rows-4 gap-1.5 border-[2.4px] border-[#2E2420] bg-[#623F29] p-1">
                {Array.from({ length: 12 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="rounded-[1px] border border-[#2E2420]/45 bg-gradient-to-bl from-[#FFE9BF] to-[#F6BA77]"
                  />
                ))}
              </div>
              <div className="mt-2 h-[18%] w-full border-[2.2px] border-[#2E2420] bg-[#543623]" />
            </div>

            {/* 印着轻松熊肉球与冬梅的三分片藏青暖帘（Noren） */}
            <div
              className={`animate-noren absolute inset-x-3 top-0 z-20 origin-top transition-all duration-500 ease-out sm:inset-x-6 ${
                opening
                  ? '-translate-y-full scale-y-50 opacity-0'
                  : 'translate-y-0 scale-y-100 opacity-100'
              }`}
            >
              {/* 暖帘竹竿 */}
              <div className="h-2.5 w-full rounded-full border-[2px] border-[#2E2420] bg-[#A87D4B]" />
              <div className="grid grid-cols-3 gap-2 px-1">
                {/* 左帘片：冬梅纹 */}
                <div className="flex h-40 flex-col items-center justify-between rounded-b-sm border-[2.4px] border-t-0 border-[#2E2420] bg-[#24385E] p-3 shadow-md sm:h-48">
                  <div className="h-px w-full bg-[#FCF6E8]/25" />
                  <svg width="46" height="46" viewBox="0 0 50 50">
                    {/* 五瓣冬梅家纹 */}
                    {[0, 72, 144, 216, 288].map((deg) => (
                      <circle
                        key={deg}
                        cx={25 + Math.cos((deg * Math.PI) / 180) * 10}
                        cy={25 + Math.sin((deg * Math.PI) / 180) * 10}
                        r="7"
                        fill="#F2B8B5"
                      />
                    ))}
                    <circle cx="25" cy="25" r="4.5" fill="#FFE4B5" />
                  </svg>
                  <div className="h-1 w-full border-y border-[#FCF6E8]/35" />
                </div>

                {/* 中帘片：轻松熊软萌肉球印 */}
                <div className="flex h-40 flex-col items-center justify-between rounded-b-sm border-[2.4px] border-t-0 border-[#2E2420] bg-[#24385E] p-3 shadow-md sm:h-48">
                  <span className="font-serif text-[11px] tracking-[0.25em] text-[#FCF6E8]/85">
                    二〇二七
                  </span>
                  <svg width="52" height="52" viewBox="0 0 60 60">
                    <circle
                      cx="30"
                      cy="30"
                      r="25"
                      fill="none"
                      stroke="#FCF6E8"
                      strokeWidth="2"
                      strokeOpacity="0.7"
                    />
                    {/* 轻松熊肉球掌垫 */}
                    <ellipse cx="30" cy="36" rx="11" ry="8.5" fill="#FCF6E8" />
                    <circle cx="18" cy="23" r="4.5" fill="#FCF6E8" />
                    <circle cx="26" cy="19" r="4.5" fill="#FCF6E8" />
                    <circle cx="34" cy="19" r="4.5" fill="#FCF6E8" />
                    <circle cx="42" cy="23" r="4.5" fill="#FCF6E8" />
                  </svg>
                  <div className="h-1 w-full border-y border-[#FCF6E8]/35" />
                </div>

                {/* 右帘片：桂与暖桌印 */}
                <div className="flex h-40 flex-col items-center justify-between rounded-b-sm border-[2.4px] border-t-0 border-[#2E2420] bg-[#24385E] p-3 shadow-md sm:h-48">
                  <div className="h-px w-full bg-[#FCF6E8]/25" />
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border-[2px] border-[#FCF6E8]/80 font-serif text-lg font-bold text-[#FCF6E8]">
                    暖
                  </div>
                  <div className="h-1 w-full border-y border-[#FCF6E8]/35" />
                </div>
              </div>
            </div>
          </div>

          {/* 门前青石踏步与薄雪 */}
          <div className="h-4 w-[96%] rounded-b-md border-[2.5px] border-t-0 border-[#2E2420] bg-[#E8E0CE]" />

          {/* 底部漫画提示条 */}
          <div className="mt-5">
            <div className="inline-flex items-center gap-2 rounded-full border-[2.2px] border-[#2E2420] bg-[#FCF6E8] px-5 py-2 text-xs font-bold tracking-wider text-[#2E2420] shadow-[3px_3px_0_#2E2420] transition-transform hover:scale-105 sm:text-sm">
              <span className="inline-block h-2 w-2 animate-ping rounded-full bg-[#D95843]" />
              <span>轻触或上滑掀开暖帘 · 进入 2027 待机室</span>
            </div>
          </div>
        </div>

        {/* 飘雪与冬梅花瓣 Canvas */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />
      </div>
    </div>
  );
};

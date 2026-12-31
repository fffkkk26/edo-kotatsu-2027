import React, { useEffect, useRef, useState } from 'react';
import { NEW_YEAR_CONFIG } from '../../config/newYearConfig';
import { soundEngine } from '../../audio/soundEngine';
import { MangaBubble } from '../manga/MangaBubble';

interface Act3Props {
  onBackToRoom: () => void;
  onGoToOmikuji: () => void;
}

type FireworkKind =
  | 'classic'
  | 'rilakkuma'
  | 'kiiroitori'
  | 'paw'
  | 'katsuraKanji'
  | 'sakuraHeart'
  | 'yanxin617';

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  decay: number;
  size: number;
  gravity: number;
  isPetal?: boolean;
  rot?: number;
}

interface TextStarParticle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  size: number;
  phase: number;
}

const MANGA_FIREWORK_COLORS = [
  '#FFE4B5',
  '#F6B06C',
  '#F2B8B5',
  '#FFFDF7',
  '#9EC49A',
  '#EB7D6B',
];

/**
 * 幕三：零点高潮 —— 循序渐进的三阶段星空烟花仪式
 * 阶段 1 (0~1.0s)：纸拉门缓缓推开，除夕梵钟回荡
 * 阶段 2 (1.0~2.6s)：暖金与樱粉粒子升空汇聚为「2027 新年快乐！」，三人依序欢呼
 * 阶段 3 (2.6s+)：漫天绽放轻松熊、鼻孔鸡、肉球、「桂」字与浪漫樱花雨心形烟花，随后浮现抽签引导按钮
 */
export const Act3FireworksSky: React.FC<Act3Props> = ({
  onBackToRoom,
  onGoToOmikuji,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recipient = (NEW_YEAR_CONFIG.fireworksRecipientName ?? NEW_YEAR_CONFIG.recipientName).trim() || '你';
  const [doorsOpened, setDoorsOpened] = useState(false);
  const [cheerStage, setCheerStage] = useState<0 | 1 | 2>(0);
  const [showNextBtn, setShowNextBtn] = useState(false);

  const [rimLight, setRimLight] = useState<{ color: string; opacity: number }>({
    color: '#FFE4B5',
    opacity: 0.45,
  });

  const spawnFireworkRef = useRef<((x: number, y: number, forced?: FireworkKind) => void) | null>(
    null
  );
  const spawnYanxinVolleyRef = useRef<(() => void) | null>(null);
  const lastDragSpawnRef = useRef<number>(0);

  // 循序渐进时间轴编排
  useEffect(() => {
    const t1 = window.setTimeout(() => setDoorsOpened(true), 80);
    const t2 = window.setTimeout(() => setCheerStage(1), 1150);
    const t3 = window.setTimeout(() => setCheerStage(2), 1950);
    const t4 = window.setTimeout(() => setShowNextBtn(true), 3600);
    return () => {
      [t1, t2, t3, t4].forEach((t) => window.clearTimeout(t));
    };
  }, [recipient]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let showHeadline = false;

    const particles: FireworkParticle[] = [];
    let textStars: TextStarParticle[] = [];
    const bgStars: Array<{ x: number; y: number; r: number; phase: number }> = [];

    const sampleTextPoints = (
      text: string,
      font: string,
      boxW: number,
      boxH: number,
      step: number
    ): Array<{ dx: number; dy: number }> => {
      const off = document.createElement('canvas');
      off.width = boxW;
      off.height = boxH;
      const octx = off.getContext('2d');
      if (!octx) return [];

      octx.clearRect(0, 0, boxW, boxH);
      octx.fillStyle = '#FFFFFF';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.font = font;
      octx.fillText(text, boxW / 2, boxH / 2);

        const img = octx.getImageData(0, 0, boxW, boxH).data;
      const pts: Array<{ dx: number; dy: number }> = [];
      for (let y = 0; y < boxH; y += step) {
        for (let x = 0; x < boxW; x += step) {
          const xi = Math.floor(x);
          const yi = Math.floor(y);
          if (img[(yi * boxW + xi) * 4 + 3] > 120) {
            pts.push({ dx: x - boxW / 2, dy: y - boxH / 2 });
          }
        }
      }
      return pts;
    };

    const rebuildHeadlineParticles = () => {
      const isMobile = width < 560;
      const boxW = Math.min(Math.floor(width * 0.92), 680);
      const boxH = isMobile ? 96 : 112;
      const fontSize1 = isMobile ? Math.max(30, Math.floor(width * 0.095)) : 46;
      const fontSize2 = isMobile ? Math.max(26, Math.floor(width * 0.078)) : 50;
      const step = isMobile ? 2.6 : 4;

      const ptsLine1 = sampleTextPoints(
        recipient,
        `900 ${fontSize1}px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`,
        boxW,
        boxH,
        step
      );
      const ptsLine2 = sampleTextPoints(
        '2027 新年快乐！',
        `900 ${fontSize2}px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif`,
        boxW,
        boxH,
        step
      );

      const centerX = width / 2;
      const centerY1 = isMobile ? height * 0.165 : height * 0.155;
      const centerY2 = isMobile ? height * 0.255 : height * 0.265;

      const combined: Array<{ dx: number; dy: number; line: 1 | 2; idx: number }> = [
        ...ptsLine1.map((pt, idx) => ({
          dx: pt.dx,
          dy: centerY1 - centerY2 + pt.dy,
          line: 1 as const,
          idx,
        })),
        ...ptsLine2.map((pt, idx) => ({
          dx: pt.dx,
          dy: pt.dy,
          line: 2 as const,
          idx,
        })),
      ];

      // 均匀抽样而非截断末尾，确保「刘岩心」与「2027 新年快乐！」两行笔画均完整呈现
      const maxStars = 1750;
      const stride = combined.length > maxStars ? Math.ceil(combined.length / maxStars) : 1;
      const sampled = combined.filter((_, i) => i % stride === 0);

      textStars = sampled.map((pt) => ({
        x: centerX + (Math.random() - 0.5) * 90,
        y: height * 0.65 + Math.random() * 35,
        tx: centerX + pt.dx,
        ty: centerY2 + pt.dy,
        color:
          pt.line === 1
            ? pt.idx % 3 === 0
              ? '#FFFDF7'
              : '#F2B8B5'
            : pt.idx % 4 === 0
              ? '#F2B8B5'
              : pt.idx % 2 === 0
                ? '#F6B06C'
                : '#FFE4B5',
        size: isMobile ? 1.15 : 1.95,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const kanjiPts = sampleTextPoints('桂', '900 84px "Songti SC", "STSong", serif', 110, 110, 4);
    const pts617 = sampleTextPoints('617', '900 68px "Songti SC", "STSong", Georgia, serif', 150, 96, 4);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      bgStars.length = 0;
      for (let i = 0; i < 65; i++) {
        bgStars.push({
          x: Math.random() * width,
          y: Math.random() * (height * 0.72),
          r: 0.8 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
        });
      }
      rebuildHeadlineParticles();
    };

    resize();
    window.addEventListener('resize', resize);

    const createShapePoints = (
      kind: FireworkKind
    ): Array<{ vx: number; vy: number; color?: string; size?: number; isPetal?: boolean }> => {
      const list: Array<{
        vx: number;
        vy: number;
        color?: string;
        size?: number;
        isPetal?: boolean;
      }> = [];

      if (kind === 'rilakkuma') {
        for (let i = 0; i < 46; i++) {
          const a = (i / 46) * Math.PI * 2;
          list.push({ vx: Math.cos(a) * 2.5, vy: Math.sin(a) * 2.15, color: '#F6B06C', size: 2.8 });
        }
        for (let i = 0; i < 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          list.push({
            vx: -1.85 + Math.cos(a) * 0.82,
            vy: -1.55 + Math.sin(a) * 0.82,
            color: '#FFE4B5',
            size: 2.5,
          });
          list.push({
            vx: 1.85 + Math.cos(a) * 0.82,
            vy: -1.55 + Math.sin(a) * 0.82,
            color: '#FFE4B5',
            size: 2.5,
          });
        }
        list.push({ vx: -0.95, vy: 0.05, color: '#FFFDF7', size: 3.6 });
        list.push({ vx: 0.95, vy: 0.05, color: '#FFFDF7', size: 3.6 });
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          list.push({
            vx: Math.cos(a) * 0.62,
            vy: 0.35 + Math.sin(a) * 0.44,
            color: '#FFFDF7',
            size: 2.2,
          });
        }
        return list;
      }

      if (kind === 'kiiroitori') {
        for (let i = 0; i < 44; i++) {
          const a = (i / 44) * Math.PI * 2;
          list.push({ vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.1, color: '#F9CD3E', size: 2.8 });
        }
        for (let t = 0; t < 6; t++) {
          list.push({ vx: -0.15 - t * 0.12, vy: -2.15 - t * 0.16, color: '#FFE4B5', size: 2.5 });
          list.push({ vx: 0.15 + t * 0.12, vy: -2.15 - t * 0.16, color: '#FFE4B5', size: 2.5 });
        }
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * Math.PI * 2;
          list.push({
            vx: Math.cos(a) * 0.68,
            vy: 0.15 + Math.sin(a) * 0.45,
            color: '#F6B06C',
            size: 2.3,
          });
        }
        list.push({ vx: -0.22, vy: 0.1, color: '#FFFDF7', size: 3.6 });
        list.push({ vx: 0.22, vy: 0.1, color: '#FFFDF7', size: 3.6 });
        list.push({ vx: -1.05, vy: -0.05, color: '#FFFDF7', size: 3.2 });
        list.push({ vx: 1.05, vy: -0.05, color: '#FFFDF7', size: 3.2 });
        return list;
      }

      if (kind === 'paw') {
        for (let i = 0; i < 28; i++) {
          const a = (i / 28) * Math.PI * 2;
          list.push({
            vx: Math.cos(a) * 1.3,
            vy: 0.65 + Math.sin(a) * 0.95,
            color: '#F2B8B5',
            size: 2.8,
          });
        }
        [
          { cx: -1.45, cy: -0.55 },
          { cx: -0.5, cy: -1.2 },
          { cx: 0.5, cy: -1.2 },
          { cx: 1.45, cy: -0.55 },
        ].forEach((toe) => {
          for (let i = 0; i < 11; i++) {
            const a = (i / 11) * Math.PI * 2;
            list.push({
              vx: toe.cx + Math.cos(a) * 0.42,
              vy: toe.cy + Math.sin(a) * 0.42,
              color: '#FFE4B5',
              size: 2.5,
            });
          }
        });
        return list;
      }

      if (kind === 'katsuraKanji' && kanjiPts.length > 0) {
        kanjiPts.forEach((p) => {
          list.push({ vx: p.dx * 0.052, vy: p.dy * 0.052, color: '#FFE4B5', size: 2.3 });
        });
        for (let i = 0; i < 32; i++) {
          const a = (i / 32) * Math.PI * 2;
          list.push({ vx: Math.cos(a) * 2.9, vy: Math.sin(a) * 2.9, color: '#9EC49A', size: 2.2 });
        }
        return list;
      }

      if (kind === 'yanxin617') {
        // 刘岩心专属：中央发光暖奶油「617」+ 外圈浪漫淡樱粉爱心花瓣光环
        pts617.forEach((p) => {
          list.push({
            vx: p.dx * 0.022,
            vy: p.dy * 0.022,
            color: '#FFFDF7',
            size: 2.0,
          });
        });
        for (let i = 0; i < 52; i++) {
          const t = (i / 52) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          list.push({
            vx: hx * 0.165,
            vy: hy * 0.165,
            color: i % 3 === 0 ? '#FFE4B5' : '#F2B8B5',
            size: 3.1,
            isPetal: true,
          });
        }
        return list;
      }

      if (kind === 'sakuraHeart') {
        for (let i = 0; i < 54; i++) {
          const t = (i / 54) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          list.push({
            vx: hx * 0.145,
            vy: hy * 0.145,
            color: i % 2 === 0 ? '#F2B8B5' : '#FFE4B5',
            size: 3.1,
            isPetal: true,
          });
        }
        for (let i = 0; i < 26; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = 0.6 + Math.random() * 2.1;
          list.push({
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            color: '#F2B8B5',
            size: 3.4,
            isPetal: true,
          });
        }
        return list;
      }

      const baseColor =
        MANGA_FIREWORK_COLORS[Math.floor(Math.random() * MANGA_FIREWORK_COLORS.length)];
      const subColor =
        MANGA_FIREWORK_COLORS[Math.floor(Math.random() * MANGA_FIREWORK_COLORS.length)];
      for (let i = 0; i < 62; i++) {
        const a = (i / 62) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
        const speed = (i % 2 === 0 ? 2.6 : 1.65) * (0.85 + Math.random() * 0.3);
        list.push({
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          color: i % 2 === 0 ? baseColor : subColor,
          size: i % 2 === 0 ? 2.9 : 2.1,
        });
      }
      return list;
    };

    let burstCounter = 0;
    const spawnFirework = (x: number, y: number, forced?: FireworkKind) => {
      burstCounter++;
      // 默认直接开放包含樱花雨心形在内的全部限定造型烟花
      const cycle: FireworkKind[] = [
        'yanxin617',
        'sakuraHeart',
        'rilakkuma',
        'classic',
        'kiiroitori',
        'paw',
        'katsuraKanji',
      ];
      const kind: FireworkKind = forced ?? cycle[burstCounter % cycle.length];

      const pts = createShapePoints(kind);
      const isSpecial = kind !== 'classic';
      const scale = Math.min(width, height) < 460 ? 0.84 : 1.08;

      let dominantColor = '#FFE4B5';
      pts.forEach((p) => {
        if (p.color) dominantColor = p.color;
        particles.push({
          x,
          y,
          vx: p.vx * scale,
          vy: p.vy * scale,
          color: p.color ?? '#FFE4B5',
          alpha: 1,
          decay: isSpecial ? 0.0095 : 0.013,
          size: p.size ?? 2.6,
          gravity: p.isPetal ? 0.014 : isSpecial ? 0.011 : 0.026,
          isPetal: p.isPetal,
          rot: Math.random() * Math.PI * 2,
        });
      });

      soundEngine.playFireworkBloom(isSpecial);
      setRimLight({ color: dominantColor, opacity: 0.95 });
    };

    spawnFireworkRef.current = spawnFirework;
    spawnYanxinVolleyRef.current = () => {
      spawnFirework(width * 0.5, height * 0.42, 'yanxin617');
      window.setTimeout(() => spawnFirework(width * 0.24, height * 0.36, 'sakuraHeart'), 240);
      window.setTimeout(() => spawnFirework(width * 0.76, height * 0.36, 'sakuraHeart'), 420);
    };

    // 循序渐进：拉门推开并敲响钟声 0.9s 后升起零点标题粒子，2.1s 后依次绽放主题烟花
    const headlineTimer = window.setTimeout(() => {
      showHeadline = true;
    }, 900);

    const seqTimer = window.setTimeout(() => {
      spawnFirework(width * 0.25, height * 0.38, 'rilakkuma');
      window.setTimeout(() => spawnFirework(width * 0.75, height * 0.36, 'kiiroitori'), 620);
      window.setTimeout(() => spawnFirework(width * 0.5, height * 0.43, 'yanxin617'), 1240);
    }, 2050);

    const autoTimer = window.setInterval(() => {
      if (!showHeadline || particles.length > 720) return;
      const rx = width * (0.16 + Math.random() * 0.68);
      const ry = height * (0.17 + Math.random() * 0.38);
      spawnFirework(rx, ry);
    }, 1450);

    const render = () => {
      ctx.fillStyle = 'rgba(26, 37, 62, 0.26)';
      ctx.fillRect(0, 0, width, height);

      for (const s of bgStars) {
        s.phase += 0.03;
        const a = 0.35 + Math.sin(s.phase) * 0.3;
        ctx.fillStyle = `rgba(252, 246, 232, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (showHeadline) {
        for (const ts of textStars) {
          ts.x += (ts.tx - ts.x) * 0.07;
          ts.y += (ts.ty - ts.y) * 0.07;
          ts.phase += 0.05;
          ctx.fillStyle = ts.color;
          ctx.globalAlpha = 0.78 + Math.sin(ts.phase) * 0.22;
          ctx.beginPath();
          ctx.arc(ts.x, ts.y, ts.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.976;
        p.vy = p.vy * 0.976 + p.gravity;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        if (p.isPetal) {
          p.rot = (p.rot ?? 0) + 0.04;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.35, p.size * 0.8, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 1.9, 0, Math.PI * 2);
          ctx.globalAlpha = p.alpha * 0.24;
          ctx.fill();

          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.clearTimeout(headlineTimer);
      window.clearTimeout(seqTimer);
      window.clearInterval(autoTimer);
      window.removeEventListener('resize', resize);
    };
  }, [recipient]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRimLight((prev) => ({ ...prev, opacity: Math.max(0.36, prev.opacity * 0.88) }));
    }, 180);
    return () => window.clearInterval(timer);
  }, [recipient]);

  const handleSkyPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (y > rect.height * 0.78) return;
    spawnFireworkRef.current?.(x, y);
  };

  const handleSkyPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    const now = Date.now();
    if (now - lastDragSpawnRef.current < 190) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (y > rect.height * 0.76) return;
    lastDragSpawnRef.current = now;
    spawnFireworkRef.current?.(x, y, Math.random() < 0.4 ? 'sakuraHeart' : undefined);
  };

  return (
    <div className="touch-none-strict relative flex h-[100dvh] w-full items-center justify-center bg-[#FCF6E8] p-2 sm:p-4">
      <div
        onPointerDown={handleSkyPointerDown}
        onPointerMove={handleSkyPointerMove}
        className="relative flex h-full w-full max-w-5xl flex-col justify-between overflow-hidden rounded-xl border-[3px] border-[#2E2420] bg-gradient-to-b from-[#172136] via-[#21304E] to-[#2D4063] shadow-[5px_6px_0_rgba(46,36,32,0.18)]"
      >
        <canvas ref={canvasRef} className="absolute inset-0 z-10 h-full w-full" />

        {/* 顶部章节与触控提示 + 刘岩心专属烟花按钮 */}
        <div className="pointer-events-none relative z-20 flex flex-col items-start gap-2 px-3 pt-3 pr-24 sm:flex-row sm:items-center sm:gap-2.5 sm:px-5 sm:pt-4 sm:pr-32">
          <div className="flex items-center gap-1.5 rounded-full border-[1.8px] border-[#FFE4B5]/50 bg-[#172136]/80 px-3 py-1 text-[11px] font-medium tracking-wider text-[#FFE4B5]">
            <span className="font-serif font-bold text-[#F2B8B5]">第三幕 · {recipient}的零点星空</span>
            <span className="hidden sm:inline">| 点按或划动夜空放烟花</span>
            <span className="sm:hidden">| 点按夜空</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.unlock();
              spawnYanxinVolleyRef.current?.();
            }}
            className="pointer-events-auto rounded-full border-[1.8px] border-[#F2B8B5] bg-[#243456]/90 px-3 py-1 text-[11px] font-bold tracking-wider text-[#FFE4B5] shadow-[2px_2px_0_rgba(242,184,181,0.35)] transition-transform hover:scale-105 active:scale-95"
          >
            ✦ 为{recipient}放专属烟花
          </button>
        </div>

        {/* 远方江户屋檐剪影 */}
        <svg
          viewBox="0 0 900 160"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-[14%] z-10 h-24 w-full sm:h-32"
        >
          <path
            d="M 0,130 L 65,108 L 130,126 L 195,98 L 260,122 L 340,106 L 410,125 L 445,66 L 460,66 L 492,124 L 580,102 L 660,124 L 745,98 L 830,122 L 900,106 L 900,160 L 0,160 Z"
            fill="#131B2E"
          />
          <rect x="86" y="132" width="8" height="6" fill="#F6B06C" opacity="0.7" />
          <rect x="212" y="126" width="10" height="6" fill="#FFE4B5" opacity="0.75" />
          <rect x="605" y="128" width="9" height="6" fill="#F6B06C" opacity="0.7" />
          <rect x="760" y="124" width="10" height="6" fill="#FFE4B5" opacity="0.75" />
        </svg>

        {/* 底部依序欢呼与三人仰望背影（实时受光轮廓） */}
        <div className="pointer-events-none relative z-20 mt-auto flex flex-col items-center">
          <div className="mb-1 flex min-h-[58px] items-end justify-center gap-2 px-2 sm:gap-5">
            {cheerStage >= 1 && (
              <MangaBubble
                text={`${recipient}，2027 新年快乐！`}
                variant="normal"
                speakerTag="桂"
                tail="bottom-center"
                className="scale-90 sm:scale-100"
              />
            )}
            {cheerStage >= 2 && (
              <>
                <MangaBubble
                  text="617 新年快乐！！"
                  variant="burst"
                  tail="bottom-center"
                  className="scale-95 sm:scale-105"
                />
                <MangaBubble
                  text="岩心今年也要轻松暖洋洋呐～"
                  variant="cloud"
                  speakerTag="轻松熊"
                  tail="bottom-center"
                  className="hidden sm:inline-block"
                />
              </>
            )}
          </div>

          <div className="relative h-[126px] w-full max-w-2xl sm:h-[152px]">
            <svg viewBox="0 0 600 165" className="h-full w-full overflow-visible">
              <line x1="0" y1="126" x2="600" y2="126" stroke="#121826" strokeWidth="6" />
              <line
                x1="0"
                y1="124"
                x2="600"
                y2="124"
                stroke={rimLight.color}
                strokeOpacity={rimLight.opacity * 0.55}
                strokeWidth="2"
              />

              {/* 桂背影剪影 */}
              <g transform="translate(152, 22)">
                <path
                  d="M 28,66 L -8,86 L -16,142 L 108,142 L 100,86 L 64,66 Z"
                  fill="#1C2840"
                  stroke="#101726"
                  strokeWidth="3"
                />
                <path
                  d="M -8,86 L 28,66 M 64,66 L 100,86"
                  fill="none"
                  stroke={rimLight.color}
                  strokeOpacity={rimLight.opacity}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M 24,24 C 22,58 17,98 11,132 L 81,132 C 75,98 70,58 68,24 C 66,4 26,4 24,24 Z"
                  fill="#14161D"
                  stroke="#0E1016"
                  strokeWidth="2.8"
                />
                <path
                  d="M 24,22 C 26,3 66,3 68,22"
                  fill="none"
                  stroke={rimLight.color}
                  strokeOpacity={rimLight.opacity}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </g>

              {/* 轻松熊背影剪影 */}
              <g transform="translate(285, 44)">
                <circle cx="14" cy="24" r="15" fill="#2A1F1D" stroke="#120E0D" strokeWidth="3" />
                <circle cx="86" cy="24" r="15" fill="#2A1F1D" stroke="#120E0D" strokeWidth="3" />
                <path
                  d="M 20,66 C 8,82 6,105 10,120 L 90,120 C 94,105 92,82 80,66 Z"
                  fill="#2A1F1D"
                  stroke="#120E0D"
                  strokeWidth="3"
                />
                <path
                  d="M 50,12 C 81,12 94,30 94,50 C 94,68 78,78 50,78 C 22,78 6,68 6,50 C 6,30 19,12 50,12 Z"
                  fill="#2A1F1D"
                  stroke="#120E0D"
                  strokeWidth="3"
                />
                <line x1="50" y1="82" x2="50" y2="106" stroke="#84C5EA" strokeOpacity="0.65" strokeWidth="2.2" />
                <path
                  d="M 2,20 A 15,15 0 0,1 24,12 M 76,12 A 15,15 0 0,1 98,20 M 14,34 C 22,12 78,12 86,34"
                  fill="none"
                  stroke={rimLight.color}
                  strokeOpacity={rimLight.opacity}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </g>

              {/* 鼻孔鸡背影剪影 */}
              <g transform="translate(412, 84)">
                <path
                  d="M 29,16 Q 24,5 20,2 M 31,16 Q 36,5 40,2"
                  fill="none"
                  stroke={rimLight.color}
                  strokeOpacity={Math.max(0.55, rimLight.opacity)}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 30,16 C 50,16 58,32 58,52 C 58,68 48,78 30,78 C 12,78 2,68 2,52 C 2,32 10,16 30,16 Z"
                  fill="#2D261B"
                  stroke="#120F0A"
                  strokeWidth="2.8"
                />
                <path
                  d="M 8,36 C 12,16 48,16 52,36"
                  fill="none"
                  stroke={rimLight.color}
                  strokeOpacity={rimLight.opacity}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>

          {/* 底部渐进引导栏 */}
          <div className="pointer-events-auto flex w-full items-center justify-between gap-2 border-t-[2.4px] border-[#2E2420] bg-[#131B2E]/92 px-3 py-2.5 sm:px-6">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onBackToRoom();
              }}
              className="rounded-full border-[1.8px] border-[#FCF6E8]/60 bg-[#253453] px-3.5 py-1.5 text-xs font-bold text-[#FCF6E8] active:scale-95"
            >
              ← 回暖桌屋
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onGoToOmikuji();
              }}
              className={`rounded-full border-[2.2px] border-[#2E2420] bg-[#FFE4B5] px-4 py-1.5 text-xs font-black tracking-wide text-[#2E2420] shadow-[2.5px_2.5px_0_#D95843] transition-all duration-700 hover:scale-105 active:scale-95 sm:px-5 sm:py-2 sm:text-sm ${
                showNextBtn ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-80'
              }`}
            >
              烟花渐暖 · 去抽一支 2027 新年签 →
            </button>
          </div>
        </div>

        {/* 纸拉门缓缓向两侧推开 */}
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 z-40 w-1/2 border-r-[4px] border-[#2E2420] bg-[#FCF6E8] transition-transform duration-1000 ease-out ${
            doorsOpened ? '-translate-x-full' : 'translate-x-0'
          }`}
        />
        <div
          className={`pointer-events-none absolute inset-y-0 right-0 z-40 w-1/2 border-l-[4px] border-[#2E2420] bg-[#FCF6E8] transition-transform duration-1000 ease-out ${
            doorsOpened ? 'translate-x-full' : 'translate-x-0'
          }`}
        />
      </div>
    </div>
  );
};

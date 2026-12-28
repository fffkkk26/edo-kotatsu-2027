import React from 'react';

/**
 * 全局共享的日系彩漫 SVG 纹理、Halftone 网点图案、格纹暖桌被与波点里衬定义
 */
export const MangaDefs: React.FC = () => {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      className="fixed top-0 left-0 pointer-events-none opacity-0"
    >
      <defs>
        {/* 暖棕墨色轻透网点纸（用于衣服暗部与立体漫画阴影） */}
        <pattern
          id="halftone-ink"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(18)"
        >
          <circle cx="2.5" cy="2.5" r="1.05" fill="#2E2420" fillOpacity="0.14" />
        </pattern>

        {/* 淡樱粉腮红与高光背景网点 */}
        <pattern
          id="halftone-sakura"
          width="6"
          height="6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(12)"
        >
          <circle cx="3" cy="3" r="1.25" fill="#E98F8B" fillOpacity="0.28" />
        </pattern>

        {/* 深蓝和服专用冷调漫画网点 */}
        <pattern
          id="halftone-indigo"
          width="5.5"
          height="5.5"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(22)"
        >
          <circle cx="2.5" cy="2.5" r="1.05" fill="#182947" fillOpacity="0.22" />
        </pattern>

        {/* 轻松熊背后拉链拉开后的原作标志性「蓝白波点里衬」 */}
        <pattern id="rilakkuma-polkadot" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#BCE3F7" />
          <circle cx="2.5" cy="2.5" r="1.7" fill="#FFFFFF" />
          <circle cx="7.5" cy="7.5" r="1.7" fill="#FFFFFF" />
        </pattern>

        {/* 江户暖桌经典红白格纹棉被（山茶朱红 × 柔米白） */}
        <pattern id="kotatsu-gingham" width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="#FCF4E4" />
          <rect x="0" y="0" width="14" height="28" fill="#D95843" fillOpacity="0.34" />
          <rect x="0" y="0" width="28" height="14" fill="#D95843" fillOpacity="0.34" />
          <rect x="0" y="0" width="14" height="14" fill="#C94735" fillOpacity="0.38" />
          <line x1="0" y1="7" x2="28" y2="7" stroke="#2E2420" strokeOpacity="0.06" strokeWidth="0.6" />
          <line x1="7" y1="0" x2="7" y2="28" stroke="#2E2420" strokeOpacity="0.06" strokeWidth="0.6" />
        </pattern>

        {/* 榻榻米席纹 */}
        <pattern id="tatami-weave" width="12" height="6" patternUnits="userSpaceOnUse">
          <rect width="12" height="6" fill="#DFD3B6" />
          <line x1="0" y1="3" x2="12" y2="3" stroke="#C6B796" strokeWidth="1" />
          <line x1="6" y1="0" x2="6" y2="6" stroke="#D1C3A3" strokeWidth="0.6" />
        </pattern>

        {/* 木牌桧木纹理 */}
        <linearGradient id="wood-placard-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8E7C9" />
          <stop offset="50%" stopColor="#EED4AA" />
          <stop offset="100%" stopColor="#E3C391" />
        </linearGradient>

        {/* 暖桌室内提灯柔光 */}
        <radialGradient id="lantern-warm-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE4B5" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#F6B06C" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#F6B06C" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
};

/**
 * 全屏叠加的极轻实体彩漫单行本宣纸微噪点与暖色暗角（opacity ~0.04）
 */
export const MangaPaperOverlay: React.FC = () => {
  return (
    <>
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.042] mix-blend-multiply"
      >
        <filter id="manga-paper-noise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.82"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#manga-paper-noise)" />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(252,246,232,0) 58%, rgba(68,46,32,0.14) 100%)',
        }}
      />
    </>
  );
};

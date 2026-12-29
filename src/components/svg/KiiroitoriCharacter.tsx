import React from 'react';
import kiiroUrl from '../../assets/art/kiiroitori_main.webp';

interface KiiroitoriCharacterProps {
  angryPuff: boolean;
  frizzyHair?: boolean;
  highlighted?: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * San-X 官方 2D 绘本画风 鼻孔鸡 (Kiiroitori) 高清透明立绘可交互组件
 * - 放大放置在暖桌正前方 C 位，一眼可见圆滚滚黄团子身、红白头巾、小扫把与两个大鼻孔
 * - 点击气鼓鼓跺脚，从正中大鼻孔向两侧喷出两股漫画小白气
 */
export const KiiroitoriCharacter: React.FC<KiiroitoriCharacterProps> = ({
  angryPuff,
  frizzyHair = false,
  highlighted = false,
  onClick,
  className = '',
}) => {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      aria-label="鼻孔鸡 Kiiroitori"
      className={`group relative cursor-pointer select-none transition-transform duration-200 hover:scale-105 active:scale-95 ${
        angryPuff ? 'animate-stomp' : ''
      } ${className}`}
    >
      {highlighted && (
        <div
          className="animate-lantern pointer-events-none absolute -inset-2 -z-10 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,228,181,0.88) 0%, rgba(246,176,108,0) 72%)',
          }}
        />
      )}

      <div className="relative h-full w-full">
        {/* 暖桌棉被接触柔影 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[2%] left-[22%] right-[18%] h-[11%] rounded-full bg-[#422315]/32 blur-[5px]"
        />
        <img
          src={kiiroUrl}
          alt="鼻孔鸡 Kiiroitori"
          draggable={false}
          style={{ filter: 'sepia(0.06) brightness(0.99)' }}
          className={`relative h-full w-full object-contain object-bottom transition-transform ${
            frizzyHair ? 'scale-105 -rotate-2' : ''
          }`}
        />

        {/* 点击催场吐槽时：从正中两个大鼻孔向左右喷出漫画小白气 + 十字吐槽青筋 */}
        {angryPuff && (
          <svg
            viewBox="0 0 200 200"
            className="animate-manga-pop pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            {/* 右额头漫画生气十字纹 */}
            <g transform="translate(132, 34)" stroke="#D95843" strokeWidth="4" strokeLinecap="round">
              <path d="M 0,6 Q 8,8 10,0" fill="none" />
              <path d="M 16,0 Q 18,8 26,6" fill="none" />
              <path d="M 0,16 Q 8,14 10,22" fill="none" />
              <path d="M 16,22 Q 18,14 26,16" fill="none" />
            </g>

            {/* 左鼻孔喷出的漫画白气团 */}
            <path
              d="M 90,94 L 44,106 C 32,100 18,108 22,120 C 12,128 24,142 38,136 C 46,144 60,134 56,122 Z"
              fill="#FFFDF8"
              stroke="#2E2420"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {/* 右鼻孔喷出的漫画白气团 */}
            <path
              d="M 110,94 L 156,106 C 168,100 182,108 178,120 C 188,128 176,142 162,136 C 154,144 140,134 144,122 Z"
              fill="#FFFDF8"
              stroke="#2E2420"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import elizabethUrl from '../../assets/art/elizabeth.webp';
import justawayUrl from '../../assets/art/justaway.webp';

interface JustawayProps {
  ticking: boolean;
  popping: boolean;
  highlighted?: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * 暖桌桌面蜜柑竹筐里的 Justaway（杰士塔威）高清 2D 彩漫立绘组件
 * 点击摇晃后「砰!!」地撒出无害迎春冬梅花瓣雨
 */
export const MikanJustawayBasket: React.FC<JustawayProps> = ({
  ticking,
  popping,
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
      aria-label="蜜柑筐里的杰士塔威"
      className={`relative cursor-pointer select-none transition-transform hover:scale-105 active:scale-95 ${className}`}
    >
      {highlighted && (
        <div
          className="animate-lantern pointer-events-none absolute -inset-2 -z-10 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,228,181,0.85) 0%, rgba(246,176,108,0) 72%)',
          }}
        />
      )}

      {/* 迎春花瓣迷你漫画礼花特效 */}
      {popping && (
        <svg
          viewBox="0 0 180 140"
          className="animate-manga-pop pointer-events-none absolute -top-10 left-1/2 h-28 w-36 -translate-x-1/2 overflow-visible"
        >
          <path
            d="M 90,95 L 38,34 M 90,95 L 90,14 M 90,95 L 142,34 M 90,95 L 164,70 M 90,95 L 16,70"
            stroke="#FFE4B5"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="8 5"
          />
          {[
            { x: 38, y: 34, c: '#F2B8B5', r: 7 },
            { x: 90, y: 14, c: '#D95843', r: 7.5 },
            { x: 142, y: 34, c: '#FFE4B5', r: 7 },
            { x: 18, y: 68, c: '#FFE4B5', r: 6 },
            { x: 162, y: 68, c: '#F2B8B5', r: 6.5 },
            { x: 64, y: 24, c: '#FFFDF8', r: 5 },
            { x: 118, y: 24, c: '#F2B8B5', r: 5.5 },
          ].map((p, idx) => (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r={p.r}
              fill={p.c}
              stroke="#2E2420"
              strokeWidth="2"
            />
          ))}
        </svg>
      )}

      {/* 桌面竹筐接触柔影 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[2%] left-[15%] right-[15%] h-[12%] rounded-full bg-[#3A2010]/35 blur-[4px]"
      />
      <img
        src={justawayUrl}
        alt="蜜柑筐与杰士塔威"
        draggable={false}
        style={{ filter: 'sepia(0.06)' }}
        className={`relative h-full w-full object-contain object-bottom ${
          ticking ? 'animate-justaway' : ''
        }`}
      />
    </div>
  );
};

interface ElizabethWindowProps {
  signText: string | null;
  highlighted?: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * 窗台边大方探出半身的伊丽莎白 高清 2D 彩漫立绘组件
 * - 精准在伊丽莎白高举的空白木牌内显示短印记，并在上方弹出清晰易读的夸奖木牌特写
 */
export const WindowElizabeth: React.FC<ElizabethWindowProps> = ({
  signText,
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
      aria-label="窗边的伊丽莎白"
      className={`group relative cursor-pointer select-none transition-transform duration-300 hover:-translate-y-1 active:scale-95 ${className}`}
    >
      {highlighted && (
        <div
          className="animate-lantern pointer-events-none absolute -inset-2 -z-10 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,228,181,0.85) 0%, rgba(246,176,108,0) 72%)',
          }}
        />
      )}

      <div className="relative h-full w-full">
        <img
          src={elizabethUrl}
          alt="伊丽莎白"
          draggable={false}
          style={{ filter: 'brightness(0.96) sepia(0.05)' }}
          className="h-full w-full object-contain object-bottom"
        />

        {/* 伊丽莎白手里木牌上的书法印字 (left 53%, top 4%, width 44%, height 41%, rotate 8deg) */}
        <div
          style={{
            left: '53.5%',
            top: '5%',
            width: '43%',
            height: '39%',
            transform: 'rotate(8deg)',
          }}
          className="pointer-events-none absolute flex items-center justify-center p-0.5 text-center"
        >
          <span className="font-serif text-[8px] font-black leading-tight text-[#2E2420] sm:text-[10px]">
            {signText ? '跨年大吉' : '点我举牌'}
          </span>
        </div>
      </div>
    </div>
  );
};

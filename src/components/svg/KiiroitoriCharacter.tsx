import React from 'react';
import kiiroUrl from '../../assets/art/kiiroitori_main.webp';

interface KiiroitoriCharacterProps {
  angryPuff: boolean;
  frizzyHair?: boolean;
  highlighted?: boolean;
  showGroundShadow?: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * San-X 鼻孔鸡组件（内部仅用 relative，禁止在外层向 className 传入 absolute）
 */
export const KiiroitoriCharacter: React.FC<KiiroitoriCharacterProps> = ({
  angryPuff,
  frizzyHair = false,
  highlighted = false,
  showGroundShadow = false,
  onClick,
  className = 'w-full',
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
              'radial-gradient(circle, rgba(255,216,152,0.65) 0%, rgba(246,176,108,0) 72%)',
          }}
        />
      )}

      {/* 朝向左下方的深暖棕榻榻米接触阴影（与右侧落地灯光源方向一致） */}
      {showGroundShadow && (
        <div
          aria-hidden="true"
          style={{ transform: 'translateX(-7%) skewX(-16deg)' }}
          className="pointer-events-none absolute -bottom-[4%] left-[12%] right-[14%] h-[16%] rounded-full bg-[#3E2412]/38 blur-[4px]"
        />
      )}

      <img
        src={kiiroUrl}
        alt="鼻孔鸡 Kiiroitori"
        draggable={false}
        style={{
          filter: 'drop-shadow(1.5px -0.5px 2px rgba(255, 198, 120, 0.28))',
        }}
        className={`relative block h-auto w-full select-none transition-transform ${
          frizzyHair ? 'scale-105 -rotate-2' : ''
        }`}
      />

      {angryPuff && (
        <svg
          viewBox="0 0 200 200"
          className="animate-manga-pop pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <path
            d="M 90,94 L 40,106 C 28,100 14,108 18,120 C 8,128 20,142 34,136 C 42,144 56,134 52,122 Z"
            fill="#FFF9EE"
            stroke="#2E2420"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <path
            d="M 110,94 L 160,106 C 172,100 186,108 182,120 C 192,128 180,142 166,136 C 158,144 144,134 148,122 Z"
            fill="#FFF9EE"
            stroke="#2E2420"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
};

import React from 'react';
import elizabethUrl from '../../assets/art/elizabeth.webp';
import justawayUrl from '../../assets/art/justaway.webp';

interface JustawayProps {
  ticking: boolean;
  popping: boolean;
  highlighted?: boolean;
  onClick: () => void;
}

/**
 * 暖桌桌面蜜柑竹筐与杰士塔威（内部仅用 relative w-full，带朝向左下方的深暖棕桌面接触阴影）
 */
export const MikanJustawayBasket: React.FC<JustawayProps> = ({
  ticking,
  popping,
  highlighted = false,
  onClick,
}) => {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      aria-label="蜜柑筐里的杰士塔威"
      className="relative w-full cursor-pointer select-none transition-transform hover:scale-105 active:scale-95"
    >
      {highlighted && (
        <div
          className="animate-lantern pointer-events-none absolute -inset-2 -z-10 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,216,152,0.6) 0%, rgba(246,176,108,0) 72%)',
          }}
        />
      )}

      {/* 贴合胡桃木桌面的左下方深暖棕椭圆接触投影 */}
      <div
        aria-hidden="true"
        style={{ transform: 'translateX(-8%) skewX(-18deg)' }}
        className="pointer-events-none absolute -bottom-[3%] left-[10%] right-[12%] h-[16%] rounded-full bg-[#2E180B]/45 blur-[3.5px]"
      />

      {popping && (
        <svg
          viewBox="0 0 180 140"
          className="animate-manga-pop pointer-events-none absolute -top-9 left-1/2 h-24 w-32 -translate-x-1/2 overflow-visible"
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

      <img
        src={justawayUrl}
        alt="蜜柑筐与杰士塔威"
        draggable={false}
        style={{
          filter: 'drop-shadow(1.5px -0.5px 2px rgba(255, 198, 120, 0.25))',
        }}
        className={`relative block h-auto w-full select-none ${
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
}

/**
 * 窗外冬夜冷光融合版伊丽莎白（压暗亮度 + 靛蓝夜色冷调，融于雪夜窗外）
 */
export const WindowElizabeth: React.FC<ElizabethWindowProps> = ({
  signText,
  highlighted = false,
  onClick,
}) => {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      aria-label="窗外的伊丽莎白"
      className="group relative w-full cursor-pointer select-none transition-transform duration-300 hover:-translate-y-0.5 active:scale-95"
    >
      {highlighted && (
        <div
          className="animate-lantern pointer-events-none absolute inset-1 -z-10 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(180,205,255,0.38) 0%, rgba(120,150,220,0) 72%)',
          }}
        />
      )}

      <img
        src={elizabethUrl}
        alt="伊丽莎白"
        draggable={false}
        style={{
          filter: 'brightness(0.92) contrast(0.94)',
        }}
        className="block h-auto w-full select-none"
      />

      {/* 木牌上的冷夜调墨字 */}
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
        <span className="font-serif text-[7px] font-black leading-tight text-[#25304A] sm:text-[8.5px]">
          {signText ? '跨年吉' : '举牌'}
        </span>
      </div>
    </div>
  );
};

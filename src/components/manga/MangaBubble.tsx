import React from 'react';

export type BubbleVariant = 'normal' | 'cloud' | 'burst';
export type TailDirection = 'bottom-left' | 'bottom-center' | 'bottom-right';

interface MangaBubbleProps {
  text: string;
  variant?: BubbleVariant;
  tail?: TailDirection;
  speakerTag?: string;
  className?: string;
}

/**
 * 正宗日漫三态对话框：
 * - normal: 普通对话圆角尖尾框（桂小太郎、旁白）
 * - cloud: 内心软萌云朵框（轻松熊）
 * - burst: 激动吐槽炸裂锯齿框（鼻孔鸡吐槽、高光宣言）
 */
export const MangaBubble: React.FC<MangaBubbleProps> = ({
  text,
  variant = 'normal',
  tail = 'bottom-center',
  speakerTag,
  className = '',
}) => {
  const tailLeftClass =
    tail === 'bottom-left'
      ? 'left-6'
      : tail === 'bottom-right'
        ? 'right-6'
        : 'left-1/2 -translate-x-1/2';

  if (variant === 'burst') {
    return (
      <div
        key={text}
        className={`animate-manga-pop pointer-events-none relative inline-block max-w-[235px] sm:max-w-[270px] ${className}`}
      >
        <div className="relative px-5 py-3.5">
          {/* 日漫锯齿炸裂框 SVG 背景 */}
          <svg
            viewBox="0 0 240 110"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full drop-shadow-[2px_3px_0_rgba(46,36,32,0.18)]"
          >
            <polygon
              points="12,18 32,4 50,15 76,2 96,14 122,2 146,14 174,3 192,16 222,7 216,30 237,45 218,62 234,84 206,86 196,105 168,93 144,107 120,94 94,107 72,93 42,104 34,86 6,85 20,62 3,43 22,30"
              fill="#FFFDF7"
              stroke="#2E2420"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          </svg>
          <div className="relative z-10 text-center">
            {speakerTag && (
              <span className="mb-0.5 inline-block rounded-sm bg-[#D95843] px-1.5 py-[1px] text-[10px] font-bold tracking-wider text-[#FFFDF7]">
                {speakerTag}
              </span>
            )}
            <p className="text-[12.5px] sm:text-[13.5px] font-bold leading-snug text-[#2E2420]">
              {text}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'cloud') {
    return (
      <div
        key={text}
        className={`animate-manga-pop pointer-events-none relative inline-block max-w-[230px] sm:max-w-[265px] ${className}`}
      >
        <div
          className="relative rounded-[26px] border-[2.3px] border-[#2E2420] bg-[#FFFDF8] px-4 py-2.5 shadow-[2.5px_3px_0_rgba(46,36,32,0.14)]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(242, 184, 181, 0.25) 1.2px, transparent 1.2px)',
            backgroundSize: '8px 8px',
          }}
        >
          {speakerTag && (
            <div className="mb-0.5 text-[10.5px] font-bold tracking-wide text-[#9D6538]">
              {speakerTag}
            </div>
          )}
          <p className="text-[12.5px] sm:text-[13.5px] font-medium leading-relaxed text-[#2E2420]">
            {text}
          </p>
        </div>
        {/* 云朵内心小圆泡尾巴 */}
        <div className={`absolute -bottom-3 ${tailLeftClass} flex flex-col items-center gap-0.5`}>
          <span className="block h-2.5 w-2.5 rounded-full border-[2px] border-[#2E2420] bg-[#FFFDF8]" />
          <span className="ml-1.5 block h-1.5 w-1.5 rounded-full border-[1.8px] border-[#2E2420] bg-[#FFFDF8]" />
        </div>
      </div>
    );
  }

  // 普通圆角尖尾日漫框
  return (
    <div
      key={text}
      className={`animate-manga-pop pointer-events-none relative inline-block max-w-[235px] sm:max-w-[275px] ${className}`}
    >
      <div className="relative rounded-2xl border-[2.3px] border-[#2E2420] bg-[#FFFDF8] px-3.5 py-2.5 shadow-[3px_3px_0_rgba(46,36,32,0.16)]">
        {speakerTag && (
          <div className="mb-0.5 flex items-center gap-1 text-[10.5px] font-bold tracking-wider text-[#385A8F]">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#D95843]" />
            {speakerTag}
          </div>
        )}
        <p className="text-[12.5px] sm:text-[13.5px] font-medium leading-relaxed text-[#2E2420]">
          {text}
        </p>

        {/* 正宗漫画尖尾 */}
        <svg
          width="18"
          height="13"
          viewBox="0 0 18 13"
          className={`absolute -bottom-[12px] ${tailLeftClass}`}
        >
          <path
            d="M 2,0 L 9,11 L 15,0 Z"
            fill="#FFFDF8"
          />
          <path
            d="M 2,0 L 9,11 L 15,0"
            fill="none"
            stroke="#2E2420"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};

export interface SfxItem {
  id: number;
  text: string;
  x: string;
  y: string;
  color?: string;
}

/**
 * 手绘感日漫拟声词特效（「唰!!」「滋溜—」「啵！」「噗嘶!!」「砰!!」）
 */
export const MangaSfxWord: React.FC<{
  text: string;
  color?: string;
  className?: string;
}> = ({ text, color = '#D95843', className = '' }) => {
  return (
    <div
      className={`animate-sfx pointer-events-none select-none font-serif font-black tracking-wider ${className}`}
      style={{
        color,
        fontSize: 'clamp(1.25rem, 3.3vw, 1.75rem)',
        WebkitTextStroke: '5px #FCF6E8',
        paintOrder: 'stroke fill',
        filter: 'drop-shadow(2px 2px 0px #2E2420)',
      }}
    >
      {text}
    </div>
  );
};

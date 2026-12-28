import React, { useEffect, useState } from 'react';
import { soundEngine } from '../../audio/soundEngine';

/**
 * 右上角常驻小巧的漫画风江户风铃音乐开关
 */
export const MusicToggle: React.FC = () => {
  const [muted, setMuted] = useState<boolean>(soundEngine.isMuted());

  useEffect(() => {
    return soundEngine.subscribe(setMuted);
  }, []);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.unlock();
    soundEngine.toggleMute();
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={muted ? '开启背景音乐' : '静音背景音乐'}
      title={muted ? '点击开启冬夜八音盒配乐' : '点击静音'}
      className="group fixed right-3 top-3 z-50 flex items-center gap-1.5 rounded-full border-[2px] border-[#2E2420] bg-[#FCF6E8]/95 px-2.5 py-1.5 shadow-[2.5px_2.5px_0_rgba(46,36,32,0.18)] transition-transform active:scale-95 sm:right-5 sm:top-4"
    >
      {/* 漫画风手绘玻璃风铃 SVG */}
      <svg
        width="22"
        height="24"
        viewBox="0 0 28 30"
        className={!muted ? 'animate-sway' : 'opacity-65'}
      >
        {/* 挂绳 */}
        <line
          x1="14"
          y1="1"
          x2="14"
          y2="6"
          stroke="#2E2420"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* 玻璃风铃罩 */}
        <path
          d="M 6,15 C 6,8 22,8 22,15 L 23,17 C 23,18 5,18 5,17 Z"
          fill={muted ? '#E6DCC8' : '#FFE4B5'}
          stroke="#2E2420"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* 风铃上的冬梅小花点缀 */}
        <circle cx="11" cy="13" r="1.8" fill="#D95843" />
        <circle cx="17" cy="14" r="1.3" fill="#F2B8B5" />
        {/* 铃舌与短册纸笺 */}
        <line x1="14" y1="18" x2="14" y2="21" stroke="#2E2420" strokeWidth="1.8" />
        <rect
          x="11"
          y="21"
          width="6"
          height="8"
          rx="1"
          fill={muted ? '#D5CBB8' : '#D95843'}
          stroke="#2E2420"
          strokeWidth="1.6"
        />
        {muted && (
          <line
            x1="4"
            y1="5"
            x2="24"
            y2="24"
            stroke="#D95843"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}
      </svg>

      <span className="text-[11.5px] font-bold tracking-wide text-[#2E2420]">
        {muted ? '静音' : '八音盒 ♪'}
      </span>
    </button>
  );
};

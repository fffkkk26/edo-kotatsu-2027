import React, { useRef, useState } from 'react';
import rilakkumaUrl from '../../assets/art/rilakkuma_main.webp';

interface RilakkumaCharacterProps {
  mochiActive: boolean;
  zipperOpen?: boolean;
  showZipperPull?: boolean;
  showDragHint?: boolean;
  highlighted?: boolean;
  onMochiStretchStart?: () => void;
  onTriggerMochi: () => void;
  onTriggerZipper?: () => void;
}

/**
 * San-X 轻松熊组件（内部仅用 relative w-full，由外层纯 absolute 容器定位进 Layer 2，下半身自然窝入 Layer 3 暖桌被中）
 * 支持按住向上/向外拖拽烤年糕拉丝（也兼容轻点），以及筹备完成后点击侧后方淡蓝小拉链偷看蓝白波点里衬彩蛋
 */
export const RilakkumaCharacter: React.FC<RilakkumaCharacterProps> = ({
  mochiActive,
  zipperOpen = false,
  showZipperPull = false,
  showDragHint = false,
  highlighted = false,
  onMochiStretchStart,
  onTriggerMochi,
  onTriggerZipper,
}) => {
  const [dragVec, setDragVec] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const stretchNotifiedRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    startRef.current = { x: e.clientX, y: e.clientY };
    stretchNotifiedRef.current = false;
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging || !startRef.current) return;
    const dx = Math.max(-45, Math.min(45, (e.clientX - startRef.current.x) * 0.55));
    const dy = Math.max(-62, Math.min(35, (e.clientY - startRef.current.y) * 0.55));
    setDragVec({ x: dx, y: dy });

    if (!stretchNotifiedRef.current && Math.hypot(dx, dy) > 10) {
      stretchNotifiedRef.current = true;
      onMochiStretchStart?.();
    }
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    setDragVec({ x: 0, y: 0 });
    stretchNotifiedRef.current = false;
    onTriggerMochi();
  };

  const autoPullX = mochiActive && !dragging ? -14 : dragVec.x;
  const autoPullY = mochiActive && !dragging ? -34 : dragVec.y;
  const pullLen = Math.hypot(autoPullX, autoPullY);

  return (
    <div
      role="button"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={(e) => e.key === 'Enter' && onTriggerMochi()}
      aria-label="轻松熊与烤年糕（按住向上拖拽拉丝）"
      className="touch-none-strict group relative w-full cursor-grab select-none transition-transform duration-300 hover:scale-[1.03] active:cursor-grabbing active:scale-[0.98]"
    >
      {highlighted && (
        <div
          className="animate-lantern pointer-events-none absolute inset-2 -z-10 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,216,152,0.62) 0%, rgba(246,176,108,0) 72%)',
          }}
        />
      )}

      <img
        src={rilakkumaUrl}
        alt="轻松熊 Rilakkuma"
        draggable={false}
        style={{
          filter: 'drop-shadow(2px -1px 3px rgba(255, 196, 115, 0.3))',
        }}
        className="block h-auto w-full select-none"
      />

      {/* 年糕旁微动态手势箭头提示（教玩家按住烤年糕向上拖拉） */}
      {showDragHint && !dragging && !mochiActive && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '16%',
            top: '38%',
          }}
          className="pointer-events-none z-20 flex flex-col items-center"
        >
          <svg
            width="24"
            height="34"
            viewBox="0 0 24 34"
            className="animate-bounce drop-shadow-[1px_1px_0_#2E2420]"
          >
            <path
              d="M 12,30 L 12,7 M 6,13 L 12,6 L 18,13"
              fill="none"
              stroke="#FFE4B5"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 12,30 L 12,7 M 6,13 L 12,6 L 18,13"
              fill="none"
              stroke="#D95843"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* 侧后方原作标志性淡蓝水滴小拉链头（紧贴棕熊右后背轮廓线，筹备完成后可点开偷看蓝白波点里衬） */}
      {showZipperPull && onTriggerZipper && (
        <button
          type="button"
          title="点开轻松熊背后的小拉链"
          aria-label="轻松熊背后的小拉链"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onTriggerZipper();
          }}
          style={{
            position: 'absolute',
            right: '3%',
            top: '54%',
            transform: 'rotate(-18deg)',
          }}
          className="z-20 cursor-pointer transition-transform hover:scale-110 active:scale-95"
        >
          <svg width="16" height="22" viewBox="0 0 18 26">
            <rect
              x="3"
              y="2"
              width="12"
              height="22"
              rx="6"
              fill="#8CC8EA"
              stroke="#2E2420"
              strokeWidth="2.2"
            />
            <circle cx="9" cy="16" r="2.4" fill="#FCF6E8" stroke="#2E2420" strokeWidth="1.2" />
          </svg>
        </button>
      )}

      {/* 拉开小拉链时弹出的蓝白波点里衬漫画小特写框 */}
      {zipperOpen && (
        <div
          style={{
            position: 'absolute',
            right: '-8%',
            top: '18%',
          }}
          className="animate-manga-pop pointer-events-none z-30 h-12 w-12 overflow-hidden rounded-full border-[2.2px] border-[#2E2420] bg-[#FFFDF8] shadow-[2px_2px_0_#2E2420]"
        >
          <svg viewBox="0 0 48 48" className="h-full w-full">
            <rect width="48" height="48" fill="#8C5932" />
            <polygon
              points="12,6 36,6 24,42"
              fill="url(#rilakkuma-polkadot)"
              stroke="#2E2420"
              strokeWidth="2.2"
            />
            <circle cx="24" cy="40" r="4" fill="#84C5EA" stroke="#2E2420" strokeWidth="1.8" />
          </svg>
        </div>
      )}

      {/* 动态烤年糕糯米拉丝特效 */}
      {pullLen > 6 && (
        <svg
          viewBox="0 0 200 200"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <path
            d={`M 70,122 Q ${74 + autoPullX * 0.45},${124 + autoPullY * 0.5} ${74 + autoPullX - 8},${120 + autoPullY} L ${74 + autoPullX + 10},${120 + autoPullY} Q ${82 + autoPullX * 0.45},${126 + autoPullY * 0.5} 84,124 Z`}
            fill="#FFF8EB"
            stroke="#2E2420"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <ellipse
            cx={75 + autoPullX}
            cy={118 + autoPullY}
            rx="12"
            ry="8.5"
            fill="#FFF4DF"
            stroke="#2E2420"
            strokeWidth="2.6"
          />
          <ellipse
            cx={75 + autoPullX}
            cy={118 + autoPullY}
            rx="6"
            ry="3.8"
            fill="#D8924C"
          />
        </svg>
      )}

      {(mochiActive || zipperOpen) && (
        <div className="animate-manga-pop pointer-events-none absolute -top-2 right-[6%]">
          <svg width="34" height="34" viewBox="0 0 44 44">
            <path
              d="M 22,4 L 25.5,16.5 L 38,20 L 25.5,23.5 L 22,36 L 18.5,23.5 L 6,20 L 18.5,16.5 Z"
              fill="#FFE4B5"
              stroke="#2E2420"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
};

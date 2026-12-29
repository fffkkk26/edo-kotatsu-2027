import React, { useRef, useState } from 'react';
import rilakkumaUrl from '../../assets/art/rilakkuma_main.webp';

interface RilakkumaCharacterProps {
  mochiActive: boolean;
  highlighted?: boolean;
  onTriggerMochi: () => void;
}

/**
 * San-X 轻松熊组件（内部仅用 relative w-full，由外层纯 absolute 容器定位进 Layer 2，下半身自然窝入 Layer 3 暖桌被中）
 */
export const RilakkumaCharacter: React.FC<RilakkumaCharacterProps> = ({
  mochiActive,
  highlighted = false,
  onTriggerMochi,
}) => {
  const [dragVec, setDragVec] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const startRef = useRef<{ x: number; y: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    startRef.current = { x: e.clientX, y: e.clientY };
    setDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging || !startRef.current) return;
    const dx = Math.max(-45, Math.min(45, (e.clientX - startRef.current.x) * 0.5));
    const dy = Math.max(-55, Math.min(35, (e.clientY - startRef.current.y) * 0.5));
    setDragVec({ x: dx, y: dy });
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    setDragVec({ x: 0, y: 0 });
    onTriggerMochi();
  };

  const autoPullX = mochiActive && !dragging ? -16 : dragVec.x;
  const autoPullY = mochiActive && !dragging ? -30 : dragVec.y;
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
      aria-label="轻松熊与烤年糕"
      className="touch-none-strict group relative w-full cursor-pointer select-none transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
    >
      {highlighted && (
        <div
          className="animate-lantern pointer-events-none absolute inset-2 -z-10 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,216,152,0.58) 0%, rgba(246,176,108,0) 72%)',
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

      {mochiActive && (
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

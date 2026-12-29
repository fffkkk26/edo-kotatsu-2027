import React, { useRef, useState } from 'react';
import rilakkumaUrl from '../../assets/art/rilakkuma_main.webp';

interface RilakkumaCharacterProps {
  mochiActive: boolean;
  highlighted?: boolean;
  onTriggerMochi: () => void;
  className?: string;
}

/**
 * San-X 官方 2D 绘本画风 轻松熊 (Rilakkuma) 高清透明立绘可交互组件
 * - 完整展示在暖桌右上方，绝不被桌子或气泡遮挡
 * - 支持一键点击自动演示烤年糕拉丝回弹，也支持手指/鼠标随手拖拽拉出弹性糯米丝
 */
export const RilakkumaCharacter: React.FC<RilakkumaCharacterProps> = ({
  mochiActive,
  highlighted = false,
  onTriggerMochi,
  className = '',
}) => {
  const boxRef = useRef<HTMLDivElement | null>(null);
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
    const dx = Math.max(-55, Math.min(55, (e.clientX - startRef.current.x) * 0.55));
    const dy = Math.max(-65, Math.min(45, (e.clientY - startRef.current.y) * 0.55));
    setDragVec({ x: dx, y: dy });
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    setDragVec({ x: 0, y: 0 });
    onTriggerMochi();
  };

  // 一键点击剧情模式时也自动展示可爱的年糕拉丝弧线
  const autoPullX = mochiActive && !dragging ? -18 : dragVec.x;
  const autoPullY = mochiActive && !dragging ? -34 : dragVec.y;
  const pullLen = Math.hypot(autoPullX, autoPullY);

  return (
    <div
      ref={boxRef}
      role="button"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={(e) => e.key === 'Enter' && onTriggerMochi()}
      aria-label="轻松熊与烤年糕"
      className={`touch-none-strict group relative cursor-pointer select-none transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98] ${className}`}
    >
      {highlighted && (
        <div
          className="animate-lantern pointer-events-none absolute inset-3 -z-10 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,228,181,0.82) 0%, rgba(246,176,108,0) 72%)',
          }}
        />
      )}

      <div className="relative h-full w-full">
        {/* 榻榻米柔和接触投影（消除悬浮贴图感） */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[1%] left-[12%] right-[12%] h-[10%] rounded-full bg-[#4A2E1B]/30 blur-[6px]"
        />
        <img
          src={rilakkumaUrl}
          alt="轻松熊 Rilakkuma"
          draggable={false}
          style={{ filter: 'sepia(0.06) brightness(0.99)' }}
          className="relative h-full w-full object-contain object-bottom"
        />

        {/* 动态二次贝塞尔烤年糕糯米拉丝特效层（精准对齐轻松熊右爪举着的烤年糕位置：x~38%, y~62%） */}
        {pullLen > 6 && (
          <svg
            viewBox="0 0 200 200"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <g>
              {/* 弹性拉长的白糯米丝 */}
              <path
                d={`M 70,122 Q ${74 + autoPullX * 0.45},${124 + autoPullY * 0.5} ${74 + autoPullX - 8},${120 + autoPullY} L ${74 + autoPullX + 10},${120 + autoPullY} Q ${82 + autoPullX * 0.45},${126 + autoPullY * 0.5} 84,124 Z`}
                fill="#FFFDF7"
                stroke="#2E2420"
                strokeWidth="2.8"
                strokeLinejoin="round"
              />
              {/* 被拉起的焦香小年糕角 */}
              <ellipse
                cx={75 + autoPullX}
                cy={118 + autoPullY}
                rx="13"
                ry="9"
                fill="#FFF9EA"
                stroke="#2E2420"
                strokeWidth="2.8"
              />
              <ellipse
                cx={75 + autoPullX}
                cy={118 + autoPullY}
                rx="6.5"
                ry="4"
                fill="#DF9B52"
              />
            </g>
          </svg>
        )}

        {/* 吃到拉丝年糕时的幸福闪亮星星与粉红小花特效 */}
        {mochiActive && (
          <div className="animate-manga-pop pointer-events-none absolute -top-2 right-[8%]">
            <svg width="42" height="42" viewBox="0 0 44 44">
              <path
                d="M 22,4 L 25.5,16.5 L 38,20 L 25.5,23.5 L 22,36 L 18.5,23.5 L 6,20 L 18.5,16.5 Z"
                fill="#FFE4B5"
                stroke="#2E2420"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle cx="35" cy="9" r="3.5" fill="#F2B8B5" stroke="#2E2420" strokeWidth="1.5" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
};

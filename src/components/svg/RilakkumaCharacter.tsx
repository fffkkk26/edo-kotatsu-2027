import React, { useRef, useState } from 'react';

interface RilakkumaCharacterProps {
  onBodyClick: () => void;
  onMochiStretched: () => void;
  onZipperToggle: (opened: boolean) => void;
  onStretchSfx: () => void;
  className?: string;
}

/**
 * San-X 轻松熊 (Rilakkuma) 可交互 2D 彩漫 SVG 组件
 * 严格还原附带原作参考图：
 * - 微宽圆润软梨形大头比例（下半脸颊微丰满）
 * - 焦糖棕(#9D6538)毛皮 + 明黄(#F7C942)耳朵内侧 + 纯白横椭圆嘴套 + 深棕圆鼻与「人」字嘴 + 圆黑豆眼 + 奶油白肚皮
 * - 背后微露原作标志性淡蓝色小拉链，点击滑开展示「蓝白波点里衬」
 * - 手捧烤年糕支持鼠标/触屏按住拖拽，物理二次贝塞尔拉出弹性糯米长丝，松手弹簧回弹并露出星星眼与粉腮红
 */
export const RilakkumaCharacter: React.FC<RilakkumaCharacterProps> = ({
  onBodyClick,
  onMochiStretched,
  onZipperToggle,
  onStretchSfx,
  className = '',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  // 烤年糕拖拽偏移量（SVG 坐标系）
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [happyEyes, setHappyEyes] = useState(false);
  const [zipperOpen, setZipperOpen] = useState(false);

  const dragStartRef = useRef<{ clientX: number; clientY: number } | null>(null);
  const triggeredSfxRef = useRef(false);

  const handleMochiPointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    dragStartRef.current = { clientX: e.clientX, clientY: e.clientY };
    triggeredSfxRef.current = false;
    setIsDragging(true);
  };

  const handleMochiPointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dragStartRef.current || !svgRef.current) return;
    e.stopPropagation();

    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 280 / Math.max(rect.width, 1);
    const scaleY = 255 / Math.max(rect.height, 1);

    const rawDx = (e.clientX - dragStartRef.current.clientX) * scaleX;
    const rawDy = (e.clientY - dragStartRef.current.clientY) * scaleY;

    // 弹性阻尼限幅（最大拉伸约 82 SVG 单位）
    const dist = Math.hypot(rawDx, rawDy);
    const maxDist = 84;
    const dampedDist = dist > maxDist ? maxDist + (dist - maxDist) * 0.15 : dist;
    const angle = Math.atan2(rawDy, rawDx);

    const nx = Math.cos(angle) * Math.min(dampedDist, 96);
    const ny = Math.sin(angle) * Math.min(dampedDist, 88);

    if (dist > 28 && !triggeredSfxRef.current) {
      triggeredSfxRef.current = true;
      onStretchSfx();
    }

    setDragOffset({ x: nx, y: ny });
  };

  const handleMochiPointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    e.stopPropagation();
    const stretchedDist = Math.hypot(dragOffset.x, dragOffset.y);

    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });

    if (stretchedDist > 22) {
      setHappyEyes(true);
      onMochiStretched();
      window.setTimeout(() => setHappyEyes(false), 2600);
    } else {
      onBodyClick();
    }
  };

  const handleZipperClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (zipperOpen) return;
    setZipperOpen(true);
    setHappyEyes(true);
    onZipperToggle(true);
    window.setTimeout(() => {
      setZipperOpen(false);
      setHappyEyes(false);
    }, 2700);
  };

  // 年糕基座中心 (142, 204)，拉伸块终点
  const baseX = 142;
  const baseY = 204;
  const pullX = baseX + dragOffset.x;
  const pullY = baseY + dragOffset.y;
  const midX = (baseX + pullX) / 2;
  const midY = (baseY + pullY) / 2 + 6;
  const stretchLen = Math.hypot(dragOffset.x, dragOffset.y);
  // 越拉越细的糯米丝宽度
  const waist = Math.max(4.5, 16 - stretchLen * 0.13);

  return (
    <div
      onClick={onBodyClick}
      className={`touch-none-strict relative cursor-pointer select-none ${className}`}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 280 255"
        className="h-full w-full overflow-visible drop-shadow-[2px_4px_0_rgba(46,36,32,0.13)]"
      >
        {/* === 侧后背微露的原作「淡蓝小拉链 & 蓝白波点里衬」可点彩蛋 === */}
        <g
          role="button"
          aria-label="轻松熊背后的小拉链"
          onClick={handleZipperClick}
          className="cursor-pointer"
        >
          {/* 背部微露弧面 */}
          <path
            d="M 205,134 C 228,144 236,174 228,204 L 195,204 Z"
            fill="#8D582E"
            stroke="#2E2420"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* 拉链拉开时露出的三角形「蓝白波点里衬」 */}
          {zipperOpen ? (
            <g>
              <path
                d="M 213,144 L 228,184 L 205,186 Z"
                fill="url(#rilakkuma-polkadot)"
                stroke="#2E2420"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* 银白拉链齿边 */}
              <line
                x1="213"
                y1="144"
                x2="228"
                y2="184"
                stroke="#FFFDF8"
                strokeWidth="2"
                strokeDasharray="2.5 2"
              />
              {/* 滑到底部的淡蓝水滴拉链头 */}
              <g transform="translate(222, 185) rotate(18)">
                <rect
                  x="-4.5"
                  y="0"
                  width="9"
                  height="15"
                  rx="4.5"
                  fill="#84C5EA"
                  stroke="#2E2420"
                  strokeWidth="2.1"
                />
                <circle cx="0" cy="10" r="2" fill="#FCF6E8" />
              </g>
            </g>
          ) : (
            <g>
              {/* 闭合拉链缝线 */}
              <path
                d="M 213,145 Q 222,166 221,190"
                fill="none"
                stroke="#2E2420"
                strokeWidth="2.2"
                strokeDasharray="3 2.5"
              />
              {/* 俏皮露出的淡蓝色小拉链头（带柔和微光提示可点） */}
              <g transform="translate(216, 148) rotate(-22)">
                <rect
                  x="-5"
                  y="0"
                  width="10"
                  height="17"
                  rx="5"
                  fill="#84C5EA"
                  stroke="#2E2420"
                  strokeWidth="2.2"
                />
                <circle cx="0" cy="11.5" r="2.1" fill="#FCF6E8" />
              </g>
            </g>
          )}
        </g>

        {/* === 软糯圆润身体与奶油白圆肚皮（半瘫在暖桌旁） === */}
        <g>
          <path
            d="M 88,146 C 72,164 68,194 74,218 L 208,218 C 214,194 210,164 192,146 Z"
            fill="#9D6538"
            stroke="#2E2420"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* 身体漫画网点柔影 */}
          <path
            d="M 88,146 C 74,164 70,194 76,218 L 106,218 C 98,192 100,165 110,148 Z"
            fill="url(#halftone-ink)"
          />
          {/* 奶油白圆肚皮 */}
          <ellipse
            cx="141"
            cy="192"
            rx="42"
            ry="34"
            fill="#FFFDF7"
            stroke="#2E2420"
            strokeWidth="2.8"
          />
        </g>

        {/* === 原作标志性圆耳朵（外棕 #9D6538 + 内明黄 #F7C942） === */}
        <g>
          {/* 左耳 */}
          <circle
            cx="77"
            cy="58"
            r="25.5"
            fill="#9D6538"
            stroke="#2E2420"
            strokeWidth="3.5"
          />
          <circle
            cx="79"
            cy="61"
            r="15"
            fill="#F7C942"
            stroke="#2E2420"
            strokeWidth="2.6"
          />

          {/* 右耳 */}
          <circle
            cx="203"
            cy="58"
            r="25.5"
            fill="#9D6538"
            stroke="#2E2420"
            strokeWidth="3.5"
          />
          <circle
            cx="201"
            cy="61"
            r="15"
            fill="#F7C942"
            stroke="#2E2420"
            strokeWidth="2.6"
          />
        </g>

        {/* === 轻松熊圆润微宽梨形头部（严格对齐 San-X 五官比例） === */}
        <g>
          <path
            d="M 140,34 C 194,34 221,67 221,108 C 221,143 193,162 140,162 C 87,162 59,143 59,108 C 59,67 86,34 140,34 Z"
            fill="#9D6538"
            stroke="#2E2420"
            strokeWidth="3.6"
            strokeLinejoin="round"
          />
          {/* 头顶暖光层与下颌轻网点 */}
          <path
            d="M 92,48 C 115,38 165,38 188,48 C 170,43 110,43 92,48 Z"
            fill="#B57A4A"
            fillOpacity="0.65"
          />
          <path
            d="M 65,122 C 74,150 105,160 140,160 C 175,160 206,150 215,122 C 196,146 168,153 140,153 C 112,153 84,146 65,122 Z"
            fill="url(#halftone-ink)"
          />

          {/* 淡樱粉脸颊腮红 */}
          <ellipse
            cx="82"
            cy="121"
            rx="12"
            ry="7.5"
            fill="#F2B8B5"
            fillOpacity={happyEyes ? 0.85 : 0.42}
          />
          <ellipse
            cx="198"
            cy="121"
            rx="12"
            ry="7.5"
            fill="#F2B8B5"
            fillOpacity={happyEyes ? 0.85 : 0.42}
          />

          {/* 圆黑豆眼（拉丝回弹/拉链害羞时亮起漫画星星高光） */}
          <g>
            <circle cx="99" cy="105" r="7.4" fill="#231915" />
            <circle cx="181" cy="105" r="7.4" fill="#231915" />
            {happyEyes ? (
              <>
                {/* 星星眼闪光 */}
                <path
                  d="M 99,99.2 L 100.6,103.4 L 104.8,105 L 100.6,106.6 L 99,110.8 L 97.4,106.6 L 93.2,105 L 97.4,103.4 Z"
                  fill="#FFF9DC"
                />
                <circle cx="102.5" cy="101.5" r="1.5" fill="#FFFFFF" />
                <path
                  d="M 181,99.2 L 182.6,103.4 L 186.8,105 L 182.6,106.6 L 181,110.8 L 179.4,106.6 L 175.2,105 L 179.4,103.4 Z"
                  fill="#FFF9DC"
                />
                <circle cx="184.5" cy="101.5" r="1.5" fill="#FFFFFF" />
              </>
            ) : (
              <>
                <circle cx="96.8" cy="102.8" r="1.9" fill="#FFFFFF" fillOpacity="0.7" />
                <circle cx="178.8" cy="102.8" r="1.9" fill="#FFFFFF" fillOpacity="0.7" />
              </>
            )}
          </g>

          {/* 纯白横椭圆嘴套 + 小巧深棕圆鼻 + 「人」字嘴（100% San-X 原作比例） */}
          <g>
            <ellipse
              cx="140"
              cy="116"
              rx="23.5"
              ry="17"
              fill="#FFFFFF"
              stroke="#2E2420"
              strokeWidth="2.8"
            />
            {/* 深棕小圆鼻 */}
            <ellipse cx="140" cy="109.5" rx="5.6" ry="4.5" fill="#2E2420" />
            {/* 「人」字嘴 */}
            <path
              d="M 140,112.5 L 130.5,123 M 140,112.5 L 149.5,123"
              fill="none"
              stroke="#2E2420"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* === 左右小短手捧烤年糕 === */}
        <g>
          {/* 左小熊掌 */}
          <path
            d="M 83,168 C 72,182 88,206 112,202 C 118,200 120,188 110,181 Z"
            fill="#9D6538"
            stroke="#2E2420"
            strokeWidth="3.3"
            strokeLinejoin="round"
          />
          <circle cx="106" cy="192" r="4.5" fill="#F7C942" opacity="0.85" />

          {/* 右小熊掌 */}
          <path
            d="M 197,168 C 208,182 192,206 168,202 C 162,200 160,188 170,181 Z"
            fill="#9D6538"
            stroke="#2E2420"
            strokeWidth="3.3"
            strokeLinejoin="round"
          />
          <circle cx="174" cy="192" r="4.5" fill="#F7C942" opacity="0.85" />
        </g>

        {/* === 可拖拽弹性拉丝烤年糕（焼き餅） === */}
        <g
          onPointerDown={handleMochiPointerDown}
          onPointerMove={handleMochiPointerMove}
          onPointerUp={handleMochiPointerUp}
          onPointerCancel={handleMochiPointerUp}
          className="cursor-grab active:cursor-grabbing"
        >
          {/* 底部海苔与年糕底座 */}
          <rect
            x="116"
            y="194"
            width="52"
            height="24"
            rx="9"
            fill="#FFFDF5"
            stroke="#2E2420"
            strokeWidth="2.8"
          />
          {/* 烤年糕包裹的海苔片 */}
          <rect
            x="129"
            y="198"
            width="26"
            height="20"
            rx="2"
            fill="#323B2F"
            stroke="#2E2420"
            strokeWidth="2.2"
          />

          {/* 动态二次贝塞尔糯米拉丝 */}
          {stretchLen > 3 && (
            <g>
              <path
                d={`M ${baseX - 16},${baseY} Q ${midX - waist * 0.45},${midY} ${pullX - 15},${pullY} L ${pullX + 15},${pullY} Q ${midX + waist * 0.45},${midY} ${baseX + 16},${baseY} Z`}
                fill="#FFFDF7"
                stroke="#2E2420"
                strokeWidth="2.3"
                strokeLinejoin="round"
              />
              {/* 糯米丝内部拉丝纹理 */}
              <path
                d={`M ${baseX - 5},${baseY} Q ${midX},${midY} ${pullX - 4},${pullY}`}
                fill="none"
                stroke="#E5D7BE"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* 顶部鼓起焦香烤年糕块（按住拖拽目标） */}
          <g
            transform={`translate(${dragOffset.x}, ${dragOffset.y})`}
            style={{
              transition: isDragging
                ? 'none'
                : 'transform 0.48s cubic-bezier(0.22, 1.55, 0.36, 1)',
            }}
          >
            {/* 扩大透明触控热区方便手机手指按住拖拽 */}
            <circle cx={baseX} cy={baseY - 4} r="32" fill="transparent" />
            <ellipse
              cx={baseX}
              cy={baseY - 4}
              rx="23"
              ry="13.5"
              fill="#FFFBF0"
              stroke="#2E2420"
              strokeWidth="2.8"
            />
            {/* 焦糖酱油烤斑 */}
            <ellipse cx={baseX - 6} cy={baseY - 6} rx="8.5" ry="5" fill="#DF9B52" opacity="0.82" />
            <ellipse cx={baseX + 8} cy={baseY - 3} rx="6" ry="3.8" fill="#C97E38" opacity="0.75" />
          </g>
        </g>
      </svg>
    </div>
  );
};

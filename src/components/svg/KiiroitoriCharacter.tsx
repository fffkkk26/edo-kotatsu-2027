import React from 'react';

interface KiiroitoriCharacterProps {
  angryPuff: boolean;
  frizzyHair: boolean;
  holdingOmikuji?: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * San-X 鼻孔鸡 (Kiiroitori / 小黄鸡) 可交互 2D 彩漫 SVG 组件
 * 严格还原附带原作单人参考图：
 * - 圆滚滚鹅黄色(#F9CD3E)胖球身材 + 粗润深墨棕(#2E2420)漫画线
 * - 头顶两根翘起的小呆毛（Justaway 爆炸时炸翘弹跳）
 * - 小黑豆眼 + 微翘淡橙色厚嘴唇(#F49B2E) + 极具辨识度的两个深棕椭圆大鼻孔
 * - 系着新年红白扭结头巾、拿竹制小扫把；点击气鼓鼓跺脚，大鼻孔喷出两股漫画小白气
 */
export const KiiroitoriCharacter: React.FC<KiiroitoriCharacterProps> = ({
  angryPuff,
  frizzyHair,
  holdingOmikuji = false,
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
      className={`relative cursor-pointer select-none transition-transform hover:scale-[1.03] active:scale-95 ${
        angryPuff ? 'animate-stomp' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 190 190"
        className="h-full w-full overflow-visible drop-shadow-[2px_3px_0_rgba(46,36,32,0.14)]"
      >
        {/* === 幕二配件：斜靠在翅膀旁的新年大扫除迷你竹扫把 === */}
        {!holdingOmikuji && (
          <g transform="translate(138, 66) rotate(14)">
            {/* 竹柄 */}
            <rect
              x="10"
              y="0"
              width="5.5"
              height="68"
              rx="2.5"
              fill="#C79C5E"
              stroke="#2E2420"
              strokeWidth="2.4"
            />
            {/* 扫把草穗 */}
            <path
              d="M 4,62 L 22,62 L 29,94 C 20,97 6,97 -3,94 Z"
              fill="#E5BE6B"
              stroke="#2E2420"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 红绳扎口 */}
            <rect
              x="3.5"
              y="65"
              width="19"
              height="5"
              rx="2"
              fill="#D95843"
              stroke="#2E2420"
              strokeWidth="1.8"
            />
            <path
              d="M 6,78 L 4,91 M 13,77 L 13,92 M 20,78 L 22,91"
              stroke="#2E2420"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* === 头顶标志性两根小呆毛（支持被 Justaway 炸翘） === */}
        {frizzyHair ? (
          <g>
            {/* 炸毛闪电状蓬松呆毛 */}
            <path
              d="M 88,46 L 76,34 L 81,27 L 69,16"
              fill="none"
              stroke="#2E2420"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 94,46 L 106,33 L 101,26 L 114,15"
              fill="none"
              stroke="#2E2420"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 91,44 L 91,18"
              fill="none"
              stroke="#2E2420"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g>
            <path
              d="M 89,47 Q 83,32 77,28"
              fill="none"
              stroke="#2E2420"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
            <path
              d="M 92,47 Q 99,31 105,28"
              fill="none"
              stroke="#2E2420"
              strokeWidth="4.4"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* === 圆滚滚鹅黄色胖球身体（严格对照参考图高宽比与侧翼弧线） === */}
        <g>
          {/* 左右小翅膀 */}
          <path
            d="M 38,104 C 21,111 21,130 39,134"
            fill="#F9CD3E"
            stroke="#2E2420"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path
            d="M 144,104 C 161,111 161,130 143,134"
            fill="#F9CD3E"
            stroke="#2E2420"
            strokeWidth="3.8"
            strokeLinecap="round"
          />

          {/* 胖球主轮廓 */}
          <path
            d="M 91,46 C 130,46 148,75 148,115 C 148,145 127,160 91,160 C 55,160 34,145 34,115 C 34,75 52,46 91,46 Z"
            fill="#F9CD3E"
            stroke="#2E2420"
            strokeWidth="4"
            strokeLinejoin="round"
          />

          {/* 底部轻透漫画网点立体感 */}
          <path
            d="M 41,126 C 48,148 68,158 91,158 C 114,158 134,148 141,126 C 126,145 109,151 91,151 C 73,151 56,145 41,126 Z"
            fill="url(#halftone-ink)"
          />
        </g>

        {/* === 新年红白扭结头巾（鉢巻） === */}
        <g>
          <path
            d="M 46,72 Q 91,62 136,72 L 139,80 Q 91,70 43,80 Z"
            fill="#FFFDF8"
            stroke="#2E2420"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* 红白斜纹缠绕 */}
          <path
            d="M 55,70 L 65,78 M 75,67 L 85,75 M 97,67 L 107,75 M 118,69 L 128,77"
            stroke="#D95843"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* 额侧小扭结 */}
          <circle
            cx="134"
            cy="75"
            r="5.2"
            fill="#D95843"
            stroke="#2E2420"
            strokeWidth="2.2"
          />
        </g>

        {/* === 宽距小黑豆眼 & 吐槽生气眉 === */}
        <g>
          <circle cx="60" cy="98" r="5" fill="#2E2420" />
          <circle cx="122" cy="98" r="5" fill="#2E2420" />
          {angryPuff && (
            <>
              <line
                x1="53"
                y1="88"
                x2="66"
                y2="92"
                stroke="#2E2420"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="129"
                y1="88"
                x2="116"
                y2="92"
                stroke="#2E2420"
                strokeWidth="3"
                strokeLinecap="round"
              />
              {/* 漫画十字青筋符号 */}
              <path
                d="M 122,55 Q 126,59 122,63 M 129,55 Q 125,59 129,63 M 120,57 Q 125,60 131,57"
                fill="none"
                stroke="#D95843"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </>
          )}
        </g>

        {/* === 灵魂核心：淡橙厚嘴唇 + 两个醒目深棕椭圆大鼻孔 === */}
        <g>
          {/* 下唇微张 */}
          <path
            d="M 78,108 C 78,123 104,123 104,108 Z"
            fill="#F49B2E"
            stroke="#2E2420"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* 嘴巴内部小舌色 */}
          <path
            d="M 83,110 C 83,117 99,117 99,110 Z"
            fill="#DF6B35"
          />

          {/* 上嘴唇丰满椭圆（覆盖在上层） */}
          <ellipse
            cx="91"
            cy="103"
            rx="16.5"
            ry="11"
            fill="#F5A133"
            stroke="#2E2420"
            strokeWidth="3.6"
          />

          {/* 两个极具辨识度的深棕竖椭圆大鼻孔 */}
          <ellipse cx="85.5" cy="101.5" rx="2.7" ry="4" fill="#2E2420" />
          <ellipse cx="96.5" cy="101.5" rx="2.7" ry="4" fill="#2E2420" />
        </g>

        {/* === 底部三趾小爪脚（严格还原参考图坐姿前伸爪） === */}
        <g stroke="#2E2420" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round">
          {/* 左脚 */}
          <path d="M 72,155 L 72,165 M 72,159 L 64,163 M 72,159 L 79,164" />
          {/* 右脚 */}
          <path d="M 110,155 L 110,165 M 110,159 L 103,164 M 110,159 L 118,163" />
        </g>

        {/* === 点击生气吐槽时：双鼻孔喷出两股漫画小白气 === */}
        {angryPuff && (
          <g className="animate-manga-pop">
            {/* 左鼻孔喷白气 */}
            <path
              d="M 83,104 L 56,116 C 48,112 40,118 43,126 C 37,131 44,140 53,136 C 58,141 67,135 64,127 Z"
              fill="#FFFDF8"
              stroke="#2E2420"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            {/* 右鼻孔喷白气 */}
            <path
              d="M 99,104 L 126,116 C 134,112 142,118 139,126 C 145,131 138,140 129,136 C 124,141 115,135 118,127 Z"
              fill="#FFFDF8"
              stroke="#2E2420"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
};

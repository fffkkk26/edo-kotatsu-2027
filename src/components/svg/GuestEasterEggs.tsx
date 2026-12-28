import React from 'react';

interface JustawayProps {
  ticking: boolean;
  popping: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * 暖桌橘子筐里的 Justaway（杰士塔威）+ 蜜柑果篮
 * 点击滴答摇晃后「砰!!」地炸出一朵无害迷你漫画烟花与冬梅花瓣
 */
export const MikanJustawayBasket: React.FC<JustawayProps> = ({
  ticking,
  popping,
  onClick,
  className = '',
}) => {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      aria-label="蜜柑竹筐与杰士塔威"
      className={`relative cursor-pointer select-none transition-transform hover:scale-105 active:scale-95 ${className}`}
    >
      <svg viewBox="0 0 150 145" className="h-full w-full overflow-visible">
        {/* 无害迷你漫画花瓣礼花爆散层 */}
        {popping && (
          <g className="animate-manga-pop">
            {/* 漫画放射短线 */}
            <path
              d="M 75,38 L 42,10 M 75,38 L 75,2 M 75,38 L 108,10 M 75,38 L 122,34 M 75,38 L 28,34"
              stroke="#F6B06C"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="6 4"
            />
            {/* 飞舞淡樱粉梅花瓣与金星 */}
            <circle cx="44" cy="14" r="5" fill="#F2B8B5" stroke="#2E2420" strokeWidth="1.6" />
            <circle cx="106" cy="12" r="4.5" fill="#FFE4B5" stroke="#2E2420" strokeWidth="1.6" />
            <circle cx="75" cy="6" r="5.2" fill="#D95843" stroke="#2E2420" strokeWidth="1.6" />
            <circle cx="29" cy="36" r="4" fill="#FFE4B5" stroke="#2E2420" strokeWidth="1.5" />
            <circle cx="121" cy="35" r="4.5" fill="#F2B8B5" stroke="#2E2420" strokeWidth="1.5" />
          </g>
        )}

        {/* 后层蜜柑 */}
        <circle cx="46" cy="92" r="17" fill="#F59331" stroke="#2E2420" strokeWidth="2.5" />
        <circle cx="105" cy="93" r="16" fill="#F28827" stroke="#2E2420" strokeWidth="2.5" />

        {/* === Justaway（杰士塔威：呆滞死鱼眼 + 红白条纹圆筒身 + 细木棍手） === */}
        <g className={ticking ? 'animate-justaway' : ''}>
          {/* 细木棍小手 */}
          <line
            x1="60"
            y1="74"
            x2="45"
            y2="64"
            stroke="#C59B6D"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <line
            x1="92"
            y1="74"
            x2="107"
            y2="64"
            stroke="#C59B6D"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* 红白圆筒木身 */}
          <rect
            x="61"
            y="58"
            width="30"
            height="46"
            rx="4"
            fill="#DC533E"
            stroke="#2E2420"
            strokeWidth="2.6"
          />
          {/* 中部米白横条纹 */}
          <rect
            x="61"
            y="71"
            width="30"
            height="11"
            fill="#FCF6E8"
            stroke="#2E2420"
            strokeWidth="2.2"
          />

          {/* 圆木脑袋 */}
          <circle
            cx="76"
            cy="46"
            r="14.5"
            fill="#E5C193"
            stroke="#2E2420"
            strokeWidth="2.6"
          />
          {/* 标志性呆滞死鱼眼 */}
          <circle cx="70.5" cy="45" r="3.4" fill="#FFFFFF" stroke="#2E2420" strokeWidth="1.8" />
          <circle cx="70.5" cy="45" r="1.1" fill="#2E2420" />
          <circle cx="81.5" cy="45" r="3.4" fill="#FFFFFF" stroke="#2E2420" strokeWidth="1.8" />
          <circle cx="81.5" cy="45" r="1.1" fill="#2E2420" />
          {/* 平直小呆嘴 */}
          <line x1="74" y1="52" x2="78" y2="52" stroke="#2E2420" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* 前层饱满蜜柑（带绿叶） */}
        <g>
          <circle cx="58" cy="101" r="17" fill="#F79E38" stroke="#2E2420" strokeWidth="2.5" />
          <ellipse cx="58" cy="86" rx="5" ry="2.5" fill="#82A37E" stroke="#2E2420" strokeWidth="1.6" />
          <circle cx="92" cy="102" r="16.5" fill="#F5912F" stroke="#2E2420" strokeWidth="2.5" />
          <ellipse cx="94" cy="87" rx="4.5" ry="2.3" fill="#82A37E" stroke="#2E2420" strokeWidth="1.6" />
        </g>

        {/* 竹编果篮 */}
        <path
          d="M 24,99 L 126,99 L 116,130 C 114,134 36,134 34,130 Z"
          fill="#D4A96A"
          stroke="#2E2420"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* 竹编交叉纹理 */}
        <path
          d="M 38,100 L 46,131 M 58,100 L 64,132 M 78,100 L 78,132 M 98,100 L 93,132 M 114,100 L 107,131 M 28,114 L 122,114"
          stroke="#2E2420"
          strokeOpacity="0.45"
          strokeWidth="1.8"
        />
      </svg>
    </div>
  );
};

interface ElizabethWindowProps {
  signText: string | null;
  onClick: () => void;
  className?: string;
}

/**
 * 窗台边偷偷露头的伊丽莎白（白布圆顶脑袋 + 黄鸭嘴 + 举起专属夸奖木牌）
 */
export const WindowElizabeth: React.FC<ElizabethWindowProps> = ({
  signText,
  onClick,
  className = '',
}) => {
  const active = Boolean(signText);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      aria-label="窗边偷看的伊丽莎白"
      title="点一点窗边偷看的伊丽莎白"
      className={`group relative cursor-pointer select-none ${className}`}
    >
      {/* 举起的专属夸奖白色木牌 */}
      {signText && (
        <div className="animate-manga-pop pointer-events-none absolute -top-[74px] left-1/2 z-30 w-[168px] -translate-x-1/2 sm:w-[190px]">
          <div className="rounded-md border-[2.4px] border-[#2E2420] bg-[#FFFDF9] px-2.5 py-2 text-center shadow-[3px_3px_0_rgba(46,36,32,0.22)]">
            <div className="mb-0.5 text-[10px] font-bold tracking-widest text-[#D95843]">
              ✦ 伊丽莎白举牌 ✦
            </div>
            <p className="font-serif text-[12px] font-bold leading-snug text-[#2E2420] sm:text-[12.5px]">
              「{signText}」
            </p>
          </div>
          {/* 木牌短木柄 */}
          <div className="mx-auto h-3.5 w-2 border-x-[2px] border-[#2E2420] bg-[#E8CFA6]" />
        </div>
      )}

      <svg
        viewBox="0 0 110 90"
        className={`h-full w-full overflow-visible transition-transform duration-300 ${
          active ? '-translate-y-2' : 'translate-y-1.5 group-hover:translate-y-0'
        }`}
      >
        {/* 白布圆顶身体 */}
        <path
          d="M 22,88 C 22,42 34,22 55,22 C 76,22 88,42 88,88 Z"
          fill="#FFFDF9"
          stroke="#2E2420"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* 标志性三根上睫毛 + 大圆呆萌眼 */}
        <g>
          <circle cx="43" cy="46" r="6.2" fill="#FFFFFF" stroke="#2E2420" strokeWidth="2.3" />
          <circle cx="43.5" cy="46.5" r="2.2" fill="#2E2420" />
          <path d="M 39,38 L 37,34 M 43,37 L 43,33 M 47,38 L 49,34" stroke="#2E2420" strokeWidth="1.8" strokeLinecap="round" />

          <circle cx="67" cy="46" r="6.2" fill="#FFFFFF" stroke="#2E2420" strokeWidth="2.3" />
          <circle cx="66.5" cy="46.5" r="2.2" fill="#2E2420" />
          <path d="M 63,38 L 61,34 M 67,37 L 67,33 M 71,38 L 73,34" stroke="#2E2420" strokeWidth="1.8" strokeLinecap="round" />
        </g>

        {/* 明黄色扁宽鸭嘴 */}
        <ellipse
          cx="55"
          cy="61"
          rx="18"
          ry="8.5"
          fill="#F7C738"
          stroke="#2E2420"
          strokeWidth="2.5"
        />
        <path
          d="M 38,61 Q 55,65 72,61"
          fill="none"
          stroke="#2E2420"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* 扒在窗台上的白色小圆手 */}
        <ellipse cx="26" cy="83" rx="7.5" ry="5.5" fill="#FFFDF9" stroke="#2E2420" strokeWidth="2.4" />
        <ellipse cx="84" cy="83" rx="7.5" ry="5.5" fill="#FFFDF9" stroke="#2E2420" strokeWidth="2.4" />
      </svg>
    </div>
  );
};

/**
 * 补充参考图彩蛋摆件：三色花见团子碟 & 印有鼻孔鸡图案的白瓷绿茶汤吞杯
 */
export const TeaAndDangoSet: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg viewBox="0 0 140 80" className={`overflow-visible ${className}`}>
      {/* 木质小茶托碟 + 三色花见团子（严格对照参考图：淡樱粉、纯白、抹茶绿） */}
      <g transform="translate(4, 30)">
        <ellipse
          cx="44"
          cy="36"
          rx="40"
          ry="11"
          fill="#E5C899"
          stroke="#2E2420"
          strokeWidth="2.4"
        />
        {/* 竹签 */}
        <line
          x1="8"
          y1="38"
          x2="76"
          y2="20"
          stroke="#A87F4C"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* 抹茶绿团子 */}
        <circle cx="29" cy="32" r="10.5" fill="#82A37E" stroke="#2E2420" strokeWidth="2.4" />
        {/* 纯白糯米团子 */}
        <circle cx="47" cy="27" r="10.5" fill="#FFFDF8" stroke="#2E2420" strokeWidth="2.4" />
        {/* 淡樱粉团子 */}
        <circle cx="65" cy="22" r="10.5" fill="#F2B8B5" stroke="#2E2420" strokeWidth="2.4" />
      </g>

      {/* 参考图同款「キイロイトリ湯のみ」白瓷鼻孔鸡绿茶杯 */}
      <g transform="translate(92, 16)">
        {/* 茶杯热气 */}
        <path
          d="M 21,6 Q 17,-2 22,-9"
          fill="none"
          stroke="#FFFDF8"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="animate-steam-1"
        />
        {/* 草编杯垫 */}
        <ellipse
          cx="22"
          cy="50"
          rx="20"
          ry="6.5"
          fill="#9F7E54"
          stroke="#2E2420"
          strokeWidth="2.2"
        />
        {/* 圆润白瓷杯身 */}
        <path
          d="M 7,18 L 37,18 C 41,28 41,45 34,49 C 28,52 16,52 10,49 C 3,45 3,28 7,18 Z"
          fill="#F9FBFC"
          stroke="#2E2420"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* 抹茶汤色 */}
        <ellipse
          cx="22"
          cy="19"
          rx="14"
          ry="4.2"
          fill="#82A37E"
          stroke="#2E2420"
          strokeWidth="1.8"
        />
        {/* 杯身蓝釉鼻孔鸡印花（还原リラックマ茶屋参考图！） */}
        <circle cx="14" cy="34" r="1.7" fill="#9BBAD8" />
        <circle cx="30" cy="34" r="1.7" fill="#9BBAD8" />
        <ellipse cx="22" cy="36" rx="5" ry="3.4" fill="#9BBAD8" />
        <circle cx="20.5" cy="35.5" r="0.8" fill="#F9FBFC" />
        <circle cx="23.5" cy="35.5" r="0.8" fill="#F9FBFC" />
      </g>
    </svg>
  );
};

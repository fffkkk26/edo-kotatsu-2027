import React from 'react';

export type KatsuraMood = 'calm' | 'signCutIn' | 'starryLove';

interface KatsuraCharacterProps {
  mood: KatsuraMood;
  signText: string;
  onClick: () => void;
  className?: string;
}

/**
 * 《银魂》桂小太郎 可交互 2D 日系彩漫 SVG 组件
 * 严格还原附带原作设定图：
 * - 顺滑乌黑中分长直发 + 两侧贴颊垂胸长鬓发 + 日漫锯齿状发丝高光带
 * - 细长眉、沉静狭长深棕眼眸、鼻子微影与下唇短线（原作神韵）
 * - 纯白内领襦袢 + 深蓝和服(#385A8F) + 浅青灰宽袖羽织(#CFD8E3)
 * - 常规态捧跨年荞麦面（热气袅袅）；三连击高光举木牌「不是假发，是桂！」；联动轻松熊冒星星眼与爱心
 */
export const KatsuraCharacter: React.FC<KatsuraCharacterProps> = ({
  mood,
  signText,
  onClick,
  className = '',
}) => {
  const isSign = mood === 'signCutIn';
  const isStarry = mood === 'starryLove';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      aria-label="桂小太郎"
      className={`group relative cursor-pointer select-none transition-transform duration-200 hover:scale-[1.015] active:scale-[0.985] ${className}`}
    >
      <svg
        viewBox="0 0 290 295"
        className="h-full w-full overflow-visible drop-shadow-[2px_4px_0_rgba(46,36,32,0.12)]"
      >
        {/* === 后背顺滑乌黑长直发 === */}
        <g className={isSign ? 'animate-hair-billow' : ''}>
          <path
            d="M 88,68 C 80,126 70,192 60,256 L 230,256 C 220,192 210,126 202,68 Z"
            fill="#1D1F24"
            stroke="#2E2420"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* 后发分缕线条 */}
          <path
            d="M 78,168 L 69,248 M 212,168 L 221,248"
            stroke="#2E2420"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        {/* === 躯干服饰：深蓝和服 + 白色内领 + 浅青灰羽织 === */}
        <g>
          {/* 浅青灰羽织主体外轮廓（严格还原设定图宽肩垂袖） */}
          <path
            d="M 96,162 L 54,186 C 42,194 34,230 32,276 L 258,276 C 256,230 248,194 236,186 L 194,162 Z"
            fill="#CFD8E3"
            stroke="#2E2420"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* 羽织暗部衣褶 + 轻透漫画网点 */}
          <path
            d="M 54,186 C 46,210 42,242 40,276 L 76,276 L 88,205 Z"
            fill="#B7C4D3"
          />
          <path
            d="M 236,186 C 244,210 248,242 250,276 L 214,276 L 202,205 Z"
            fill="#B7C4D3"
          />
          <path
            d="M 54,186 C 46,210 42,242 40,276 L 76,276 L 88,205 Z"
            fill="url(#halftone-ink)"
          />

          {/* 中央深蓝和服前襟（右衽：左搭右 V 字交领） */}
          <path
            d="M 107,160 L 183,160 L 190,276 L 100,276 Z"
            fill="#385A8F"
            stroke="#2E2420"
            strokeWidth="2.8"
          />
          {/* 和服网点质感 */}
          <path d="M 107,160 L 183,160 L 190,276 L 100,276 Z" fill="url(#halftone-indigo)" />

          {/* 脖颈与锁骨肤色 */}
          <path
            d="M 124,142 L 166,142 L 164,186 L 145,204 L 126,186 Z"
            fill="#FBE5D2"
            stroke="#2E2420"
            strokeWidth="2.6"
          />
          {/* 下巴投在脖颈上的原作三角形阴影 */}
          <path d="M 126,147 Q 145,166 164,147 L 162,158 Q 145,172 128,158 Z" fill="#E5C3A8" />

          {/* 白色内领襦袢（严格右衽交叠） */}
          <path
            d="M 121,154 L 145,202 L 152,193 L 127,148 Z"
            fill="#FFFFFF"
            stroke="#2E2420"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M 169,154 L 145,202 L 139,211 L 174,160 Z"
            fill="#F4F7FA"
            stroke="#2E2420"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* 深蓝和服外层交领边 */}
          <path
            d="M 114,158 L 145,216 L 154,205 L 121,154 Z"
            fill="#2E4C7D"
            stroke="#2E2420"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M 176,158 L 134,234 L 145,236 L 183,162 Z"
            fill="#385A8F"
            stroke="#2E2420"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* 土黄腰带（角带）微露 */}
          <rect
            x="112"
            y="254"
            width="66"
            height="16"
            fill="#C99A4E"
            stroke="#2E2420"
            strokeWidth="2.4"
          />

          {/* 浅青灰羽织两侧竖直翻领带（设定图核心标志） */}
          <path
            d="M 102,160 L 113,158 L 107,276 L 94,276 Z"
            fill="#DCE3EC"
            stroke="#2E2420"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M 188,160 L 177,158 L 183,276 L 196,276 Z"
            fill="#DCE3EC"
            stroke="#2E2420"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          {/* 羽织衣袖折线细节 */}
          <path
            d="M 68,215 Q 80,232 76,264 M 222,215 Q 210,232 214,264"
            fill="none"
            stroke="#2E2420"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>

        {/* === 头部与五官（严格对照设定图清俊轮廓与比例） === */}
        <g>
          {/* 双耳 */}
          <path
            d="M 101,102 C 95,102 95,121 103,124"
            fill="#FBE5D2"
            stroke="#2E2420"
            strokeWidth="2.4"
          />
          <path
            d="M 189,102 C 195,102 195,121 187,124"
            fill="#FBE5D2"
            stroke="#2E2420"
            strokeWidth="2.4"
          />

          {/* 脸部轮廓（修长清冷青年下颌线） */}
          <path
            d="M 102,74 C 102,108 105,131 120,146 C 131,157 139,161 145,161 C 151,161 159,157 170,146 C 185,131 188,108 188,74 Z"
            fill="#FBE5D2"
            stroke="#2E2420"
            strokeWidth="2.9"
            strokeLinejoin="round"
          />

          {/* 脸侧发丝轻阴影 */}
          <path
            d="M 104,92 C 105,118 110,136 122,148 C 113,134 109,116 109,92 Z"
            fill="#ECCBB2"
          />

          {/* 眉毛（细长沉静眉；联动星星眼时微扬） */}
          {isStarry ? (
            <>
              <path
                d="M 112,96 Q 124,91 135,96"
                fill="none"
                stroke="#2E2420"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <path
                d="M 155,96 Q 166,91 178,96"
                fill="none"
                stroke="#2E2420"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <path
                d="M 111,98 Q 124,96 136,100"
                fill="none"
                stroke="#2E2420"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M 154,100 Q 166,96 179,98"
                fill="none"
                stroke="#2E2420"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </>
          )}

          {/* 眼眸（常规沉静狭长琥珀棕眼 vs 联动星星眼） */}
          {isStarry ? (
            <g>
              {/* 左星星眼 */}
              <ellipse
                cx="124"
                cy="110"
                rx="11"
                ry="8.5"
                fill="#FFFFFF"
                stroke="#2E2420"
                strokeWidth="2.5"
              />
              <circle cx="124" cy="110" r="6.8" fill="#5A3D2B" />
              <path
                d="M 124,104 L 125.8,108.2 L 130,110 L 125.8,111.8 L 124,116 L 122.2,111.8 L 118,110 L 122.2,108.2 Z"
                fill="#FFE49E"
              />
              <circle cx="119.5" cy="106.5" r="1.6" fill="#FFFFFF" />

              {/* 右星星眼 */}
              <ellipse
                cx="166"
                cy="110"
                rx="11"
                ry="8.5"
                fill="#FFFFFF"
                stroke="#2E2420"
                strokeWidth="2.5"
              />
              <circle cx="166" cy="110" r="6.8" fill="#5A3D2B" />
              <path
                d="M 166,104 L 167.8,108.2 L 172,110 L 167.8,111.8 L 166,116 L 164.2,111.8 L 160,110 L 164.2,108.2 Z"
                fill="#FFE49E"
              />
              <circle cx="161.5" cy="106.5" r="1.6" fill="#FFFFFF" />

              {/* 反差萌淡樱粉漫画腮红斜线 */}
              <ellipse cx="113" cy="124" rx="8" ry="4.2" fill="#F2B8B5" fillOpacity="0.65" />
              <ellipse cx="177" cy="124" rx="8" ry="4.2" fill="#F2B8B5" fillOpacity="0.65" />
              <path
                d="M 109,125 L 112,122 M 113,126 L 116,123 M 174,126 L 177,123 M 178,125 L 181,122"
                stroke="#D95843"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </g>
          ) : (
            <g>
              {/* 左眼：原作标志性平直清冷眼型 */}
              <path
                d="M 112,108 Q 124,104 135,109 Q 125,114 113,111 Z"
                fill="#FFFFFF"
              />
              <circle cx="124.5" cy="108.5" r="4.7" fill="#593E2E" />
              <circle cx="124.5" cy="108.5" r="2.2" fill="#211815" />
              <circle cx="122.8" cy="107" r="1.3" fill="#FFFFFF" />
              <path
                d="M 111,108.5 Q 123,103.5 135.5,108.8"
                fill="none"
                stroke="#2E2420"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M 115,112.5 Q 124,114 133,112"
                fill="none"
                stroke="#2E2420"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              {/* 右眼 */}
              <path
                d="M 155,109 Q 166,104 178,108 Q 177,111 165,114 Z"
                fill="#FFFFFF"
              />
              <circle cx="165.5" cy="108.5" r="4.7" fill="#593E2E" />
              <circle cx="165.5" cy="108.5" r="2.2" fill="#211815" />
              <circle cx="163.8" cy="107" r="1.3" fill="#FFFFFF" />
              <path
                d="M 154.5,108.8 Q 167,103.5 179,108.5"
                fill="none"
                stroke="#2E2420"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M 157,112 Q 166,114 175,112.5"
                fill="none"
                stroke="#2E2420"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* 鼻梁清隽微影 */}
          <path d="M 145,117 L 143,128 L 146.5,129.5" fill="none" stroke="#2E2420" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 145,119 L 147.5,129 L 145,129.5 Z" fill="#E4BEA2" />

          {/* 嘴唇（还原设定图沉静薄唇 + 下方标志性短墨线） */}
          {isSign ? (
            <path
              d="M 136,142 Q 145,139 154,142"
              fill="none"
              stroke="#2E2420"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          ) : isStarry ? (
            <path
              d="M 137,141 Q 145,147 153,141"
              fill="none"
              stroke="#2E2420"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          ) : (
            <>
              <path
                d="M 136,142 Q 145,141 154,142"
                fill="none"
                stroke="#2E2420"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                d="M 142,146.5 Q 145,147.2 148,146.5"
                fill="none"
                stroke="#2E2420"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </>
          )}

          {/* === 头顶中分刘海 + 两侧标志性垂胸长鬓发 === */}
          <g className={isSign ? 'animate-hair-billow' : ''}>
            {/* 头顶发冠与碎刘海（严格对照设定图前额参差尖尾刘海） */}
            <path
              d="M 92,84 C 92,42 118,26 145,26 C 172,26 198,42 198,84 L 191,105 L 185,84 L 178,105 L 170,83 L 161,107 L 154,84 L 147,108 L 143,83 L 136,107 L 128,83 L 119,106 L 112,84 L 105,103 L 99,84 Z"
              fill="#1D1F24"
              stroke="#2E2420"
              strokeWidth="2.9"
              strokeLinejoin="round"
            />
            {/* 中分头顶发缝线 */}
            <path
              d="M 145,27 Q 144,39 145,48"
              stroke="#484E5C"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* 原作标志性锯齿形银灰头发高光带 */}
            <path
              d="M 103,64 L 114,58 L 120,66 L 133,57 L 141,65 L 150,57 L 158,65 L 171,57 L 178,66 L 187,60 L 183,68 L 175,63 L 169,71 L 157,62 L 150,70 L 141,62 L 132,70 L 120,63 L 113,71 Z"
              fill="#6A7282"
              fillOpacity="0.62"
            />

            {/* 左侧贴颊垂落长鬓发（设定图灵魂特征！） */}
            <path
              d="M 93,78 C 93,128 95,186 98,238 L 106,225 C 106,180 105,126 105,86 Z"
              fill="#1D1F24"
              stroke="#2E2420"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            {/* 右侧贴颊垂落长鬓发 */}
            <path
              d="M 197,78 C 197,128 195,186 192,238 L 184,225 C 184,180 185,126 185,86 Z"
              fill="#1D1F24"
              stroke="#2E2420"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* === 联动爱心气泡小角标 === */}
        {isStarry && (
          <g className="animate-manga-pop" transform="translate(204, 48)">
            <circle
              cx="22"
              cy="22"
              r="19"
              fill="#FFFDF8"
              stroke="#2E2420"
              strokeWidth="2.4"
            />
            <path
              d="M 22,31 C 22,31 11,23.5 11,16.5 C 11,13 14,10.5 17.2,10.5 C 19.6,10.5 21.2,12 22,13.6 C 22.8,12 24.4,10.5 26.8,10.5 C 30,10.5 33,13 33,16.5 C 33,23.5 22,31 22,31 Z"
              fill="#E56B6F"
              stroke="#2E2420"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* === 手部动作层：常规捧热气跨年荞麦面 vs 三连击举木牌「不是假发，是桂！」 === */}
        {isSign ? (
          <g className="animate-manga-pop">
            {/* 严肃高举的原作手写桧木牌 */}
            <g transform="translate(184, 24) rotate(3)">
              {/* 木牌握柄 */}
              <rect
                x="35"
                y="144"
                width="14"
                height="62"
                rx="3"
                fill="url(#wood-placard-grad)"
                stroke="#2E2420"
                strokeWidth="2.8"
              />
              {/* 木牌主体 */}
              <rect
                x="0"
                y="0"
                width="84"
                height="152"
                rx="5"
                fill="url(#wood-placard-grad)"
                stroke="#2E2420"
                strokeWidth="3.2"
              />
              {/* 木纹暗线 */}
              <line x1="12" y1="10" x2="12" y2="142" stroke="#D1B07D" strokeWidth="1.2" />
              <line x1="72" y1="14" x2="72" y2="138" stroke="#D1B07D" strokeWidth="1.2" />
              {/* 手写毛笔字（竖排原作感） */}
              <text
                x="42"
                y="26"
                textAnchor="middle"
                fill="#2E2420"
                fontSize="16"
                fontWeight="900"
                className="font-serif"
              >
                {signText.slice(0, 2)}
              </text>
              <text
                x="42"
                y="50"
                textAnchor="middle"
                fill="#2E2420"
                fontSize="16"
                fontWeight="900"
                className="font-serif"
              >
                {signText.slice(2, 5)}
              </text>
              <text
                x="42"
                y="84"
                textAnchor="middle"
                fill="#D95843"
                fontSize="21"
                fontWeight="900"
                className="font-serif"
              >
                是桂！
              </text>
              {/* 朱红小印记 */}
              <rect
                x="33"
                y="114"
                width="18"
                height="18"
                rx="2"
                fill="none"
                stroke="#D95843"
                strokeWidth="2"
              />
              <text
                x="42"
                y="128"
                textAnchor="middle"
                fill="#D95843"
                fontSize="12"
                fontWeight="800"
              >
                桂
              </text>

              {/* 握牌的右手 */}
              <ellipse
                cx="42"
                cy="172"
                rx="14"
                ry="11"
                fill="#FBE5D2"
                stroke="#2E2420"
                strokeWidth="2.6"
              />
            </g>
          </g>
        ) : (
          /* 常规态：双手捧着热气腾腾的跨年荞麦面（年越しそば） */
          <g transform="translate(88, 206)">
            {/* 袅袅漫画热气 */}
            <path
              d="M 42,10 Q 36,-2 44,-12 Q 51,-22 43,-32"
              fill="none"
              stroke="#FFFDF8"
              strokeWidth="3.2"
              strokeLinecap="round"
              className="animate-steam-1"
            />
            <path
              d="M 68,12 Q 75,0 67,-11 Q 60,-21 68,-30"
              fill="none"
              stroke="#FFFDF8"
              strokeWidth="2.8"
              strokeLinecap="round"
              className="animate-steam-2"
            />

            {/* 竹筷挑起一缕荞麦面 */}
            <line
              x1="68"
              y1="6"
              x2="115"
              y2="-8"
              stroke="#8B5A2B"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <line
              x1="68"
              y1="12"
              x2="116"
              y2="1"
              stroke="#6F451E"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* 挑起的荞麦面条 */}
            <path
              d="M 69,9 Q 66,22 68,32 M 73,9 Q 71,22 73,32 M 77,10 Q 76,22 77,32"
              fill="none"
              stroke="#D8C39E"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* 面碗内高汤、面条、鸣门卷鱼板与葱花 */}
            <ellipse
              cx="57"
              cy="33"
              rx="38"
              ry="12"
              fill="#C98A4B"
              stroke="#2E2420"
              strokeWidth="2.6"
            />
            {/* 红白鱼板 */}
            <ellipse
              cx="43"
              cy="33"
              rx="10"
              ry="5.5"
              fill="#FFFDF8"
              stroke="#D95843"
              strokeWidth="2.2"
            />
            <path
              d="M 40,33 Q 43,30 46,33 Q 43,36 41,34"
              fill="none"
              stroke="#D95843"
              strokeWidth="1.6"
            />
            {/* 翠绿葱花 */}
            <circle cx="62" cy="34" r="2.6" fill="#82A37E" />
            <circle cx="68" cy="32" r="2.3" fill="#6F946B" />
            <circle cx="55" cy="36" r="2.1" fill="#82A37E" />

            {/* 日式朱黑漆器面碗碗身 */}
            <path
              d="M 19,33 C 20,60 36,68 57,68 C 78,68 94,60 95,33 Z"
              fill="#B94635"
              stroke="#2E2420"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* 碗口金色纹饰带与碗底圈足 */}
            <path
              d="M 22,42 Q 57,49 92,42"
              fill="none"
              stroke="#F6B06C"
              strokeWidth="2.2"
            />
            <rect
              x="41"
              y="66"
              width="32"
              height="6"
              rx="2"
              fill="#2E2420"
            />

            {/* 托碗与执筷的左右手 */}
            <ellipse
              cx="20"
              cy="49"
              rx="11"
              ry="8.5"
              fill="#FBE5D2"
              stroke="#2E2420"
              strokeWidth="2.5"
            />
            <ellipse
              cx="101"
              cy="4"
              rx="11"
              ry="9"
              fill="#FBE5D2"
              stroke="#2E2420"
              strokeWidth="2.5"
            />
          </g>
        )}
      </svg>
    </div>
  );
};

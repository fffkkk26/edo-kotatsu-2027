import React from 'react';
import katsuraCalmUrl from '../../assets/art/katsura_calm.webp';
import katsuraSignUrl from '../../assets/art/katsura_sign.webp';
import katsuraStarryUrl from '../../assets/art/katsura_starry.webp';

export type KatsuraMood = 'calm' | 'signCutIn' | 'starryLove';

interface KatsuraCharacterProps {
  mood: KatsuraMood;
  signText: string;
  highlighted?: boolean;
  onClick: () => void;
  className?: string;
}

/**
 * 《银魂》桂小太郎 原著动画画风 2D 高清透明立绘可交互组件
 * - calm: 端着热气腾腾的跨年荞麦面
 * - signCutIn: 严肃高举桧木牌，精准叠印手写毛笔字「不是假发，是桂！」
 * - starryLove: 星星眼+粉腮红反差萌态，配漫画爱心角标
 */
export const KatsuraCharacter: React.FC<KatsuraCharacterProps> = ({
  mood,
  signText,
  highlighted = false,
  onClick,
  className = '',
}) => {
  const isSign = mood === 'signCutIn';
  const isStarry = mood === 'starryLove';

  const spriteSrc = isSign
    ? katsuraSignUrl
    : isStarry
      ? katsuraStarryUrl
      : katsuraCalmUrl;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      aria-label="桂小太郎"
      className={`group relative cursor-pointer select-none transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98] ${className}`}
    >
      {/* 引导呼吸暖光圈（当前剧情步聚焦时柔和提示） */}
      {highlighted && (
        <div
          className="animate-lantern pointer-events-none absolute inset-4 -z-10 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,228,181,0.75) 0%, rgba(246,176,108,0) 70%)',
          }}
        />
      )}

      <div className="relative h-full w-full">
        <img
          src={spriteSrc}
          alt="桂小太郎"
          draggable={false}
          style={{ filter: 'sepia(0.09) saturate(1.03) contrast(0.99)' }}
          className="h-full w-full object-contain object-bottom"
        />

        {/* 常规态：荞麦面碗上方叠加动态袅袅漫画热气 */}
        {mood === 'calm' && (
          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute left-[34%] top-[52%] h-[22%] w-[28%] overflow-visible"
          >
            <path
              d="M 35,75 Q 26,52 38,34 Q 48,16 36,0"
              fill="none"
              stroke="#FFFDF8"
              strokeOpacity="0.78"
              strokeWidth="4"
              strokeLinecap="round"
              className="animate-steam-1"
            />
            <path
              d="M 62,78 Q 72,56 60,38 Q 50,20 62,4"
              fill="none"
              stroke="#FFFDF8"
              strokeOpacity="0.72"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="animate-steam-2"
            />
          </svg>
        )}

        {/* 举牌态：在空白桧木牌精准像素区域 (left 52.5%, top 13.5%, width 45%, height 33%) 叠印手写毛笔书法 */}
        {isSign && (
          <div
            aria-label={signText}
            style={{
              left: '53.2%',
              top: '14.2%',
              width: '43.5%',
              height: '31.5%',
              transform: 'rotate(5deg)',
            }}
            className="pointer-events-none absolute flex flex-col items-center justify-center px-1 text-center"
          >
            <span className="font-serif text-[12px] font-black leading-tight tracking-wider text-[#2E2420] sm:text-[15px] md:text-[17px]">
              不是假发
            </span>
            <span className="mt-0.5 font-serif text-[15px] font-black leading-tight tracking-widest text-[#C83E2B] sm:text-[19px] md:text-[22px]">
              是桂！
            </span>
          </div>
        )}

        {/* 星星眼反差萌态：飘起漫画心动小气泡 */}
        {isStarry && (
          <div className="animate-manga-pop pointer-events-none absolute right-[8%] top-[8%]">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border-[2.2px] border-[#2E2420] bg-[#FFFDF8] shadow-[2px_2px_0_#2E2420] sm:h-11 sm:w-11">
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path
                  d="M 12,21 C 12,21 3,14.8 3,8.8 C 3,5.8 5.4,3.5 8.3,3.5 C 10.2,3.5 11.4,4.6 12,5.8 C 12.6,4.6 13.8,3.5 15.7,3.5 C 18.6,3.5 21,5.8 21,8.8 C 21,14.8 12,21 12,21 Z"
                  fill="#E56B6F"
                  stroke="#2E2420"
                  strokeWidth="1.8"
                />
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

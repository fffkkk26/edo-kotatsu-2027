import React, { useCallback, useState } from 'react';
import { ActId, soundEngine } from './audio/soundEngine';
import { OmikujiFortune } from './config/newYearConfig';
import { MangaDefs, MangaPaperOverlay } from './components/manga/MangaDefs';
import { MusicToggle } from './components/ui/MusicToggle';
import { Act1NorenEntrance } from './components/scenes/Act1NorenEntrance';
import { Act2KotatsuRoom, EasterEggKey } from './components/scenes/Act2KotatsuRoom';
import { Act3FireworksSky } from './components/scenes/Act3FireworksSky';
import { Act4OmikujiLetter } from './components/scenes/Act4OmikujiLetter';
import { PostcardModal } from './components/modals/PostcardModal';
import { renderPostcardDataUrl } from './utils/postcardRenderer';

export const App: React.FC = () => {
  const [act, setAct] = useState<ActId>(1);

  // 暖桌屋 5 枚淡粉梅花彩蛋收集状态
  const [unlockedEggs, setUnlockedEggs] = useState<Record<EasterEggKey, boolean>>({
    katsuraSign: false,
    katsuraCombo: false,
    rilakkumaMochi: false,
    kiiroPuff: false,
    desktopGuest: false,
  });

  // 抽中的 2027 限定御神签与生成的 9:16 纪念卡 DataURL
  const [drawnFortune, setDrawnFortune] = useState<OmikujiFortune | null>(null);
  const [postcardUrl, setPostcardUrl] = useState<string | null>(null);

  const allEggsUnlocked = Object.values(unlockedEggs).every(Boolean);

  const switchAct = useCallback((nextAct: ActId) => {
    soundEngine.unlock();
    soundEngine.setAct(nextAct);
    setAct(nextAct);
  }, []);

  const handleUnlockEgg = useCallback((egg: EasterEggKey) => {
    setUnlockedEggs((prev) => (prev[egg] ? prev : { ...prev, [egg]: true }));
  }, []);

  const handleGeneratePostcard = useCallback(
    (fortuneToUse: OmikujiFortune) => {
      const url = renderPostcardDataUrl(fortuneToUse, allEggsUnlocked);
      setPostcardUrl(url);
    },
    [allEggsUnlocked]
  );

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#FCF6E8] text-[#2E2420]">
      {/* 全局共享漫画网点纹理与宣纸胶片微噪点 */}
      <MangaDefs />
      <MangaPaperOverlay />

      {/* 右上角常驻漫画风风铃音乐开关 */}
      <MusicToggle />

      {/* 四幕式完整交互剧场 */}
      {act === 1 && <Act1NorenEntrance onEnterRoom={() => switchAct(2)} />}

      {act === 2 && (
        <Act2KotatsuRoom
          unlockedEggs={unlockedEggs}
          onUnlockEgg={handleUnlockEgg}
          onStartFireworks={() => switchAct(3)}
          onGoToOmikuji={() => switchAct(4)}
        />
      )}

      {act === 3 && (
        <Act3FireworksSky
          allEggsUnlocked={allEggsUnlocked}
          onBackToRoom={() => switchAct(2)}
          onGoToOmikuji={() => switchAct(4)}
        />
      )}

      {act === 4 && (
        <Act4OmikujiLetter
          drawnFortune={drawnFortune}
          onSelectFortune={setDrawnFortune}
          onGeneratePostcard={handleGeneratePostcard}
          onBackToFireworks={() => switchAct(3)}
          onBackToRoom={() => switchAct(2)}
        />
      )}

      {/* 微信长按兼容 9:16 彩漫跨年纪念卡弹窗 */}
      <PostcardModal dataUrl={postcardUrl} onClose={() => setPostcardUrl(null)} />
    </main>
  );
};

export default App;

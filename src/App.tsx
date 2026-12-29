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

function getInitialAct(): ActId {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('act');
    if (param === '2') return 2;
    if (param === '3') return 3;
    if (param === '4') return 4;
  }
  return 1;
}

export const App: React.FC = () => {
  const [act, setAct] = useState<ActId>(getInitialAct);

  const [unlockedEggs, setUnlockedEggs] = useState<Record<EasterEggKey, boolean>>({
    katsuraSign: false,
    rilakkumaMochi: false,
    kiiroPuff: false,
    katsuraCombo: false,
    desktopGuest: false,
  });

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
    async (fortuneToUse: OmikujiFortune) => {
      const url = await renderPostcardDataUrl(fortuneToUse, allEggsUnlocked);
      setPostcardUrl(url);
    },
    [allEggsUnlocked]
  );

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#FCF6E8] text-[#2E2420]">
      <MangaDefs />
      <MangaPaperOverlay />
      <MusicToggle />

      {act === 1 && <Act1NorenEntrance onEnterRoom={() => switchAct(2)} />}

      {act === 2 && (
        <Act2KotatsuRoom
          unlockedEggs={unlockedEggs}
          onUnlockEgg={handleUnlockEgg}
          onStartFireworks={() => switchAct(3)}
        />
      )}

      {act === 3 && (
        <Act3FireworksSky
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

      <PostcardModal dataUrl={postcardUrl} onClose={() => setPostcardUrl(null)} />
    </main>
  );
};

export default App;

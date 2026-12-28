import React, { useCallback, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { ChapterHero } from './components/ChapterHero';
import { ChapterCombat } from './components/ChapterCombat';
import { ChapterNative } from './components/ChapterNative';
import { ChapterTelemetry } from './components/ChapterTelemetry';
import { ChapterDevApi } from './components/ChapterDevApi';
import { ChapterServerPreview } from './components/ChapterServerPreview';
import { ChapterCatalog } from './components/ChapterCatalog';
import { SpecsModal, type SpecsTab } from './components/SpecsModal';
import {
  StackedMenuDrawer,
  type NavTarget,
} from './components/StackedMenuDrawer';
import {
  PixelWipeTransition,
  type WipeState,
} from './components/PixelWipeTransition';

export const App: React.FC = () => {
  const [specsOpen, setSpecsOpen] = useState(false);
  const [specsTab, setSpecsTab] = useState<SpecsTab>('checks');
  const [menuOpen, setMenuOpen] = useState(false);
  const wipeTimerRef = useRef<number | null>(null);
  const [wipe, setWipe] = useState<WipeState>({
    active: false,
    color: '#DC2626',
    secondaryColor: '#0A0A0C',
    key: 0,
  });

  const openSpecs = (tab: SpecsTab) => {
    setSpecsTab(tab);
    setSpecsOpen(true);
  };

  /** Trigger 8-bit staircase color-block wipe and jump to target section right at peak cover */
  const handleNavigate = useCallback((target: NavTarget) => {
    if (wipeTimerRef.current) window.clearTimeout(wipeTimerRef.current);
    setWipe((prev) => ({
      active: true,
      color: target.color,
      secondaryColor: target.secondaryColor,
      key: prev.key + 1,
    }));

    window.setTimeout(() => {
      const el = document.getElementById(target.id);
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }, 220);

    wipeTimerRef.current = window.setTimeout(() => {
      setWipe((prev) => ({ ...prev, active: false }));
    }, 640);
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F5F0E6]">
      <Navbar
        onOpenMenu={() => setMenuOpen(true)}
        onNavigate={handleNavigate}
      />
      <main>
        <ChapterHero />
        <ChapterCombat onOpenSpecs={openSpecs} />
        <ChapterNative onOpenSpecs={openSpecs} />
        <ChapterTelemetry onOpenSpecs={openSpecs} />
        <ChapterDevApi onOpenSpecs={openSpecs} />
        <ChapterServerPreview />
        <ChapterCatalog onOpenSpecs={openSpecs} />
      </main>
      <StackedMenuDrawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleNavigate}
      />
      <PixelWipeTransition wipe={wipe} />
      <SpecsModal
        open={specsOpen}
        initialTab={specsTab}
        onClose={() => setSpecsOpen(false)}
      />
    </div>
  );
};

export default App;

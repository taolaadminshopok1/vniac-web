import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { CurtainPreloader } from './components/CurtainPreloader';
import { ChapterAegis } from './components/ChapterAegis';
import { ChapterCombatDiorama } from './components/ChapterCombatDiorama';
import { ChapterNativeBlade } from './components/ChapterNativeBlade';
import { ServerWorkbench } from './components/ServerWorkbench';
import { AlabasterCatalog } from './components/AlabasterCatalog';
import {
  ArchitecturalMenu,
  type ChapterNavTarget,
} from './components/ArchitecturalMenu';
import {
  PixelWipeTransition,
  type WipeState,
} from './components/PixelWipeTransition';
import { SpecsModal, type SpecsTab } from './components/SpecsModal';

export const App: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [specsTab, setSpecsTab] = useState<SpecsTab>('checks');
  const lenisRef = useRef<Lenis | null>(null);
  const wipeTimerRef = useRef<number | null>(null);

  const [wipe, setWipe] = useState<WipeState>({
    active: false,
    label: '',
    accent: '#DC2626',
    key: 0,
  });

  // Buttery RAF momentum smooth scroll synced cleanly via Lenis
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const openSpecs = (tab: SpecsTab) => {
    setSpecsTab(tab);
    setSpecsOpen(true);
  };

  /** Trigger 8-bit Minecraft Staircase Curtain Wipe and jump cleanly at peak cover */
  const handleNavigate = useCallback((target: ChapterNavTarget) => {
    if (wipeTimerRef.current) window.clearTimeout(wipeTimerRef.current);
    setWipe((prev) => ({
      active: true,
      label: target.label,
      accent: target.accent,
      key: prev.key + 1,
    }));

    window.setTimeout(() => {
      const el = document.getElementById(target.id);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { immediate: true, offset: -56 });
      } else {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }, 300);

    wipeTimerRef.current = window.setTimeout(() => {
      setWipe((prev) => ({ ...prev, active: false }));
    }, 780);
  }, []);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <CurtainPreloader />
      <Navbar onOpenMenu={() => setMenuOpen(true)} />
      <main>
        <ChapterAegis onNavigate={handleNavigate} />
        <ChapterCombatDiorama onOpenSpecs={openSpecs} />
        <ChapterNativeBlade onOpenSpecs={openSpecs} />
        <ServerWorkbench />
        <AlabasterCatalog onOpenSpecs={openSpecs} />
      </main>
      <ArchitecturalMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleNavigate}
      />
      <PixelWipeTransition state={wipe} />
      <SpecsModal
        open={specsOpen}
        initialTab={specsTab}
        onClose={() => setSpecsOpen(false)}
      />
    </div>
  );
};

export default App;

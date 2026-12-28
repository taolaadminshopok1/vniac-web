import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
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
  TransitionOverlay,
  type ShutterState,
} from './components/TransitionOverlay';
import { SpecsModal, type SpecsTab } from './components/SpecsModal';

export const App: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [specsTab, setSpecsTab] = useState<SpecsTab>('checks');
  const lenisRef = useRef<Lenis | null>(null);
  const shutterTimerRef = useRef<number | null>(null);

  const [shutter, setShutter] = useState<ShutterState>({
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

  /** Trigger architectural shutter TransitionOverlay and jump smoothly at peak cover */
  const handleNavigate = useCallback((target: ChapterNavTarget) => {
    if (shutterTimerRef.current) window.clearTimeout(shutterTimerRef.current);
    setShutter((prev) => ({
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
    }, 260);

    shutterTimerRef.current = window.setTimeout(() => {
      setShutter((prev) => ({ ...prev, active: false }));
    }, 760);
  }, []);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <Navbar onOpenMenu={() => setMenuOpen(true)} />
      <main>
        <ChapterAegis />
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
      <TransitionOverlay state={shutter} />
      <SpecsModal
        open={specsOpen}
        initialTab={specsTab}
        onClose={() => setSpecsOpen(false)}
      />
    </div>
  );
};

export default App;

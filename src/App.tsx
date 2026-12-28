import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { ChapterAegis } from './components/ChapterAegis';
import { ChapterCombatDiorama } from './components/ChapterCombatDiorama';
import { ChapterNativeBlade } from './components/ChapterNativeBlade';
import { ServerWorkbench } from './components/ServerWorkbench';
import { AlabasterCatalog } from './components/AlabasterCatalog';
import { ArchitecturalMenu } from './components/ArchitecturalMenu';
import { SpecsModal, type SpecsTab } from './components/SpecsModal';

export const App: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [specsTab, setSpecsTab] = useState<SpecsTab>('checks');

  const openSpecs = (tab: SpecsTab) => {
    setSpecsTab(tab);
    setSpecsOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F2ED]">
      <Navbar onOpenMenu={() => setMenuOpen(true)} />
      <main>
        <ChapterAegis />
        <ChapterCombatDiorama onOpenSpecs={openSpecs} />
        <ChapterNativeBlade onOpenSpecs={openSpecs} />
        <ServerWorkbench />
        <AlabasterCatalog onOpenSpecs={openSpecs} />
      </main>
      <ArchitecturalMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SpecsModal
        open={specsOpen}
        initialTab={specsTab}
        onClose={() => setSpecsOpen(false)}
      />
    </div>
  );
};

export default App;

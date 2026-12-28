import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { ChapterHero } from './components/ChapterHero';
import { ChapterCombat } from './components/ChapterCombat';
import { ChapterNative } from './components/ChapterNative';
import { ChapterEditions } from './components/ChapterEditions';
import { SpecsModal, type SpecsTab } from './components/SpecsModal';

export const App: React.FC = () => {
  const [specsOpen, setSpecsOpen] = useState(false);
  const [specsTab, setSpecsTab] = useState<SpecsTab>('checks');

  const openSpecs = (tab: SpecsTab) => {
    setSpecsTab(tab);
    setSpecsOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F5F0E6]">
      <Navbar />
      <main>
        <ChapterHero />
        <ChapterCombat onOpenSpecs={openSpecs} />
        <ChapterNative onOpenSpecs={openSpecs} />
        <ChapterEditions onOpenSpecs={openSpecs} />
      </main>
      <SpecsModal
        open={specsOpen}
        initialTab={specsTab}
        onClose={() => setSpecsOpen(false)}
      />
    </div>
  );
};

export default App;

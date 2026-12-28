import React, { useEffect, useState } from 'react';
import { Menu, Volume2, VolumeX } from 'lucide-react';
import { VniacLogo } from './VniacLogo';
import { playUiTick, toggleSound, useSoundEnabled } from '../utils/soundEngine';

interface NavbarProps {
  onOpenMenu: () => void;
}

/**
 * Strict 2-side minimal sticky navbar:
 * Left = VNIAC Shield-V Logo (crimson bar under A).
 * Right = Compact SFX toggle + Menu button. NOTHING in the center.
 */
export const Navbar: React.FC<NavbarProps> = ({ onOpenMenu }) => {
  const [lightSurface, setLightSurface] = useState(false);
  const soundOn = useSoundEnabled();

  useEffect(() => {
    const onScroll = () => {
      const cat = document.getElementById('catalog');
      const probe = window.scrollY + 52;
      setLightSurface(Boolean(cat && probe >= cat.offsetTop + 20));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        lightSurface
          ? 'bg-[#F4F2ED]/88 backdrop-blur-md border-b border-black/10 text-[#09090B]'
          : 'bg-[#09090B]/65 backdrop-blur-md border-b border-white/[0.08] text-[#F4F2ED]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
        <a
          href="#aegis"
          onClick={(e) => {
            e.preventDefault();
            playUiTick();
            document.getElementById('aegis')?.scrollIntoView({ behavior: 'smooth' });
          }}
          aria-label="VNIAC Home"
          className="focus:outline-none focus-visible:ring-1 focus-visible:ring-[#DC2626] rounded"
        >
          <VniacLogo light={!lightSurface} />
        </a>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => toggleSound()}
            aria-label={soundOn ? 'Tắt âm thanh SFX' : 'Bật âm thanh SFX'}
            aria-pressed={soundOn}
            className={`h-9 px-3 rounded-full border font-mono text-[11px] uppercase tracking-[0.12em] inline-flex items-center gap-1.5 transition-colors ${
              soundOn
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                : lightSurface
                  ? 'border-black/20 text-[#09090B]/75 hover:border-black/50'
                  : 'border-white/20 text-[#F4F2ED]/75 hover:border-white/50'
            }`}
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>SFX</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playUiTick();
              onOpenMenu();
            }}
            className={`h-9 px-4 rounded-full font-mono text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors ${
              lightSurface
                ? 'bg-[#09090B] text-[#F4F2ED] hover:bg-[#DC2626]'
                : 'bg-[#F4F2ED] text-[#09090B] hover:bg-white'
            }`}
          >
            <Menu className="w-3.5 h-3.5" />
            <span>Menu</span>
          </button>
        </div>
      </div>
    </header>
  );
};

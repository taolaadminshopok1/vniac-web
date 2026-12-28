import React, { useEffect, useState } from 'react';
import { Menu, Volume2, VolumeX } from 'lucide-react';
import { VniacLogo } from './VniacLogo';
import { PRODUCT_VERSION } from '../data/vniacData';
import { playKeyThock, toggleSound, useSoundEnabled } from '../utils/soundEngine';
import type { NavTarget } from './StackedMenuDrawer';

interface NavbarProps {
  onOpenMenu: () => void;
  onNavigate: (target: NavTarget) => void;
}

const NAV_ITEMS: (NavTarget & { num: string; label: string })[] = [
  { id: 'sentinel', num: '01', label: 'Sentinel', color: '#7F1212', secondaryColor: '#DC2626' },
  { id: 'combat', num: '02', label: 'Combat', color: '#1E202C', secondaryColor: '#DC2626' },
  { id: 'native', num: '03', label: 'Native', color: '#0A1C40', secondaryColor: '#3B82F6' },
  { id: 'telemetry', num: '04', label: 'Telemetry', color: '#064E3B', secondaryColor: '#10B981' },
  { id: 'dev-api', num: '05', label: 'Dev API', color: '#B91C1C', secondaryColor: '#FAF0E4' },
  { id: 'catalog', num: '06', label: 'Catalog', color: '#FAF0E4', secondaryColor: '#C86D2D' },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenMenu, onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('sentinel');
  const [lightSurface, setLightSurface] = useState(false);
  const soundOn = useSoundEnabled();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const probe = window.scrollY + 90;
      const mid = window.scrollY + window.innerHeight * 0.36;

      let current = 'sentinel';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= mid) current = item.id;
      }
      setActive(current);

      // Invert navbar contrast smoothly on light sections (Server Preview & Warm Cream Catalog)
      const srv = document.getElementById('server-preview');
      const cat = document.getElementById('catalog');
      const onLight =
        Boolean(srv && probe >= srv.offsetTop + 56 && probe < srv.offsetTop + srv.offsetHeight) ||
        Boolean(cat && probe >= cat.offsetTop + 32);
      setLightSurface(onLight);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        lightSurface
          ? 'bg-[#FAF0E4]/88 backdrop-blur-md border-b border-black/15 text-[#0A0A0C]'
          : scrolled
            ? 'bg-[#0A0A0C]/78 backdrop-blur-md border-b border-white/10 text-[#F5F0E6]'
            : 'bg-transparent border-b border-transparent text-[#F5F0E6]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-3">
        <a
          href="#sentinel"
          onClick={(e) => {
            e.preventDefault();
            playKeyThock();
            onNavigate(NAV_ITEMS[0]);
          }}
          className="focus:outline-none focus-visible:ring-1 focus-visible:ring-[#DC2626] rounded"
          aria-label="VNIAC Home"
        >
          <VniacLogo light={!lightSurface} />
        </a>

        <nav
          className={`hidden xl:flex items-center gap-0.5 rounded-full border px-1.5 py-1 backdrop-blur-sm ${
            lightSurface
              ? 'border-black/15 bg-black/5'
              : 'border-white/10 bg-black/25'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playKeyThock();
                  onNavigate(item);
                }}
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-[0.13em] transition-colors flex items-center gap-1 ${
                  isActive
                    ? lightSurface
                      ? 'bg-[#0A0A0C] text-[#FAF0E4]'
                      : 'bg-[#F5F0E6]/15 text-[#F5F0E6]'
                    : lightSurface
                      ? 'text-[#0A0A0C]/65 hover:text-[#0A0A0C]'
                      : 'text-[#F5F0E6]/60 hover:text-[#F5F0E6]'
                }`}
              >
                <span className={isActive ? 'text-[#DC2626]' : 'opacity-40'}>
                  {item.num}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <span
            className={`hidden sm:inline-block font-mono text-[10px] tracking-[0.16em] uppercase border rounded px-2 py-1 ${
              lightSurface
                ? 'border-black/20 text-[#0A0A0C]/70'
                : 'border-white/15 text-[#F5F0E6]/65'
            }`}
          >
            {PRODUCT_VERSION}
          </span>

          {/* Tactile global Web Audio sound toggle */}
          <button
            type="button"
            onClick={() => toggleSound()}
            aria-label={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
            aria-pressed={soundOn}
            title={soundOn ? 'Sound On' : 'Sound Off'}
            className={`h-8 px-2.5 rounded-full border font-mono text-[10px] uppercase tracking-[0.1em] inline-flex items-center gap-1.5 transition-colors ${
              soundOn
                ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                : lightSurface
                  ? 'border-black/20 text-[#0A0A0C]/75 hover:border-black/50'
                  : 'border-white/20 text-[#F5F0E6]/75 hover:border-white/50'
            }`}
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{soundOn ? 'SFX ON' : 'SFX OFF'}</span>
          </button>

          {/* Menu Drawer Trigger */}
          <button
            type="button"
            onClick={() => {
              playKeyThock();
              onOpenMenu();
            }}
            className={`h-8 px-3.5 rounded-full border font-mono text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors ${
              lightSurface
                ? 'bg-[#0A0A0C] text-[#FAF0E4] border-[#0A0A0C] hover:bg-[#DC2626] hover:border-[#DC2626]'
                : 'bg-[#F5F0E6] text-[#0A0A0C] border-[#F5F0E6] hover:bg-white'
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

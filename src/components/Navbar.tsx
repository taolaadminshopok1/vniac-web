import React, { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { VniacLogo } from './VniacLogo';
import { PRODUCT_VERSION, RELEASES_URL } from '../data/vniacData';

const NAV_ITEMS = [
  { id: 'sentinel', num: '01', label: 'Sentinel' },
  { id: 'combat', num: '02', label: 'Combat' },
  { id: 'native', num: '03', label: 'Native' },
  { id: 'editions', num: '04', label: 'Editions' },
];

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('sentinel');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const mid = window.scrollY + window.innerHeight * 0.38;
      let current = 'sentinel';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= mid) {
          current = item.id;
        }
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0A0A0C]/75 backdrop-blur-md border-b border-white/10'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
        <a
          href="#sentinel"
          onClick={(e) => {
            e.preventDefault();
            jumpTo('sentinel');
          }}
          className="focus:outline-none focus-visible:ring-1 focus-visible:ring-[#DC2626] rounded"
          aria-label="VNIAC Home"
        >
          <VniacLogo />
        </a>

        <nav className="hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-black/25 backdrop-blur-sm px-1.5 py-1">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(item.id)}
                className={`px-3 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-[0.14em] transition-colors flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#F5F0E6]/15 text-[#F5F0E6]'
                    : 'text-[#F5F0E6]/60 hover:text-[#F5F0E6]'
                }`}
              >
                <span className={isActive ? 'text-[#DC2626]' : 'text-[#F5F0E6]/35'}>
                  {item.num}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="hidden sm:inline-block font-mono text-[10px] tracking-[0.16em] uppercase text-[#F5F0E6]/65 border border-white/15 rounded px-2 py-1">
            {PRODUCT_VERSION}
          </span>
          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F5F0E6]/80 hover:text-[#F5F0E6] transition-colors"
          >
            <span>Releases</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={() => jumpTo('editions')}
            className="pill-cream rounded-full px-3.5 sm:px-4 py-1.5 text-xs font-semibold tracking-tight"
          >
            Tải Ngay
          </button>
        </div>
      </div>
    </header>
  );
};

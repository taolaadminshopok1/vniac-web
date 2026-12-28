import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Volume2, VolumeX, X } from 'lucide-react';
import { VniacLogo } from './VniacLogo';
import { OS_TARGETS, PLATFORM_LABEL, RELEASES_URL } from '../data/vniacData';
import { playUiTick, toggleSound, useSoundEnabled } from '../utils/soundEngine';

interface ArchitecturalMenuProps {
  open: boolean;
  onClose: () => void;
}

const LINKS = [
  { id: 'aegis', num: '01', label: 'Sentinel Core', note: 'Aegis Beacon 3D' },
  { id: 'combat', num: '02', label: 'Combat Diorama', note: '5 Voxel Check Scenes' },
  { id: 'native', num: '03', label: 'Native 5-Layer', note: '1U Accelerator Blade' },
  { id: 'workbench', num: '04', label: 'Live Server HUD', note: 'Alerts • Doctor • Config' },
  { id: 'catalog', num: '05', label: 'Phiên Bản & FAQ', note: 'Editions • Install Guide' },
];

/**
 * Swiss architectural split-screen matte Obsidian menu overlay.
 */
export const ArchitecturalMenu: React.FC<ArchitecturalMenuProps> = ({
  open,
  onClose,
}) => {
  const soundOn = useSoundEnabled();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const jump = (id: string) => {
    playUiTick();
    onClose();
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[150] bg-[#09090B] text-[#F4F2ED] flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="VNIAC Architectural Navigation"
        >
          <div className="shrink-0 h-16 px-5 sm:px-8 lg:px-12 border-b border-white/[0.1] flex items-center justify-between">
            <VniacLogo />
            <button
              type="button"
              onClick={() => {
                playUiTick();
                onClose();
              }}
              className="h-9 px-4 rounded-full border border-white/20 font-mono text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-2 hover:border-white/55 transition-colors"
            >
              <span>Đóng</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto">
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              {/* Left: Oversized numbered editorial links */}
              <nav className="lg:col-span-7 divide-y divide-white/[0.1] border-y border-white/[0.1]">
                {LINKS.map((item, i) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.24 }}
                    onClick={() => jump(item.id)}
                    className="group relative w-full py-6 sm:py-7 flex items-baseline justify-between gap-4 text-left overflow-hidden focus:outline-none"
                  >
                    <span className="flex items-baseline gap-4 sm:gap-6">
                      <span className="font-mono text-xs text-[#DC2626]">
                        {item.num}
                      </span>
                      <span className="font-arch text-2xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-[#F4F2ED] group-hover:translate-x-2 transition-transform">
                        {item.label}
                      </span>
                    </span>
                    <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.14em] text-[#F4F2ED]/40 group-hover:text-[#F4F2ED]/80 transition-colors">
                      {item.note}
                    </span>
                    {/* Smooth Crimson hover indicator line */}
                    <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-[#DC2626] group-hover:w-full transition-all duration-300" />
                  </motion.button>
                ))}
              </nav>

              {/* Right: Live technical spec card */}
              <div className="lg:col-span-5 rounded-3xl border border-white/[0.12] bg-[#111115] p-6 sm:p-8 space-y-6">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#EF4444]">
                    SPECIFICATION SHEET
                  </div>
                  <div className="mt-2 font-arch text-2xl font-bold tracking-tight">
                    VNIAC v2.2.0 Native
                  </div>
                  <p className="mt-1.5 font-mono text-xs text-[#F4F2ED]/60">
                    {PLATFORM_LABEL}
                  </p>
                </div>

                <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] font-mono text-xs">
                  {[
                    { k: 'Native Targets', v: OS_TARGETS },
                    { k: 'Binary Footprint', v: '80.2 KB (#![no_std])' },
                    { k: 'Verification', v: '123/123 Tests Passed' },
                    { k: 'Memory Path', v: '64-Tick Zero-GC' },
                    { k: 'Coexistence', v: 'VelocityA Auto-OFF' },
                  ].map((r) => (
                    <div key={r.k} className="py-3 flex justify-between gap-4">
                      <span className="text-[#F4F2ED]/45">{r.k}</span>
                      <span className="text-[#F4F2ED] text-right">{r.v}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleSound()}
                    className={`rounded-full px-4 py-2.5 border font-mono text-[11px] uppercase tracking-[0.12em] inline-flex items-center gap-2 transition-colors ${
                      soundOn
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                        : 'border-white/20 text-[#F4F2ED]/75 hover:border-white/50'
                    }`}
                  >
                    {soundOn ? (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>SFX ON</span>
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>SFX OFF</span>
                      </>
                    )}
                  </button>
                  <a
                    href={RELEASES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playUiTick()}
                    className="btn-alabaster rounded-full px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <span>GitHub Releases</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

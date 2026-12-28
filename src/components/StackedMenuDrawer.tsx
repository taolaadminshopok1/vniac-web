import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Volume2, VolumeX, X } from 'lucide-react';
import { DotMatrixText } from './DotMatrixText';
import { VniacLogo } from './VniacLogo';
import { VniacMascot } from './VniacMascot';
import { RELEASES_URL } from '../data/vniacData';
import { playKeyThock, toggleSound, useSoundEnabled } from '../utils/soundEngine';

export interface NavTarget {
  id: string;
  color: string;
  secondaryColor: string;
}

interface StackedMenuDrawerProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (target: NavTarget) => void;
}

/** Mini crisp hardware graphic for Band 1 (Combat Deck) */
const MiniCombatGraphic: React.FC = () => (
  <svg width="118" height="68" viewBox="0 0 118 68" fill="none" aria-hidden="true" className="shrink-0 drop-shadow-xl">
    <rect x="2" y="4" width="114" height="60" rx="6" fill="#1D202B" stroke="#F5F0E6" strokeOpacity="0.3" strokeWidth="2" />
    <rect x="10" y="12" width="54" height="32" rx="2" fill="#07090F" stroke="#475569" strokeWidth="2" />
    <rect x="16" y="18" width="16" height="20" stroke="#F5F0E6" strokeWidth="1.5" />
    <line x1="16" y1="24" x2="32" y2="24" stroke="#DC2626" strokeWidth="2" />
    <circle cx="78" cy="22" r="7" fill="#374151" stroke="#9CA3AF" strokeWidth="1.5" />
    <circle cx="98" cy="22" r="7" fill="#374151" stroke="#DC2626" strokeWidth="1.5" />
    <rect x="10" y="50" width="8" height="8" rx="1" fill="#DC2626" />
    <rect x="22" y="50" width="8" height="8" rx="1" fill="#64748B" />
    <rect x="34" y="50" width="8" height="8" rx="1" fill="#64748B" />
    <rect x="46" y="50" width="8" height="8" rx="1" fill="#64748B" />
    <rect x="58" y="50" width="8" height="8" rx="1" fill="#64748B" />
    <rect x="86" y="40" width="22" height="16" rx="2" fill="#DC2626" />
  </svg>
);

/** Mini crisp hardware graphic for Band 2 (Copper / Obsidian Core) */
const MiniCopperGraphic: React.FC = () => (
  <svg width="108" height="66" viewBox="0 0 108 66" fill="none" aria-hidden="true" className="shrink-0 drop-shadow-lg">
    <rect x="10" y="20" width="88" height="40" rx="5" fill="#181426" stroke="#0A0A0C" strokeWidth="2" />
    <rect x="16" y="10" width="76" height="36" rx="4" fill="#C86D2D" stroke="#6E2D13" strokeWidth="2" />
    <circle cx="54" cy="28" r="12" fill="#1E293B" stroke="#F5F0E6" strokeOpacity="0.4" strokeWidth="1.5" />
    <circle cx="54" cy="28" r="4" fill="#DC2626" />
    <rect x="22" y="16" width="12" height="4" fill="#E49456" />
    <rect x="22" y="24" width="12" height="4" fill="#E49456" />
    <rect x="74" y="16" width="12" height="4" fill="#E49456" />
    <rect x="74" y="24" width="12" height="4" fill="#E49456" />
  </svg>
);

/** Mini crisp hardware graphic for Band 4 (Emerald Thermal Printer) */
const MiniPrinterGraphic: React.FC = () => (
  <svg width="96" height="70" viewBox="0 0 96 70" fill="none" aria-hidden="true" className="shrink-0 drop-shadow-lg">
    <path d="M24 4H72V28H24V4Z" fill="#FAF0E4" stroke="#06281E" strokeWidth="2" />
    <line x1="30" y1="11" x2="66" y2="11" stroke="#06281E" strokeWidth="2" />
    <line x1="30" y1="17" x2="54" y2="17" stroke="#DC2626" strokeWidth="2" />
    <line x1="30" y1="23" x2="62" y2="23" stroke="#10B981" strokeWidth="2" />
    <rect x="8" y="26" width="80" height="40" rx="6" fill="#064E3B" stroke="#022C22" strokeWidth="2.5" />
    <rect x="18" y="36" width="40" height="18" rx="2" fill="#021A14" />
    <rect x="22" y="40" width="24" height="3" fill="#34D399" />
    <rect x="22" y="46" width="30" height="3" fill="#86EFAC" />
    <rect x="66" y="38" width="14" height="14" rx="2" fill="#DC2626" />
  </svg>
);

const BANDS: {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  bg: string;
  fg: string;
  subFg: string;
  wipeColor: string;
  wipeSecondary: string;
  visual: React.ReactNode;
}[] = [
  {
    id: 'combat',
    num: '01',
    title: 'Modules',
    subtitle: 'AimA–D, Crystal, Mace, Reach',
    bg: '#4C0D11',
    fg: '#F5F0E6',
    subFg: 'rgba(245,240,230,0.78)',
    wipeColor: '#1E202C',
    wipeSecondary: '#DC2626',
    visual: <MiniCombatGraphic />,
  },
  {
    id: 'catalog',
    num: '02',
    title: 'Bảng Giá & Bản Phát Hành',
    subtitle: 'Open-Test miễn phí • Pro & Network',
    bg: '#FAF0E4',
    fg: '#0A0A0C',
    subFg: 'rgba(10,10,12,0.72)',
    wipeColor: '#FAF0E4',
    wipeSecondary: '#C86D2D',
    visual: <MiniCopperGraphic />,
  },
  {
    id: 'native',
    num: '03',
    title: 'Native Rust & API',
    subtitle: '80.2 KB #![no_std] • Java 21 API',
    bg: '#E54325',
    fg: '#0A0A0C',
    subFg: 'rgba(10,10,12,0.78)',
    wipeColor: '#0A1C40',
    wipeSecondary: '#E54325',
    visual: (
      <DotMatrixText
        text="80KB"
        dotSize={4.2}
        gap={1.5}
        color="#0A0A0C"
        dimColor="rgba(10,10,12,0.12)"
        glow={false}
      />
    ),
  },
  {
    id: 'telemetry',
    num: '04',
    title: 'Live Telemetry',
    subtitle: '/vniac record • /vniac doctor • Discord Webhook',
    bg: '#10B981',
    fg: '#052E16',
    subFg: 'rgba(5,46,22,0.78)',
    wipeColor: '#064E3B',
    wipeSecondary: '#10B981',
    visual: <MiniPrinterGraphic />,
  },
  {
    id: 'faq',
    num: '05',
    title: 'Hỏi Đáp (FAQ)',
    subtitle: 'Trước khi cài lên server',
    bg: '#0A0A0C',
    fg: '#F5F0E6',
    subFg: 'rgba(245,240,230,0.68)',
    wipeColor: '#0A0A0C',
    wipeSecondary: '#FAF0E4',
    visual: (
      <DotMatrixText
        text="?"
        dotSize={5.4}
        gap={1.8}
        color="#F5F0E6"
        dimColor="rgba(245,240,230,0.12)"
        glow={false}
      />
    ),
  },
];

/**
 * Full-screen bold color-blocked stacked navigation drawer inspired by Teenage Engineering Field.
 */
export const StackedMenuDrawer: React.FC<StackedMenuDrawerProps> = ({
  open,
  onClose,
  onNavigate,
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

  const handleSelect = (b: (typeof BANDS)[number]) => {
    playKeyThock();
    onClose();
    onNavigate({
      id: b.id,
      color: b.wipeColor,
      secondaryColor: b.wipeSecondary,
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[180] flex flex-col bg-[#0A0A0C]"
          role="dialog"
          aria-modal="true"
          aria-label="VNIAC Navigation Menu"
        >
          {/* Minimal drawer top bar */}
          <div className="shrink-0 h-16 px-4 sm:px-8 flex items-center justify-between border-b border-white/15 bg-[#0A0A0C]">
            <button
              type="button"
              onClick={() => {
                playKeyThock();
                onClose();
                onNavigate({
                  id: 'sentinel',
                  color: '#7F1212',
                  secondaryColor: '#DC2626',
                });
              }}
              className="focus:outline-none"
              aria-label="Về trang chủ VNIAC"
            >
              <VniacLogo />
            </button>
            <button
              type="button"
              onClick={() => {
                playKeyThock();
                onClose();
              }}
              className="pill-ghost rounded-full px-4 py-1.5 text-xs font-mono uppercase tracking-[0.16em] inline-flex items-center gap-1.5"
              aria-label="Đóng menu"
            >
              <span>Đóng</span>
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 5 Stacked Color-Blocked Bands */}
          <div className="flex-1 min-h-0 overflow-y-auto grid grid-rows-5">
            {BANDS.map((b, i) => (
              <motion.button
                key={b.id}
                type="button"
                initial={{ opacity: 0, x: i % 2 === 0 ? -24 : 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: i % 2 === 0 ? -18 : 18 }}
                transition={{
                  duration: 0.28,
                  delay: i * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onClick={() => handleSelect(b)}
                style={{ backgroundColor: b.bg, color: b.fg }}
                className="group w-full px-5 sm:px-10 py-4 sm:py-5 flex items-center justify-between gap-4 text-left border-b border-black/15 transition-all hover:brightness-105 focus:outline-none"
              >
                <div className="min-w-0">
                  <div
                    className="font-mono text-[10px] uppercase tracking-[0.2em]"
                    style={{ color: b.subFg }}
                  >
                    {b.num} / CHAPTER
                  </div>
                  <div className="mt-0.5 text-xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.03em] leading-tight group-hover:translate-x-1 transition-transform">
                    {b.title}
                  </div>
                  <div
                    className="mt-1 font-mono text-[11px] sm:text-xs truncate"
                    style={{ color: b.subFg }}
                  >
                    {b.subtitle}
                  </div>
                </div>
                <div className="hidden sm:flex items-center justify-end shrink-0 group-hover:scale-105 transition-transform">
                  {b.visual}
                </div>
              </motion.button>
            ))}
          </div>

          {/* Bottom Sticky Bar: Peeking Mascot + Off-white CTA + Sound Toggle */}
          <div className="shrink-0 relative bg-[#111217] border-t border-white/15 px-4 sm:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 relative">
              {/* Peeking VNIAC Shield-Golem Mini Mascot above CTA */}
              <div className="hidden sm:block absolute -top-11 left-3 pointer-events-none">
                <VniacMascot size={46} />
              </div>
              <a
                href={RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playKeyThock()}
                className="pill-cream rounded-full px-5 sm:px-7 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <span>Tải Trên GitHub / Discord</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({
                    id: 'dev-api',
                    color: '#B91C1C',
                    secondaryColor: '#FAF0E4',
                  });
                }}
                className="hidden md:inline-flex font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F0E6]/70 hover:text-[#F5F0E6]"
              >
                Dev API
              </button>
              <button
                type="button"
                onClick={() => toggleSound()}
                className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] inline-flex items-center gap-2 border transition-colors ${
                  soundOn
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/20 bg-white/5 text-[#F5F0E6]/75 hover:border-white/45'
                }`}
                aria-pressed={soundOn}
              >
                {soundOn ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Sound On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Sound Off</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

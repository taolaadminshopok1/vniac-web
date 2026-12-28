import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { DevConsole3D } from '../three/DevConsole3D';
import { useSectionVisible } from './useSectionVisible';
import {
  WebGLErrorBoundary,
  WebGLFallback,
  isWebGLAvailable,
} from './WebGLFallback';
import { playKeyThock, playScanBlip, playToggleSnap } from '../utils/soundEngine';
import type { SpecsTab } from './SpecsModal';

interface ChapterDevApiProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

const ACCORDION_ITEMS = [
  {
    id: 'event',
    title: 'Bắt sự kiện VniacFlagEvent',
    body: 'Lắng nghe trực tiếp trong plugin Java 21 của bạn qua gói vn.vniac.api — truy cập check code (AimA–D, CrystalAuraA, MaceSwapA...), VL, xác suất SPRT và trạng thái ping compensated để kết nối Discord bot hoặc hệ thống staff riêng.',
  },
  {
    id: 'coexist',
    title: 'Tự động tương thích GrimAC / Polar / Vulcan',
    body: 'VNIAC chuyên biệt 100% cho Combat (không kèm Fly, XRay, Nuker hay Scaffold). VelocityA mặc định TẮT và tự động vô hiệu hóa ngay khi phát hiện GrimAC, Polar, Intave, Matrix hoặc Vulcan.',
  },
  {
    id: 'onejar',
    title: '1 JAR duy nhất chạy 3 hệ điều hành',
    body: 'Lõi #![no_std] Rust/JNI (~80.2 KB) nhúng sẵn linux-x64.so, linux-arm64.so và windows-x64.dll trong một file JAR duy nhất. Không cần cài Rust toolchain hay cấu hình native thủ công.',
  },
];

export const ChapterDevApi: React.FC<ChapterDevApiProps> = ({ onOpenSpecs }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useSectionVisible(sectionRef, '260px 0px', false);
  const webglOk = useMemo(() => isWebGLAvailable(), []);
  const [cartridge, setCartridge] = useState<'java' | 'rust'>('java');
  const [snippetIdx, setSnippetIdx] = useState(0);
  const [openRow, setOpenRow] = useState<string | null>(ACCORDION_ITEMS[0].id);

  const handleSelectCartridge = (next: 'java' | 'rust') => {
    playToggleSnap();
    setCartridge(next);
  };

  const handleCycle = () => {
    playKeyThock();
    setSnippetIdx((s) => s + 1);
  };

  return (
    <section
      id="dev-api"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between border-t border-white/10"
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 52% 40%, #DC2626 0%, #B91C1C 38%, #450A0A 100%)',
      }}
    >
      <div className="absolute inset-0 studio-grain z-[1]" />

      {/* Giant condensed backdrop wordmark */}
      <div
        className="absolute inset-x-0 top-[24%] md:top-[32%] -translate-y-1/2 flex items-center justify-center overflow-hidden z-[2]"
        aria-hidden="true"
      >
        <span className="backdrop-wordmark text-[#F5F0E6] opacity-[0.9] text-[14vw] sm:text-[13vw] lg:text-[12vw]">
          BUILD &amp; EXTEND
        </span>
      </div>

      <div className="absolute inset-0 gobo-shadow mix-blend-multiply opacity-85 z-[3]" />

      {/* Lazy-mounted 3D Sandstone & Obsidian Cartridge Microcomputer */}
      <div className="relative z-[5] w-full h-[54vh] min-h-[380px] sm:h-[58vh] mt-16">
        {webglOk && isVisible ? (
          <WebGLErrorBoundary
            fallback={
              <WebGLFallback
                variant="combat"
                label="VNIAC // DEV CONSOLE"
                readout={cartridge === 'java' ? 'JAVA 21' : 'RUST'}
              />
            }
          >
            <DevConsole3D
              cartridge={cartridge}
              snippetIdx={snippetIdx}
              onSelectCartridge={handleSelectCartridge}
              onCycleSnippet={handleCycle}
              onMascotClick={() => playScanBlip()}
            />
          </WebGLErrorBoundary>
        ) : (
          <WebGLFallback
            variant="combat"
            label="VNIAC // DEV CONSOLE"
            readout={cartridge === 'java' ? 'JAVA 21' : 'RUST'}
          />
        )}
      </div>

      {/* Bottom Rounded Light Slate / Lavender-Grey Editorial Card */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-10 sm:pb-14">
        <div className="rounded-3xl bg-[#E2E0EC] text-[#0F172A] p-6 sm:p-8 shadow-2xl border border-[#0F172A]/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B91C1C] font-semibold">
                05 / PUBLIC DEVELOPER API &amp; NATIVE CORE
              </div>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#0A0A0C]">
                Public Developer API &amp; Native Core
              </h2>
              <p className="mt-2 text-sm text-[#334155] leading-relaxed">
                Bấm trực tiếp hai băng <span className="font-mono font-semibold">JAVA 21</span> /{' '}
                <span className="font-mono font-semibold">RUST</span> hoặc phím đỏ{' '}
                <span className="font-mono font-semibold">ENTER</span> trên máy để đổi mã mẫu trực tiếp.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectCartridge('java')}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                    cartridge === 'java'
                      ? 'bg-[#0A0A0C] text-[#F5F0E6]'
                      : 'bg-black/10 text-[#0F172A] hover:bg-black/20'
                  }`}
                >
                  JAVA 21 API
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectCartridge('rust')}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                    cartridge === 'rust'
                      ? 'bg-[#0A1C40] text-[#F5F0E6]'
                      : 'bg-black/10 text-[#0F172A] hover:bg-black/20'
                  }`}
                >
                  RUST #![no_std]
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  playKeyThock();
                  onOpenSpecs('coexistence');
                }}
                className="mt-5 rounded-full bg-[#0A0A0C] text-[#F5F0E6] px-5 py-2.5 text-xs sm:text-sm font-semibold hover:bg-[#B91C1C] transition-colors"
              >
                Xem Tài Liệu API
              </button>
            </div>

            {/* Expandable dark-pill accordion rows */}
            <div className="lg:col-span-7 space-y-2.5">
              {ACCORDION_ITEMS.map((item) => {
                const open = openRow === item.id;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#11131B] text-[#F5F0E6] overflow-hidden border border-black/15"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        playToggleSnap();
                        setOpenRow(open ? null : item.id);
                      }}
                      aria-expanded={open}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="text-sm font-semibold">{item.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-[#F5F0E6]/65 transition-transform ${
                          open ? 'rotate-180 text-[#DC2626]' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-4 text-xs sm:text-sm text-[#F5F0E6]/74 leading-relaxed">
                            {item.body}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

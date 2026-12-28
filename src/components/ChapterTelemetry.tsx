import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Printer } from 'lucide-react';
import { TelemetryPrinter3D } from '../three/TelemetryPrinter3D';
import { useSectionVisible } from './useSectionVisible';
import {
  WebGLErrorBoundary,
  WebGLFallback,
  isWebGLAvailable,
} from './WebGLFallback';
import { playKeyThock, playPrinterZip } from '../utils/soundEngine';
import type { SpecsTab } from './SpecsModal';

interface ChapterTelemetryProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

export const ChapterTelemetry: React.FC<ChapterTelemetryProps> = ({
  onOpenSpecs,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const isVisible = useSectionVisible(sectionRef, '260px 0px', false);
  const webglOk = useMemo(() => isWebGLAvailable(), []);
  const [printTrigger, setPrintTrigger] = useState(0);
  const autoPrintedRef = useRef(false);

  // Trigger a smooth initial receipt feed when scrolling into Chapter 4
  useEffect(() => {
    if (isVisible && !autoPrintedRef.current) {
      autoPrintedRef.current = true;
      const timer = window.setTimeout(() => setPrintTrigger(1), 500);
      return () => window.clearTimeout(timer);
    }
  }, [isVisible]);

  const handlePrint = () => {
    playKeyThock();
    playPrinterZip();
    setPrintTrigger((c) => c + 1);
  };

  return (
    <section
      id="telemetry"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between border-t border-white/10"
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 50% 42%, #059669 0%, #064E3B 46%, #022C22 100%)',
      }}
    >
      <div className="absolute inset-0 studio-grain z-[1]" />

      {/* Giant condensed backdrop wordmark */}
      <div
        className="absolute inset-x-0 top-[24%] md:top-[34%] -translate-y-1/2 flex items-center justify-center overflow-hidden z-[2]"
        aria-hidden="true"
      >
        <span className="backdrop-wordmark text-[#F5F0E6] opacity-[0.9] text-[19vw] sm:text-[18vw] lg:text-[16.5vw]">
          TELEMETRY
        </span>
      </div>

      {/* Diagonal studio gobo shadow */}
      <div className="absolute inset-0 gobo-shadow mix-blend-multiply opacity-85 z-[3]" />

      {/* Lazy-mounted 3D Emerald Thermal Printer */}
      <div className="relative z-[5] w-full h-[54vh] min-h-[380px] sm:h-[58vh] mt-16">
        {webglOk && isVisible ? (
          <WebGLErrorBoundary
            fallback={
              <WebGLFallback
                variant="native"
                label="VNIAC // THERMAL RECORDER"
                readout="CSV"
              />
            }
          >
            <TelemetryPrinter3D printTrigger={printTrigger} onPrint={handlePrint} />
          </WebGLErrorBoundary>
        ) : (
          <WebGLFallback
            variant="native"
            label="VNIAC // THERMAL RECORDER"
            readout="CSV"
          />
        )}
      </div>

      {/* Bottom Emerald-Mint editorial card (#86EFAC with crisp black text) */}
      <div className="relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-10 sm:pb-14">
        <div className="rounded-3xl bg-[#86EFAC] text-[#052E16] p-6 sm:p-8 shadow-2xl border border-[#052E16]/15">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#065F46] font-semibold">
                04 / EMERALD THERMAL LOG PRINTER
              </div>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#052E16]">
                In Bằng Chứng Combat Tức Thì.
              </h2>
              <p className="mt-2 text-sm text-[#052E16]/80 leading-relaxed">
                Ghi toàn bộ mẫu packet 64-tick thành biên lai CSV rõ ràng, chẩn đoán lõi native bằng một lệnh và đẩy cảnh báo thẳng về Discord staff.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    playKeyThock();
                    onOpenSpecs('csv');
                  }}
                  className="rounded-full bg-[#0A0A0C] text-[#F5F0E6] px-5 py-2.5 text-xs sm:text-sm font-semibold hover:bg-[#052E16] transition-colors"
                >
                  Xem Mẫu Log CSV
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="rounded-full border border-[#052E16]/30 bg-white/40 text-[#052E16] px-4 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-white/70 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>In Biên Lai Mẫu</span>
                </button>
              </div>
            </div>

            {/* Dark rounded spec box inside Mint panel */}
            <div className="lg:col-span-7 rounded-2xl bg-[#071A14] text-[#ECFDF5] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border border-[#052E16]/25">
              <div className="space-y-1">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#34D399]">
                  Live Record
                </div>
                <code className="block font-mono text-xs font-semibold text-[#F5F0E6]">
                  /vniac record &lt;player&gt;
                </code>
                <p className="text-xs text-[#A7F3D0]/72">
                  Lưu CSV 64-tick gồm AimA, GCD, SPRT &amp; ping thực tế.
                </p>
              </div>
              <div className="space-y-1 sm:border-l sm:border-white/10 sm:pl-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#34D399]">
                  Doctor
                </div>
                <code className="block font-mono text-xs font-semibold text-[#F5F0E6]">
                  /vniac doctor
                </code>
                <p className="text-xs text-[#A7F3D0]/72">
                  Chẩn đoán lõi 80.2 KB, OS/arch &amp; VelocityA auto-OFF.
                </p>
              </div>
              <div className="space-y-1 sm:border-l sm:border-white/10 sm:pl-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#34D399]">
                  Webhook
                </div>
                <div className="font-mono text-xs font-semibold text-[#F5F0E6]">
                  Discord Alert
                </div>
                <p className="text-xs text-[#A7F3D0]/72">
                  Gửi cảnh báo staff tức thì kèm VL &amp; độ tin cậy SPRT.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';
import { MaskedHeadline } from './MaskedHeadline';
import { playTabSelect, playUiTick } from '../utils/soundEngine';
import { TACTILE_SPRING } from '../utils/motion';

type WorkbenchTab = 'alerts' | 'doctor' | 'record' | 'api';

const TABS: { id: WorkbenchTab; label: string }[] = [
  { id: 'alerts', label: 'Staff Alerts' },
  { id: 'doctor', label: '/vniac doctor' },
  { id: 'record', label: '/vniac record' },
  { id: 'api', label: 'Java 21 API' },
];

const COPY_PAYLOAD: Record<WorkbenchTab, string> = {
  alerts: `[VNIAC] xPvP_Pro failed AimA (VL: 6) • SPRT 99.4% • 32ms
[VNIAC] CrystalKing_VN failed CrystalAuraA (VL: 4) • SPRT 97.8% • 41ms
[VNIAC] MaceRunner failed MaceSwapA (VL: 3) • SPRT 96.2% • 28ms`,
  doctor: `/vniac doctor
[OK] Native Rust/JNI: LOADED (80.2 KB)
[OK] OS: linux-x86_64 | Java 21+ | Paper 1.21.11
[OK] PacketEvents: ACTIVE (64-tick Zero-GC ring)
[OK] Security: RegisterNatives only • Layer 7 OBF verified
[AUTO] GrimAC detected -> VelocityA Auto-OFF`,
  record: `tick,player,check,dyaw,dpitch,gcd_err,sprt_llr,ping_ms
1041,xPvP_Pro,AimA,14.82,-1.14,0.0082,3.41,32
1042,xPvP_Pro,AimA,0.02,0.00,0.0001,4.18,32
1043,xPvP_Pro,AimA,-14.79,1.12,0.0081,4.92,32
# Saved: plugins/VNIAC/records/xPvP_Pro_20261228.csv`,
  api: `import vn.vniac.api.event.VniacFlagEvent;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;

public final class StaffBridge implements Listener {
    @EventHandler
    public void onFlag(VniacFlagEvent event) {
        if (event.getSprtConfidence() < 0.96) return;
        String msg = event.getPlayerName() + " failed "
            + event.getCheckName() + " (VL: " + event.getVl() + ")";
        discordWebhook.dispatch(msg, event.getPingMs());
    }
}`,
};

/**
 * Chapter 4 (LIVE WORKBENCH): Interactive server console with Staff Alerts,
 * /vniac doctor, /vniac record CSV output, Java 21 API snippet, and live Copy button.
 */
export const ServerWorkbench: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [tab, setTab] = useState<WorkbenchTab>('alerts');
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const gridY = useTransform(scrollYProgress, [0, 1], [16, -16]);

  const handleCopy = () => {
    playUiTick();
    navigator.clipboard?.writeText(COPY_PAYLOAD[tab]).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      id="workbench"
      ref={sectionRef}
      className="relative scroll-mt-16 bg-[#09090B] text-[#FAFAFA] py-20 sm:py-24 border-b border-white/[0.08] overflow-x-clip"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#10B981]">
              04 / LIVE WORKBENCH
            </div>
            <MaskedHeadline className="mt-2 font-arch text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-[-0.035em] leading-[1.08]">
              Thực Tế Ngay Trên Server Của Bạn
            </MaskedHeadline>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar border-b border-white/[0.08]">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playTabSelect();
                    setTab(t.id);
                    setCopied(false);
                  }}
                  className={`relative shrink-0 px-4 py-2.5 font-mono text-[11px] transition-colors whitespace-nowrap ${
                    active ? 'text-[#FAFAFA] font-semibold' : 'text-[#A1A1AA] hover:text-[#FAFAFA]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="workbench-active-tab"
                      transition={TACTILE_SPRING}
                      className="absolute inset-x-1 bottom-0 h-[2px] bg-[#10B981]"
                    />
                  )}
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <motion.div style={{ y: gridY }} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SpotlightCard className="lg:col-span-8 rounded-3xl flex flex-col min-h-[340px]">
            <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
              <span className="truncate">Paper 1.21.11 • vniac-v2.2.0-native.jar</span>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[10px] text-[#FAFAFA] hover:border-white/40 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-[#10B981]" />
                      <span className="text-[#10B981]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <span className="hidden sm:inline text-[#10B981]">● ONLINE</span>
              </div>
            </div>

            <div className="p-5 sm:p-7 flex-1 font-mono text-xs sm:text-[13px] leading-relaxed">
              {tab === 'alerts' && (
                <div className="space-y-3">
                  {[
                    {
                      user: 'xPvP_Pro',
                      check: 'AimA',
                      vl: 6,
                      prob: '99.4%',
                      ping: '32ms',
                      meta: 'GCD lock 0.0082° • snap-revert detected',
                    },
                    {
                      user: 'CrystalKing_VN',
                      check: 'CrystalAuraA',
                      vl: 4,
                      prob: '97.8%',
                      ping: '41ms',
                      meta: 'spawn-to-attack 18ms compensated • empty swing 0.04',
                    },
                    {
                      user: 'MaceRunner',
                      check: 'MaceSwapA',
                      vl: 3,
                      prob: '96.2%',
                      ping: '28ms',
                      meta: '1.21+ fall-smash swap timing variance 0.8ms',
                    },
                  ].map((a) => (
                    <div
                      key={a.user}
                      className="group p-4 rounded-xl border border-white/[0.08] bg-[#18181C]/75 hover:border-[#DC2626]/60 transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#DC2626] text-[#FAFAFA] text-[10px] font-bold">
                            VNIAC
                          </span>
                          <span className="text-[#FAFAFA] font-semibold">{a.user}</span>
                          <span className="text-[#EF4444]">failed {a.check}</span>
                          <span className="text-[#A1A1AA]">(VL: {a.vl})</span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px]">
                          <span className="text-[#F59E0B]">SPRT {a.prob}</span>
                          <span className="text-[#10B981]">{a.ping}</span>
                        </div>
                      </div>
                      <div className="mt-2 text-[11px] text-[#A1A1AA] group-hover:text-[#FAFAFA]/85 transition-colors">
                        {a.meta}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'doctor' && (
                <div className="space-y-2">
                  <div className="text-[#A1A1AA]">&gt; /vniac doctor</div>
                  <div className="text-[#10B981]">
                    [OK] Native Rust/JNI: LOADED (80.2 KB)
                  </div>
                  <div className="text-[#FAFAFA]">
                    [OK] OS: linux-x86_64 | Java 21+ | Paper 1.21.11
                  </div>
                  <div className="text-[#10B981]">
                    [OK] PacketEvents: ACTIVE (64-tick Zero-GC ring)
                  </div>
                  <div className="text-[#10B981]">
                    [OK] Security: RegisterNatives only • Layer 7 OBF verified
                  </div>
                  <div className="text-[#F59E0B]">
                    [AUTO] GrimAC detected -&gt; VelocityA Auto-OFF
                  </div>
                  <div className="pt-3 text-[#FAFAFA] font-semibold">
                    STATUS: HEALTHY • READY FOR PRODUCTION
                  </div>
                </div>
              )}

              {tab === 'record' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="text-[#10B981]">
                      &gt; /vniac record xPvP_Pro (64-Tick Capture)
                    </span>
                    <span className="text-[#A1A1AA]">CSV EXPORTED</span>
                  </div>
                  <pre className="p-4 rounded-xl bg-[#0B0B0F] border border-white/[0.08] text-[11px] sm:text-xs text-[#FAFAFA]/88 overflow-x-auto leading-relaxed">
{COPY_PAYLOAD.record}
                  </pre>
                  <div className="flex flex-wrap gap-2 text-[10.5px]">
                    <span className="px-2.5 py-1 rounded border border-white/10 text-[#A1A1AA]">
                      SPRT Peak: <span className="text-[#EF4444]">+4.92 LLR</span>
                    </span>
                    <span className="px-2.5 py-1 rounded border border-white/10 text-[#A1A1AA]">
                      Zero-GC Alloc: <span className="text-[#10B981]">0 bytes</span>
                    </span>
                  </div>
                </div>
              )}

              {tab === 'api' && (
                <div className="space-y-2.5">
                  <div className="text-[11px] text-[#A1A1AA]">
                    vn.vniac.api • Java 21+ Public Event Hook
                  </div>
                  <pre className="p-4 rounded-xl bg-[#0B0B0F] border border-white/[0.08] text-[11px] sm:text-xs text-[#FAFAFA]/90 overflow-x-auto leading-relaxed">
{COPY_PAYLOAD.api}
                  </pre>
                </div>
              )}
            </div>
          </SpotlightCard>

          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            <SpotlightCard className="rounded-3xl p-6">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#EF4444]">
                COMMAND SUITE
              </div>
              <div className="mt-4 space-y-3 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-[#FAFAFA]">/vniac doctor</span>
                  <span className="text-[#A1A1AA]">Diagnostics</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FAFAFA]">/vniac record</span>
                  <span className="text-[#A1A1AA]">64T CSV Log</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#FAFAFA]">/vniac reload</span>
                  <span className="text-[#A1A1AA]">Hot Config</span>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard className="rounded-3xl p-6">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#10B981]">
                COEXISTENCE MATRIX
              </div>
              <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px]">
                {['GrimAC', 'Polar', 'Intave', 'Matrix', 'Vulcan'].map((ac) => (
                  <span
                    key={ac}
                    className="px-2.5 py-1 rounded border border-white/[0.12] bg-[#18181C] text-[#FAFAFA]"
                  >
                    {ac}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-[#A1A1AA] leading-relaxed">
                VelocityA mặc định TẮT và tự ngắt hoàn toàn khi phát hiện anti-cheat di chuyển.
              </p>
            </SpotlightCard>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

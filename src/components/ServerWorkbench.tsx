import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';
import { SAMPLE_CONFIG_YAML } from '../data/vniacData';
import { playTabSelect, playUiTick } from '../utils/soundEngine';
import { EXPO_OUT, TACTILE_SPRING } from '../utils/motion';

type WorkbenchTab = 'alerts' | 'doctor' | 'webhook' | 'config';

const TABS: { id: WorkbenchTab; label: string }[] = [
  { id: 'alerts', label: 'Staff Alerts' },
  { id: 'doctor', label: '/vniac doctor' },
  { id: 'webhook', label: 'Discord Webhook' },
  { id: 'config', label: 'config.yml' },
];

/**
 * Chapter 4: Architectural elevated Bento workbench with `layoutId` sliding tabs
 * and cursor-tracking specular highlights.
 */
export const ServerWorkbench: React.FC = () => {
  const [tab, setTab] = useState<WorkbenchTab>('alerts');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    playUiTick();
    navigator.clipboard?.writeText(SAMPLE_CONFIG_YAML).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      id="workbench"
      className="relative scroll-mt-16 bg-[#09090B] text-[#FAFAFA] py-20 sm:py-28 border-b border-white/[0.08]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: EXPO_OUT }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
        >
          <div>
            <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#10B981]">
              04 / LIVE SERVER WORKBENCH
            </div>
            <h2 className="mt-2 font-arch text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em]">
              Thực Tế Ngay Trên Server Của Bạn
            </h2>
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
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SpotlightCard className="lg:col-span-8 rounded-3xl flex flex-col min-h-[340px]">
            <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
              <span>Paper 1.21.11 • vniac-v2.2.0-native.jar</span>
              <span className="text-[#10B981]">● ONLINE</span>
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
                          <span className="text-[#FAFAFA] font-semibold">
                            {a.user}
                          </span>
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
                <div className="space-y-1.5">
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

              {tab === 'webhook' && (
                <div className="rounded-xl bg-[#18181C] border-l-4 border-[#DC2626] p-5 max-w-xl font-sans">
                  <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
                    <span className="font-semibold text-[#FAFAFA]">VNIAC Alert Bot</span>
                    <span>Paper 1.21.11+</span>
                  </div>
                  <div className="mt-2 text-base font-bold text-[#FAFAFA]">
                    AimA Flag — xPvP_Pro (VL: 6)
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-[#A1A1AA]">SPRT Confidence</div>
                      <div className="font-mono text-[#EF4444] mt-0.5">99.4%</div>
                    </div>
                    <div>
                      <div className="text-[#A1A1AA]">Latency / TPS</div>
                      <div className="font-mono text-[#10B981] mt-0.5">32ms • 20.0 TPS</div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[11px] text-[#A1A1AA]">
                    /vniac record xPvP_Pro • VNIAC v2.2.0 Native
                  </div>
                </div>
              )}

              {tab === 'config' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[#A1A1AA] text-[11px]">
                      plugins/VNIAC/config.yml
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 text-[11px] text-[#A1A1AA] hover:text-[#FAFAFA]"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#10B981]" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="text-xs text-[#FAFAFA]/85 overflow-x-auto leading-relaxed">
                    {SAMPLE_CONFIG_YAML}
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
              <p className="mt-3 text-sm text-[#A1A1AA] leading-relaxed">
                Tự động tắt <code className="font-mono text-[#FAFAFA]">VelocityA</code> khi chạy song song:
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px]">
                {['GrimAC', 'Polar', 'Intave', 'Matrix', 'Vulcan'].map((ac) => (
                  <span
                    key={ac}
                    className="px-2.5 py-1 rounded border border-white/[0.12] bg-[#18181C] text-[#FAFAFA]/85"
                  >
                    {ac}
                  </span>
                ))}
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </section>
  );
};

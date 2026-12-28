import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { SAMPLE_CONFIG_YAML } from '../data/vniacData';
import { playTabSelect, playUiTick } from '../utils/soundEngine';

type WorkbenchTab = 'alerts' | 'doctor' | 'webhook' | 'config';

const TABS: { id: WorkbenchTab; label: string }[] = [
  { id: 'alerts', label: 'Staff Alerts' },
  { id: 'doctor', label: '/vniac doctor' },
  { id: 'webhook', label: 'Discord Webhook' },
  { id: 'config', label: 'config.yml' },
];

/**
 * Chapter 4: Architectural dark Bento workbench showcasing authentic VNIAC v2.2.0 outputs.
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
      className="relative scroll-mt-16 bg-[#111115] text-[#F4F2ED] py-20 sm:py-24 border-b border-white/[0.08]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#10B981]">
              04 / LIVE SERVER WORKBENCH
            </div>
            <h2 className="mt-2 font-arch text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em]">
              Thực Tế Ngay Trên Server Của Bạn
            </h2>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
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
                  className={`shrink-0 rounded-full px-4 py-2 border font-mono text-[11px] transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#F4F2ED] text-[#09090B] border-[#F4F2ED] font-semibold'
                      : 'bg-[#09090B] text-[#F4F2ED]/65 border-white/15 hover:border-white/40 hover:text-[#F4F2ED]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Architectural Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Primary live output pane */}
          <div className="lg:col-span-8 rounded-3xl border border-white/[0.1] bg-[#09090B] overflow-hidden flex flex-col min-h-[340px]">
            <div className="px-5 py-3.5 border-b border-white/[0.08] flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#F4F2ED]/45">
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
                      className="group p-4 rounded-xl border border-white/[0.08] bg-[#111115] hover:border-[#DC2626]/60 transition-colors"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#DC2626] text-[#F4F2ED] text-[10px] font-bold">
                            VNIAC
                          </span>
                          <span className="text-[#F4F2ED] font-semibold">
                            {a.user}
                          </span>
                          <span className="text-[#EF4444]">failed {a.check}</span>
                          <span className="text-[#F4F2ED]/50">(VL: {a.vl})</span>
                        </div>
                        <div className="flex items-center gap-3 text-[11px]">
                          <span className="text-[#F59E0B]">SPRT {a.prob}</span>
                          <span className="text-[#10B981]">{a.ping}</span>
                        </div>
                      </div>
                      <div className="mt-2 text-[11px] text-[#F4F2ED]/48 group-hover:text-[#F4F2ED]/78 transition-colors">
                        {a.meta}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'doctor' && (
                <div className="space-y-1.5">
                  <div className="text-[#94A3B8]">&gt; /vniac doctor</div>
                  <div className="text-[#10B981]">
                    [OK] Native Rust/JNI: LOADED (80.2 KB)
                  </div>
                  <div className="text-[#F4F2ED]">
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
                  <div className="pt-3 text-[#F4F2ED] font-semibold">
                    STATUS: HEALTHY • READY FOR PRODUCTION
                  </div>
                </div>
              )}

              {tab === 'webhook' && (
                <div className="rounded-xl bg-[#18191D] border-l-4 border-[#DC2626] p-5 max-w-xl font-sans">
                  <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                    <span className="font-semibold text-[#F4F2ED]">VNIAC Alert Bot</span>
                    <span>Paper 1.21.11+</span>
                  </div>
                  <div className="mt-2 text-base font-bold text-[#F4F2ED]">
                    AimA Flag — xPvP_Pro (VL: 6)
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-[#94A3B8]">SPRT Confidence</div>
                      <div className="font-mono text-[#EF4444] mt-0.5">99.4%</div>
                    </div>
                    <div>
                      <div className="text-[#94A3B8]">Latency / TPS</div>
                      <div className="font-mono text-[#10B981] mt-0.5">32ms • 20.0 TPS</div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[11px] text-[#94A3B8]">
                    /vniac record xPvP_Pro • VNIAC v2.2.0 Native
                  </div>
                </div>
              )}

              {tab === 'config' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[#F4F2ED]/50 text-[11px]">
                      plugins/VNIAC/config.yml
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 text-[11px] text-[#F4F2ED]/75 hover:text-[#F4F2ED]"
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
                  <pre className="text-xs text-[#F4F2ED]/82 overflow-x-auto leading-relaxed">
                    {SAMPLE_CONFIG_YAML}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Right compact metric bento stack */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            <div className="rounded-3xl border border-white/[0.1] bg-[#09090B] p-6">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#EF4444]">
                COMMAND SUITE
              </div>
              <div className="mt-4 space-y-2.5 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-[#F4F2ED]">/vniac doctor</span>
                  <span className="text-[#F4F2ED]/45">Diagnostics</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#F4F2ED]">/vniac record</span>
                  <span className="text-[#F4F2ED]/45">64T CSV Log</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#F4F2ED]">/vniac reload</span>
                  <span className="text-[#F4F2ED]/45">Hot Config</span>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/[0.1] bg-[#09090B] p-6">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#10B981]">
                COEXISTENCE MATRIX
              </div>
              <p className="mt-3 text-sm text-[#F4F2ED]/70 leading-relaxed">
                Tự động tắt <code className="font-mono text-[#F4F2ED]">VelocityA</code> khi chạy song song:
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px]">
                {['GrimAC', 'Polar', 'Intave', 'Matrix', 'Vulcan'].map((ac) => (
                  <span
                    key={ac}
                    className="px-2.5 py-1 rounded border border-white/15 bg-white/[0.04] text-[#F4F2ED]/82"
                  >
                    {ac}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

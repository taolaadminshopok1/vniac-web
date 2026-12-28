import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { VniacMascot } from './VniacMascot';
import { SAMPLE_CONFIG_YAML } from '../data/vniacData';
import { playKeyThock, playScanBlip, playToggleSnap } from '../utils/soundEngine';

type PreviewTab = 'alert' | 'doctor' | 'webhook' | 'config';

const TABS: { id: PreviewTab; label: string }[] = [
  { id: 'alert', label: 'Staff Alert' },
  { id: 'doctor', label: '/vniac doctor' },
  { id: 'webhook', label: 'Discord Webhook' },
  { id: 'config', label: 'config.yml' },
];

/**
 * High-contrast cool slate-violet editorial showcase showing authentic in-game
 * Paper 1.21.11+ Staff Alerts, /vniac doctor, Discord Webhook, and config.yml.
 */
export const ChapterServerPreview: React.FC = () => {
  const [tab, setTab] = useState<PreviewTab>('alert');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    playKeyThock();
    navigator.clipboard?.writeText(SAMPLE_CONFIG_YAML).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      id="server-preview"
      className="relative bg-gradient-to-b from-[#C4B5FD] via-[#D8CEF9] to-[#E2E8F0] text-[#0A0A0C] py-20 sm:py-28 border-t border-black/10"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="max-w-2xl mb-12">
          <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#4C1D95] font-semibold">
            LIVE SERVER CONSOLE &amp; STAFF HUD
          </div>
          <h2 className="mt-2 text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-[#0A0A0C]">
            Thực Tế Ngay Trên Server Của Bạn
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#1E293B] leading-relaxed">
            Hoạt động sạch sẽ trên Java 21+ • Paper, Purpur &amp; Folia 1.20–1.21.11+. Xem trước cảnh báo staff thực chiến, kết quả <code className="font-mono font-semibold">/vniac doctor</code> và embed Discord.
          </p>
        </div>

        {/* Dark Obsidian Server Console Window with perched pixel mascot */}
        <div className="relative">
          {/* Perched VNIAC Shield-Golem Mini Mascot on top-right window edge */}
          <div className="hidden sm:block absolute -top-[44px] right-7 z-20">
            <VniacMascot
              size={52}
              onClick={() => playScanBlip()}
              title="Nhấn mascot VNIAC"
            />
          </div>

          <div className="rounded-2xl bg-[#0B0C10] text-[#F5F0E6] border border-black/25 shadow-[0_28px_70px_rgba(15,23,42,0.3)] overflow-hidden">
            {/* Window Header & Live Tabs */}
            <div className="px-4 sm:px-6 py-3 border-b border-white/10 bg-[#12141C] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F0E6]/55">
                  Paper 1.21.11 • vniac-v2.2.0
                </span>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto">
                {TABS.map((t) => {
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        playToggleSnap();
                        setTab(t.id);
                      }}
                      className={`px-3 py-1.5 rounded-lg font-mono text-[11px] whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#DC2626] text-[#F5F0E6] font-semibold'
                          : 'text-[#F5F0E6]/60 hover:text-[#F5F0E6] hover:bg-white/5'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Window Output Body */}
            <div className="p-5 sm:p-7 min-h-[290px] font-mono text-xs sm:text-[13px] leading-relaxed">
              {tab === 'alert' && (
                <div className="space-y-3">
                  <div className="text-[#94A3B8] text-[11px] uppercase tracking-[0.14em] mb-3">
                    In-game Staff HUD (Hover để xem chi tiết &amp; click teleport)
                  </div>
                  {[
                    {
                      player: 'xPvP_Pro',
                      check: 'AimA',
                      vl: 'VL 6',
                      detail: 'GCD lock 0.0082° • snap-revert',
                      prob: 'SPRT 99.4%',
                      ping: '32ms',
                    },
                    {
                      player: 'CrystalKing_VN',
                      check: 'CrystalAuraA',
                      vl: 'VL 4',
                      detail: 'spawn->hit 18ms comp • empty 0.04',
                      prob: 'SPRT 97.8%',
                      ping: '41ms',
                    },
                    {
                      player: 'MaceRunner',
                      check: 'MaceSwapA',
                      vl: 'VL 3',
                      detail: '1.21+ fall-smash var 0.8ms',
                      prob: 'SPRT 96.2%',
                      ping: '28ms',
                    },
                  ].map((a) => (
                    <div
                      key={a.player}
                      className="group p-3.5 rounded-xl bg-[#11131A] border border-white/10 hover:border-[#DC2626]/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#DC2626] text-[#F5F0E6] text-[11px] font-bold">
                          VNIAC
                        </span>
                        <span className="text-[#F5F0E6] font-semibold">
                          {a.player}
                        </span>
                        <span className="text-[#F87171]">failed {a.check}</span>
                        <span className="text-[#94A3B8]">({a.vl})</span>
                        <span className="text-[#64748B] hidden md:inline">
                          — {a.detail}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px]">
                        <span className="text-emerald-400">{a.ping}</span>
                        <span className="text-[#FBBF24]">{a.prob}</span>
                        <span className="px-2 py-0.5 rounded border border-white/20 text-[#F5F0E6]/75 group-hover:bg-[#F5F0E6] group-hover:text-[#0A0A0C] transition-colors">
                          [TP]
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'doctor' && (
                <div className="space-y-1.5 bg-[#06070A] p-4 rounded-xl border border-white/10">
                  <div className="text-[#60A5FA]">&gt; /vniac doctor</div>
                  <div className="text-[#94A3B8]">
                    ──────────────────────────────
                  </div>
                  <div className="text-emerald-400">
                    [OK] Native Rust/JNI Core: LOADED (80.2 KB)
                  </div>
                  <div className="text-[#F5F0E6]">
                    [OK] Platform: linux-x86_64 | Java 21 | Paper 1.21.11
                  </div>
                  <div className="text-emerald-400">
                    [OK] Binding: RegisterNatives only (Layer 7 OBF verified)
                  </div>
                  <div className="text-emerald-400">
                    [OK] Hot Path: 64-tick Zero-GC ring buffer active
                  </div>
                  <div className="text-[#FBBF24]">
                    [AUTO] GrimAC detected -&gt; VelocityA Auto-OFF
                  </div>
                  <div className="text-emerald-400">
                    [OK] Active Combat Checks: AimA–D, CrystalAuraA, MaceSwapA, Reach/Hitbox/WallHit, Click/Totem
                  </div>
                  <div className="text-[#F5F0E6] pt-2 font-bold">
                    STATUS: HEALTHY • READY FOR PRODUCTION PVP
                  </div>
                </div>
              )}

              {tab === 'webhook' && (
                <div className="rounded-xl bg-[#1E1F22] border-l-4 border-[#DC2626] p-5 max-w-xl font-sans">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <VniacMascot size={24} />
                      <span className="font-semibold text-sm text-white">
                        VNIAC Guard Bot
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#5865F2] text-white">
                        APP
                      </span>
                    </div>
                    <span className="text-[11px] text-[#949BA4]">
                      Hôm nay 21:24
                    </span>
                  </div>
                  <div className="mt-3 text-sm font-bold text-[#F5F0E6]">
                    Combat Flag Detected — AimA (SNAP-REVERT)
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-[#949BA4] font-semibold">Player</div>
                      <div className="font-mono text-white mt-0.5">xPvP_Pro</div>
                    </div>
                    <div>
                      <div className="text-[#949BA4] font-semibold">SPRT Confidence</div>
                      <div className="font-mono text-[#F87171] mt-0.5">99.4% (VL 6)</div>
                    </div>
                    <div>
                      <div className="text-[#949BA4] font-semibold">Latency / TPS</div>
                      <div className="font-mono text-emerald-400 mt-0.5">32ms • 20.0 TPS</div>
                    </div>
                    <div>
                      <div className="text-[#949BA4] font-semibold">Server</div>
                      <div className="font-mono text-white mt-0.5">Paper 1.21.11+</div>
                    </div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] font-mono text-[#949BA4]">
                    VNIAC v2.2.0 Native • /vniac record xPvP_Pro
                  </div>
                </div>
              )}

              {tab === 'config' && (
                <div className="rounded-xl bg-[#06070A] border border-white/10 overflow-hidden">
                  <div className="px-4 py-2 border-b border-white/10 flex items-center justify-between">
                    <span className="text-[11px] text-[#94A3B8]">
                      plugins/VNIAC/config.yml
                    </span>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 text-[11px] text-[#F5F0E6]/75 hover:text-[#F5F0E6]"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 text-xs text-[#F5F0E6]/85 overflow-x-auto leading-relaxed">
                    {SAMPLE_CONFIG_YAML}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

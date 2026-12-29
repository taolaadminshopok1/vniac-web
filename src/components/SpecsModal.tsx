import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';
import {
  CHECK_GROUPS,
  COMMANDS_LIST,
  OS_TARGETS,
  PLATFORM_LABEL,
  PRODUCT_TAG,
  RELEASES_URL,
  SAMPLE_CONFIG_YAML,
} from '../data/vniacData';

export type SpecsTab = 'checks' | 'native' | 'commands' | 'coexistence' | 'csv';

interface SpecsModalProps {
  open: boolean;
  initialTab?: SpecsTab;
  onClose: () => void;
}

const SAMPLE_CSV_LOG = `tick,player,check,vl,delta_yaw,delta_pitch,gcd_err,ping_ms,sprt_prob,flag
1041,xPvP_Pro,AimA,1,4.82,1.15,0.0082,32,0.74,false
1042,xPvP_Pro,AimA,2,18.90,4.20,0.0001,32,0.88,false
1043,xPvP_Pro,AimA,4,0.01,0.00,0.0000,32,0.96,true
1044,xPvP_Pro,AimA,6,14.20,3.85,0.0001,32,0.994,true
1045,xPvP_Pro,VelocityA,0,0.00,0.00,0.0000,32,0.00,auto-off-grimac
1046,CrystalKing_VN,CrystalAuraA,4,2.14,0.92,0.0064,41,0.978,true`;

const TABS: { id: SpecsTab; label: string }[] = [
  { id: 'checks', label: 'Combat Checks' },
  { id: 'native', label: 'Native Core' },
  { id: 'commands', label: 'Commands & Config' },
  { id: 'coexistence', label: 'Coexistence & API' },
  { id: 'csv', label: 'Sample CSV' },
];

export const SpecsModal: React.FC<SpecsModalProps> = ({
  open,
  initialTab = 'checks',
  onClose,
}) => {
  const [tab, setTab] = useState<SpecsTab>(initialTab);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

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

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="VNIAC v2.2.0 Thông Số Kỹ Thuật"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-3xl max-h-[86vh] flex flex-col rounded-2xl border border-white/15 bg-[#0C0D12] text-[#F5F0E6] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#DC2626]">
                  TECHNICAL SPECIFICATIONS
                </div>
                <h2 className="text-lg font-semibold tracking-tight mt-0.5">
                  VNIAC — {PRODUCT_TAG}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-[#F5F0E6]/75 hover:text-[#F5F0E6] hover:border-white/40 transition-colors"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="px-5 sm:px-6 border-b border-white/10 flex gap-2 overflow-x-auto">
              {TABS.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`py-3 px-1.5 mr-4 font-mono text-[11px] uppercase tracking-[0.14em] whitespace-nowrap border-b-2 transition-colors ${
                      active
                        ? 'border-[#DC2626] text-[#F5F0E6]'
                        : 'border-transparent text-[#F5F0E6]/50 hover:text-[#F5F0E6]/85'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
              {tab === 'checks' && (
                <div className="divide-y divide-white/10 border border-white/10 rounded-xl overflow-hidden">
                  {CHECK_GROUPS.map((g) => (
                    <div
                      key={g.code}
                      className="p-4 bg-[#08090D] flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5"
                    >
                      <div className="sm:w-56 shrink-0 font-mono text-xs font-semibold text-[#F5F0E6]">
                        {g.code}
                      </div>
                      <p className="text-sm text-[#F5F0E6]/72 leading-relaxed">
                        {g.detail}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'native' && (
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { k: 'Lõi Thực Thi', v: <>Linux <span className="whitespace-nowrap">#![no_std]</span> Rust/JNI (~80.2 KB)</> },
                    { k: 'Phiên Bản Minecraft', v: PLATFORM_LABEL },
                    { k: 'Embedded OS', v: OS_TARGETS },
                    { k: 'JNI Binding', v: 'RegisterNatives only (Zero export leaks)' },
                    { k: 'Bảo Vệ Mã Máy', v: 'Layer 7 OBF, stripped symbols, anti-tamper' },
                    { k: 'Thống Kê', v: 'SPRT statistical engine (fader 1X → 4X)' },
                    { k: 'Bộ Nhớ Hot Path', v: 'Zero-GC 64-tick combat ring buffer' },
                    { k: 'Triển Khai', v: '1 file JAR duy nhất, không cần cài Rust' },
                  ].map((item) => (
                    <div
                      key={item.k}
                      className="p-4 rounded-xl border border-white/10 bg-[#08090D]"
                    >
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F0E6]/50">
                        {item.k}
                      </div>
                      <div className="mt-1.5 text-sm font-medium text-[#F5F0E6]">
                        {item.v}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'commands' && (
                <div className="space-y-4">
                  <div className="divide-y divide-white/10 border border-white/10 rounded-xl overflow-hidden">
                    {COMMANDS_LIST.map((c) => (
                      <div
                        key={c.cmd}
                        className="p-3.5 bg-[#08090D] flex items-start justify-between gap-4"
                      >
                        <div>
                          <code className="font-mono text-xs text-[#DC2626] font-semibold">
                            {c.cmd}
                          </code>
                          <p className="text-xs sm:text-sm text-[#F5F0E6]/70 mt-1">
                            {c.desc}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyText(c.cmd, c.cmd)}
                          className="shrink-0 p-2 rounded-lg border border-white/10 text-[#F5F0E6]/65 hover:text-[#F5F0E6] hover:border-white/30 transition-colors"
                          aria-label={`Copy ${c.cmd}`}
                        >
                          {copiedKey === c.cmd ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#06070A] overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F0E6]/55">
                        config.yml (preview)
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText('yaml', SAMPLE_CONFIG_YAML)}
                        className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F5F0E6]/70 hover:text-[#F5F0E6]"
                      >
                        {copiedKey === 'yaml' ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-4 font-mono text-xs leading-relaxed text-[#F5F0E6]/82 overflow-x-auto">
                      {SAMPLE_CONFIG_YAML}
                    </pre>
                  </div>
                </div>
              )}

              {tab === 'coexistence' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl border border-white/10 bg-[#08090D]">
                    <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#DC2626] font-semibold">
                      VelocityA Auto-Coexistence Matrix
                    </h3>
                    <p className="mt-2 text-sm text-[#F5F0E6]/74 leading-relaxed">
                      VNIAC tập trung duy nhất vào <strong>Combat Anti-Cheat</strong> (không bao gồm Fly, XRay, Nuker hay Scaffold). Khi khởi động, mô-đun phát hiện sẽ tự động tắt <code className="font-mono text-xs text-[#F5F0E6]">VelocityA</code> nếu gặp bất kỳ plugin nào sau đây:
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {['GrimAC', 'Polar', 'Intave', 'Matrix', 'Vulcan'].map((ac) => (
                        <span
                          key={ac}
                          className="font-mono text-xs px-3 py-1.5 rounded-full border border-white/15 bg-white/5 text-[#F5F0E6]"
                        >
                          {ac} → AUTO-OFF
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-white/10 bg-[#08090D]">
                    <h3 className="font-mono text-xs uppercase tracking-[0.15em] text-[#F5F0E6] font-semibold">
                      Public Java API (`vn.vniac.api`)
                    </h3>
                    <p className="mt-2 text-sm text-[#F5F0E6]/72 leading-relaxed">
                      Tích hợp trực tiếp với Discord alert, staff HUD hoặc hệ thống punishment riêng của cụm máy chủ Paper / Purpur / Folia thông qua gói <code className="font-mono text-xs text-[#F5F0E6]">vn.vniac.api</code>.
                    </p>
                  </div>
                </div>
              )}

              {tab === 'csv' && (
                <div className="rounded-xl border border-white/10 bg-[#06070A] overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-emerald-400">
                      /vniac record xPvP_Pro — sample.csv
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText('csv', SAMPLE_CSV_LOG)}
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F5F0E6]/70 hover:text-[#F5F0E6]"
                    >
                      {copiedKey === 'csv' ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 font-mono text-xs leading-relaxed text-emerald-200/90 overflow-x-auto">
                    {SAMPLE_CSV_LOG}
                  </pre>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 sm:px-6 py-4 border-t border-white/10 bg-[#08090D] flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F0E6]/50">
                {PLATFORM_LABEL}
              </span>
              <a
                href={RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-cream rounded-full px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>Mở GitHub Releases</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

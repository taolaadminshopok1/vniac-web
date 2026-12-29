import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { DotMatrixText } from './DotMatrixText';
import { MaskedHeadline } from './MaskedHeadline';
import { VniacLogo } from './VniacLogo';
import { FAQS, PLATFORM_LABEL, RELEASES_URL } from '../data/vniacData';
import { playTabSelect, playUiTick } from '../utils/soundEngine';
import type { SpecsTab } from './SpecsModal';

interface AlabasterCatalogProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

const CATALOG = [
  {
    id: 'open-test',
    stat: '12',
    sub: 'CHECKS',
    title: 'VNIAC Open-Test (v2.2.0)',
    desc: 'Trải nghiệm đầy đủ lõi Combat trên server test.',
    vnd: 'Miễn Phí',
    usd: 'Free',
    accent: false,
    note: 'GitHub Releases',
    noteUsd: 'GitHub Releases',
  },
  {
    id: 'pro',
    stat: '80.2KB',
    sub: 'NATIVE CORE',
    title: 'VNIAC Pro License',
    desc: 'Bản Native Rust/JNI 3-OS đầy đủ cho server PvP / SMP.',
    vnd: '299.000đ',
    usd: '$12',
    accent: true,
    note: '/ tháng • License Key',
    noteUsd: '/ month • License Key',
  },
  {
    id: 'network',
    stat: '0 GC',
    sub: 'HOT PATH',
    title: 'Network / Enterprise',
    desc: 'Cụm server lớn, tùy chỉnh cấu hình & hỗ trợ ưu tiên.',
    vnd: 'Liên Hệ',
    usd: 'Custom',
    accent: false,
    note: 'Multi-node Folia',
    noteUsd: 'Multi-node Folia',
  },
  {
    id: 'api',
    stat: 'API',
    sub: 'JAVA 21',
    title: 'Developer API (vn.vniac.api)',
    desc: 'Tích hợp thẳng vào plugin, bot Discord & bảng điều khiển riêng.',
    vnd: 'Đi Kèm Sẵn',
    usd: 'Included',
    accent: false,
    note: 'Public Package',
    noteUsd: 'Public Package',
  },
];

/**
 * Warm Alabaster Stone (#F4F2ED) architectural contrast catalog, FAQ & footer strip.
 */
export const AlabasterCatalog: React.FC<AlabasterCatalogProps> = ({
  onOpenSpecs,
}) => {
  const [currency, setCurrency] = useState<'VND' | 'USD'>('VND');
  const [openFaq, setOpenFaq] = useState<string | null>(FAQS[0].id);

  return (
    <section
      id="catalog"
      className="scroll-mt-16 bg-[#F4F2ED] text-[#09090B] border-t border-black/15"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-24">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-black/15">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
              05 / EDITIONS &amp; DEPLOYMENT
            </div>
            <MaskedHeadline className="mt-2 font-arch text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#09090B]">
              Các Phiên Bản &amp; Triển Khai
            </MaskedHeadline>
            <p className="mt-2 text-sm text-[#3F3F46] max-w-xl">
              {PLATFORM_LABEL}. Một file JAR duy nhất, không yêu cầu cài đặt Rust.
            </p>
          </div>

          <div
            className="inline-flex items-center self-start sm:self-auto rounded-full border border-black/20 p-1 bg-black/[0.03]"
            role="group"
            aria-label="Chọn tiền tệ"
          >
            {(['VND', 'USD'] as const).map((unit) => {
              const active = currency === unit;
              return (
                <button
                  key={unit}
                  type="button"
                  onClick={() => {
                    playTabSelect();
                    setCurrency(unit);
                  }}
                  className={`relative px-4 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? 'text-[#F4F2ED] font-semibold'
                      : 'text-[#09090B]/60 hover:text-[#09090B]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-currency-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                      className="absolute inset-0 rounded-full bg-[#09090B]"
                    />
                  )}
                  <span className="relative z-10">{unit}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Hairline Architectural Catalog Rows */}
        <div className="divide-y divide-black/15 border-b border-black/15">
          {CATALOG.map((item) => (
            <a
              key={item.id}
              href={RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playUiTick()}
              className="group py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-5 items-center hover:bg-black/[0.025] -mx-4 px-4 transition-colors"
            >
              <div className="md:col-span-3 flex flex-col gap-1.5">
                <span
                  className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                    item.accent ? 'text-[#DC2626]' : 'text-[#52525B]'
                  }`}
                >
                  {item.sub}
                </span>
                <DotMatrixText
                  text={item.stat}
                  dotSize={3.2}
                  gap={1.2}
                  color={item.accent ? '#DC2626' : '#09090B'}
                  dimColor="rgba(9,9,11,0.1)"
                  glow={false}
                />
              </div>

              <div className="md:col-span-6">
                <h3 className="font-arch text-xl sm:text-2xl font-bold tracking-tight text-[#09090B] group-hover:text-[#DC2626] transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-[#3F3F46]">{item.desc}</p>
              </div>

              <div className="md:col-span-3 md:text-right">
                <div className="font-mono text-xl sm:text-2xl font-bold text-[#09090B]">
                  {currency === 'VND' ? item.vnd : item.usd}
                </div>
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#52525B] inline-flex items-center gap-1 mt-0.5">
                  <span>{currency === 'VND' ? item.note : item.noteUsd}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* 5 Practical Server-Owner FAQs */}
        <div
          id="faq"
          className="pt-20 pb-16 border-b border-black/15 grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          <div className="lg:col-span-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
              FAQ / VẬN HÀNH
            </div>
            <h2 className="mt-2 font-arch text-2xl sm:text-3xl font-bold tracking-tight">
              Câu Hỏi Từ Chủ Server
            </h2>
            <p className="mt-3 text-sm text-[#3F3F46] leading-relaxed">
              Thông tin kỹ thuật thực tế về Paper/Folia 1.21.11+, GrimAC coexistence, lõi native 3-OS và <code className="font-mono font-semibold text-[#09090B]">/vniac record</code>.
            </p>
            <button
              type="button"
              onClick={() => {
                playUiTick();
                onOpenSpecs('commands');
              }}
              className="mt-6 rounded-full border border-black/25 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#09090B] hover:bg-[#09090B] hover:text-[#F4F2ED] transition-colors"
            >
              Xem Commands &amp; Config
            </button>
          </div>

          <div className="lg:col-span-8 divide-y divide-black/15 border-y border-black/15">
            {FAQS.map((item) => {
              const open = openFaq === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      playTabSelect();
                      setOpenFaq(open ? null : item.id);
                    }}
                    aria-expanded={open}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left group"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#09090B] group-hover:text-[#DC2626] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#52525B] transition-transform ${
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
                        <p className="pb-5 text-sm text-[#3F3F46] leading-relaxed max-w-2xl">
                          {item.answer.split('#![no_std]').map((part, idx, arr) => (
                            <React.Fragment key={idx}>
                              {part}
                              {idx < arr.length - 1 && (
                                <span className="whitespace-nowrap font-mono font-medium text-[#09090B]">
                                  #![no_std]
                                </span>
                              )}
                            </React.Fragment>
                          ))}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3-Step Install Strip */}
        <div className="pt-14 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#52525B]">
                CÁCH CÀI ĐẶT • 3 BƯỚC
              </div>
              <h3 className="mt-2 font-arch text-2xl sm:text-3xl font-bold tracking-tight">
                Thả JAR vào plugins/. Lõi Native tự nạp.
              </h3>
            </div>

            <a
              href={RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playUiTick()}
              className="shrink-0 self-start md:self-auto rounded-full bg-[#09090B] text-[#F4F2ED] px-7 py-3.5 text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#DC2626] transition-colors"
            >
              <span>Mở GitHub Releases</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-black/15 divide-y md:divide-y-0 md:divide-x divide-black/15 bg-black/[0.015]">
            {[
              {
                num: '01',
                title: 'Tải 1 File JAR',
                desc: 'Tải bản v2.2.0 Native mới nhất từ GitHub Releases — tích hợp sẵn Linux x64, ARM64 & Windows x64.',
              },
              {
                num: '02',
                title: 'Thả vào plugins/',
                desc: 'Sao chép .jar vào thư mục plugins/ trên Paper, Purpur hoặc Folia 1.20–1.21.11+ (Java 21+).',
              },
              {
                num: '03',
                title: 'Chạy /vniac doctor',
                desc: 'Xác nhận lõi Rust 80.2 KB đã nạp, PacketEvents hoạt động và GrimAC/Polar coexistence an toàn.',
              },
            ].map((s) => (
              <div key={s.num} className="p-6 space-y-2">
                <div className="font-mono text-xs font-bold text-[#DC2626]">{s.num}</div>
                <div className="font-arch text-lg font-bold text-[#09090B]">{s.title}</div>
                <p className="text-sm text-[#3F3F46] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Minimal Dark Copyright Strip */}
      <footer className="bg-[#09090B] text-[#F4F2ED] border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <VniacLogo />
          <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F4F2ED]/60">
            <a
              href={RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F4F2ED]"
            >
              GitHub Releases
            </a>
            <button
              type="button"
              onClick={() => {
                playUiTick();
                onOpenSpecs('csv');
              }}
              className="hover:text-[#F4F2ED]"
            >
              Sample CSV
            </button>
            <button
              type="button"
              onClick={() => {
                playUiTick();
                onOpenSpecs('commands');
              }}
              className="hover:text-[#F4F2ED]"
            >
              Docs
            </button>
          </div>
          <div className="font-mono text-[11px] text-[#F4F2ED]/45">
            © 2026 VNIAC. All Rights Reserved.
          </div>
        </div>
      </footer>
    </section>
  );
};

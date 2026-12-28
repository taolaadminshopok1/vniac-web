import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { DotMatrixText } from './DotMatrixText';
import { VniacLogo } from './VniacLogo';
import { FAQS, PLATFORM_LABEL, RELEASES_URL } from '../data/vniacData';
import { playKeyThock, playToggleSnap } from '../utils/soundEngine';
import type { SpecsTab } from './SpecsModal';

interface ChapterCatalogProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

const CATALOG_ROWS = [
  {
    id: 'open-test',
    stat: '12',
    statSub: 'CHECKS',
    tileBg: '#11131B',
    statColor: '#F5F0E6',
    title: 'VNIAC Open-Test (v2.2.0)',
    desc: 'Trải nghiệm đầy đủ lõi Combat trên server test.',
    priceVnd: 'Miễn Phí',
    priceUsd: 'Free',
    note: 'GitHub Releases',
    href: RELEASES_URL,
  },
  {
    id: 'pro',
    stat: '80KB',
    statSub: 'RUST / JNI',
    tileBg: '#DC2626',
    statColor: '#0A0A0C',
    title: 'VNIAC Pro License',
    desc: 'Bản Native Rust/JNI 3-OS đầy đủ cho server PvP / SMP.',
    priceVnd: '299.000đ',
    priceUsd: '$12',
    note: '/ tháng (placeholder)',
    href: RELEASES_URL,
  },
  {
    id: 'network',
    stat: '0GC',
    statSub: '64-TICK',
    tileBg: '#0A1C40',
    statColor: '#F5F0E6',
    title: 'Network / Enterprise',
    desc: 'Cụm server lớn, tùy chỉnh cấu hình & hỗ trợ ưu tiên.',
    priceVnd: 'Liên Hệ',
    priceUsd: 'Custom',
    note: 'Velocity / Folia',
    href: RELEASES_URL,
  },
  {
    id: 'api',
    stat: 'API',
    statSub: 'JAVA 21',
    tileBg: '#10B981',
    statColor: '#052E16',
    title: 'Developer API (vn.vniac.api)',
    desc: 'Tích hợp thẳng vào plugin, bot Discord & bảng điều khiển riêng.',
    priceVnd: 'Đi Kèm Sẵn',
    priceUsd: 'Included',
    note: 'Public Package',
    href: RELEASES_URL,
  },
];

/**
 * Editorial warm-cream (#FAF0E4) catalog pricing, FAQ, and installation block.
 */
export const ChapterCatalog: React.FC<ChapterCatalogProps> = ({
  onOpenSpecs,
}) => {
  const [currency, setCurrency] = useState<'VND' | 'USD'>('VND');
  const [openFaq, setOpenFaq] = useState<string | null>(FAQS[0].id);

  return (
    <section
      id="catalog"
      className="relative bg-[#FAF0E4] text-[#0A0A0C] border-t border-black/15"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24">
        {/* Catalog Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-black/15">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DC2626] font-semibold mb-2">
              06 / EDITIONS &amp; CATALOG
            </div>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.04]">
              Các Phiên Bản, Lõi Native &amp; API
            </h2>
            <p className="mt-3 text-sm text-[#3F3F46] max-w-xl">
              {PLATFORM_LABEL}. Chọn đúng bản triển khai — không quảng cáo thừa, không module ngoài Combat.
            </p>
          </div>

          <div
            className="inline-flex items-center self-start sm:self-auto rounded-full border border-black/20 p-1 bg-white/60"
            role="group"
            aria-label="Chọn đơn vị tiền tệ"
          >
            {(['VND', 'USD'] as const).map((unit) => {
              const active = currency === unit;
              return (
                <button
                  key={unit}
                  type="button"
                  onClick={() => {
                    playToggleSnap();
                    setCurrency(unit);
                  }}
                  className={`px-4 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? 'bg-[#0A0A0C] text-[#FAF0E4] font-semibold'
                      : 'text-[#0A0A0C]/65 hover:text-[#0A0A0C]'
                  }`}
                >
                  {unit}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Horizontal Magazine Catalog Rows */}
        <div className="divide-y divide-black/15 border-b border-black/15">
          {CATALOG_ROWS.map((row) => (
            <a
              key={row.id}
              href={row.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playKeyThock()}
              className="group py-7 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-center hover:bg-black/[0.03] -mx-4 px-4 transition-colors"
            >
              {/* Left bold color studio square with giant crisp Dot-Matrix stat */}
              <div className="md:col-span-4 lg:col-span-3">
                <div
                  className="aspect-[16/10] sm:aspect-square w-full max-w-[240px] rounded-2xl p-5 flex flex-col justify-between shadow-sm group-hover:scale-[1.02] transition-transform"
                  style={{ backgroundColor: row.tileBg }}
                >
                  <span
                    className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-75"
                    style={{ color: row.statColor }}
                  >
                    {row.statSub}
                  </span>
                  <DotMatrixText
                    text={row.stat}
                    dotSize={4.2}
                    gap={1.5}
                    color={row.statColor}
                    dimColor={
                      row.statColor === '#0A0A0C' || row.statColor === '#052E16'
                        ? 'rgba(0,0,0,0.12)'
                        : 'rgba(245,240,230,0.14)'
                    }
                    glow={false}
                  />
                </div>
              </div>

              {/* Right title, description, price */}
              <div className="md:col-span-8 lg:col-span-9 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl sm:text-2xl lg:text-[28px] font-bold tracking-[-0.025em] text-[#0A0A0C] group-hover:text-[#DC2626] transition-colors">
                    {row.title}
                  </h3>
                  <p className="mt-1.5 text-sm sm:text-base text-[#3F3F46]">
                    {row.desc}
                  </p>
                </div>
                <div className="sm:text-right shrink-0">
                  <div className="font-mono text-xl sm:text-2xl font-bold text-[#0A0A0C]">
                    {currency === 'VND' ? row.priceVnd : row.priceUsd}
                  </div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#52525B] inline-flex items-center gap-1 mt-0.5">
                    <span>{row.note}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </a>
          ))}
        </div>

        {/* FAQ Accordion Block (#faq) */}
        <div
          id="faq"
          className="pt-20 pb-16 border-b border-black/15 grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          <div className="lg:col-span-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DC2626] font-semibold mb-2">
              FAQ / VẬN HÀNH
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A0A0C]">
              Câu Hỏi Thường Gặp
            </h2>
            <p className="mt-3 text-sm text-[#3F3F46] leading-relaxed">
              Giải đáp nhanh trước khi cài đặt lên Paper, Purpur hoặc Folia 1.21.11+.
            </p>
            <button
              type="button"
              onClick={() => {
                playKeyThock();
                onOpenSpecs('commands');
              }}
              className="mt-6 rounded-full border border-black/25 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#0A0A0C] hover:bg-[#0A0A0C] hover:text-[#FAF0E4] transition-colors"
            >
              Xem Commands &amp; Config
            </button>
          </div>

          <div className="lg:col-span-8 divide-y divide-black/15 border-y border-black/15">
            {FAQS.map((item) => {
              const isOpen = openFaq === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      playToggleSnap();
                      setOpenFaq(isOpen ? null : item.id);
                    }}
                    aria-expanded={isOpen}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left group"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#0A0A0C] group-hover:text-[#DC2626] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#52525B] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#DC2626]' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 text-sm text-[#3F3F46] leading-relaxed max-w-2xl">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Clean "Cách Cài Đặt & Nhận Plugin" Footer Block */}
        <div className="pt-16 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#52525B] mb-2">
              CÁCH CÀI ĐẶT &amp; NHẬN PLUGIN
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#0A0A0C]">
              Thả JAR vào plugins/. Lõi Native tự chạy.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#3F3F46] leading-relaxed">
              Tải bản mới nhất trên GitHub Releases hoặc mở ticket Discord, thả file{' '}
              <code className="font-mono font-semibold text-[#0A0A0C]">.jar</code> vào thư mục{' '}
              <code className="font-mono font-semibold text-[#0A0A0C]">plugins/</code> trên Paper/Purpur/Folia 1.20–1.21.11+ là lõi Native tự nạp ngay.
            </p>
          </div>
          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playKeyThock()}
            className="shrink-0 self-start md:self-auto rounded-full bg-[#0A0A0C] text-[#FAF0E4] px-7 py-3.5 text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#DC2626] transition-colors"
          >
            <span>Mở GitHub Releases</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Compact Dark Copyright Strip */}
      <footer className="bg-[#0A0A0C] text-[#F5F0E6] border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <VniacLogo />
          <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F0E6]/65">
            <a
              href={RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F5F0E6]"
            >
              GitHub Releases
            </a>
            <button
              type="button"
              onClick={() => {
                playKeyThock();
                onOpenSpecs('csv');
              }}
              className="hover:text-[#F5F0E6]"
            >
              Sample CSV
            </button>
            <button
              type="button"
              onClick={() => {
                playKeyThock();
                onOpenSpecs('commands');
              }}
              className="hover:text-[#F5F0E6]"
            >
              Docs
            </button>
          </div>
          <div className="font-mono text-[11px] text-[#F5F0E6]/50">
            © 2026 VNIAC. All Rights Reserved.
          </div>
        </div>
      </footer>
    </section>
  );
};

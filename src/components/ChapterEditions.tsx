import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import { DotMatrixText } from './DotMatrixText';
import { VniacLogo } from './VniacLogo';
import { EDITIONS, FAQS, PLATFORM_LABEL, RELEASES_URL } from '../data/vniacData';
import type { SpecsTab } from './SpecsModal';

interface ChapterEditionsProps {
  onOpenSpecs: (tab: SpecsTab) => void;
}

export const ChapterEditions: React.FC<ChapterEditionsProps> = ({
  onOpenSpecs,
}) => {
  const [currency, setCurrency] = useState<'VND' | 'USD'>('VND');
  const [openFaq, setOpenFaq] = useState<string | null>(FAQS[0].id);

  return (
    <section
      id="editions"
      className="relative bg-[#0A0A0C] text-[#F5F0E6] border-t border-white/15"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-20 sm:py-24">
        {/* Editions Header & VND/USD Switch */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-10 border-b border-white/15">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DC2626] mb-2">
              04 / EDITIONS &amp; DEPLOY
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em]">
              Triển Khai Ngay Trên Server PvP.
            </h2>
            <p className="mt-2 text-sm text-[#F5F0E6]/68 max-w-xl">
              {PLATFORM_LABEL}. Một file JAR duy nhất, không yêu cầu cài đặt Rust hay biên dịch native.
            </p>
          </div>

          <div
            className="inline-flex items-center self-start sm:self-auto rounded-full border border-white/15 p-1 bg-[#111216]"
            role="group"
            aria-label="Chọn đơn vị tiền tệ"
          >
            {(['VND', 'USD'] as const).map((unit) => {
              const active = currency === unit;
              return (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setCurrency(unit)}
                  className={`px-4 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? 'bg-[#F5F0E6] text-[#0A0A0C] font-semibold'
                      : 'text-[#F5F0E6]/60 hover:text-[#F5F0E6]'
                  }`}
                >
                  {unit}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Tactile Editions */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {EDITIONS.map((ed) => (
            <div
              key={ed.id}
              className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between bg-[#0E0F14] transition-colors ${
                ed.featured
                  ? 'border border-[#DC2626]'
                  : 'border border-white/15 hover:border-white/30'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5F0E6]/55">
                    {ed.tag}
                  </span>
                  {ed.featured && (
                    <span className="w-2 h-2 rounded-full bg-[#DC2626] redstone-led" />
                  )}
                </div>

                <h3 className="mt-2.5 text-2xl font-bold tracking-tight">
                  {ed.name}
                </h3>

                <div className="mt-5 py-4 px-4 rounded-xl bg-[#07070A] border border-white/10 flex items-center justify-between gap-4">
                  <DotMatrixText
                    text={ed.dotPrice}
                    dotSize={3.6}
                    gap={1.4}
                    color={ed.featured ? '#DC2626' : '#F5F0E6'}
                    dimColor="rgba(245,240,230,0.08)"
                  />
                  <div className="text-right">
                    <div className="font-mono text-base font-semibold text-[#F5F0E6]">
                      {currency === 'VND' ? ed.priceVnd : ed.priceUsd}
                    </div>
                    <div className="font-mono text-[10px] text-[#F5F0E6]/45">
                      {ed.period}
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-sm text-[#F5F0E6]/72 leading-relaxed">
                  {ed.description}
                </p>

                <ul className="mt-5 space-y-2.5">
                  {ed.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F5F0E6]/82"
                    >
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          ed.featured ? 'text-[#DC2626]' : 'text-[#F5F0E6]/55'
                        }`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-5 border-t border-white/10">
                <a
                  href={ed.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-full rounded-full px-5 py-3 text-sm font-semibold inline-flex items-center justify-center gap-1.5 ${
                    ed.featured ? 'pill-cream' : 'pill-ghost'
                  }`}
                >
                  <span>{ed.ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* 5 Practical Server-Owner FAQs */}
        <div className="mt-20 pt-14 border-t border-white/15 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4">
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DC2626] mb-2">
              FAQ / VẬN HÀNH
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Câu Hỏi Từ Chủ Server.
            </h2>
            <p className="mt-3 text-sm text-[#F5F0E6]/65 leading-relaxed">
              Các thông tin kỹ thuật thực tế về Folia 1.21.11+, khả năng đồng tồn tại với GrimAC/Polar, nạp lõi native 3-OS và công cụ ghi mẫu combat.
            </p>
            <button
              type="button"
              onClick={() => onOpenSpecs('commands')}
              className="mt-6 pill-ghost rounded-full px-4 py-2 text-xs font-mono uppercase tracking-[0.14em]"
            >
              Xem Commands &amp; Config
            </button>
          </div>

          <div className="lg:col-span-8 divide-y divide-white/15 border-y border-white/15">
            {FAQS.map((item) => {
              const isOpen = openFaq === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left group"
                  >
                    <span className="text-sm sm:text-base font-medium text-[#F5F0E6] group-hover:text-white transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#F5F0E6]/60 transition-transform duration-200 ${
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
                        <p className="pb-5 text-sm text-[#F5F0E6]/70 leading-relaxed max-w-2xl">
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
      </div>

      {/* Minimal Hardware Footer */}
      <footer className="border-t border-white/15 bg-[#070709]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <VniacLogo compact={false} />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F5F0E6]/45">
              Combat Anti-Cheat • Native Rust/JNI Core
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F0E6]/65">
            <a
              href={RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F5F0E6] transition-colors inline-flex items-center gap-1"
            >
              <span>GitHub Releases</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => onOpenSpecs('commands')}
              className="hover:text-[#F5F0E6] transition-colors"
            >
              Docs
            </button>
            <a
              href={RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#F5F0E6] transition-colors"
            >
              Discord
            </a>
          </div>

          <div className="font-mono text-[11px] text-[#F5F0E6]/45">
            © 2026 VNIAC. All Rights Reserved.
          </div>
        </div>
      </footer>
    </section>
  );
};

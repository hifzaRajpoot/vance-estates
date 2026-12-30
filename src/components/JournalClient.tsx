"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { JournalArticle } from "@/types/estate";
import {
  MODERN_SPRING,
  Reveal,
  RevealText,
  StaggerGrid,
  StaggerItem,
} from "@/components/MotionPrimitives";
import { lockBodyScroll } from "@/lib/scrollLock";

export function JournalClient({ articles }: { articles: JournalArticle[] }) {
  const searchParams = useSearchParams();
  const urlSlug = searchParams.get("article");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [dismissedUrlSlug, setDismissedUrlSlug] = useState<string | null>(null);

  const activeSlug =
    selectedSlug ?? (urlSlug && urlSlug !== dismissedUrlSlug ? urlSlug : null);
  const selected = activeSlug
    ? articles.find((a) => a.slug === activeSlug) ?? null
    : null;

  const closeModal = () => {
    setSelectedSlug(null);
    if (urlSlug) setDismissedUrlSlug(urlSlug);
  };

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedSlug(null);
        if (urlSlug) setDismissedUrlSlug(urlSlug);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const unlock = lockBodyScroll();
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      unlock();
    };
  }, [selected, urlSlug]);

  const leadArticle = articles[0];
  const gridArticles = articles.slice(1);

  const handleCardKeyDown = (e: React.KeyboardEvent, slug: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelectedSlug(slug);
    }
  };

  return (
    <div className="bg-[#F1F5F9] pt-28 min-h-screen">
      <section className="bg-white border-b border-slate-200/80 pb-14 pt-4">
        <div className="mx-auto max-w-7xl px-6 sm:px-8 space-y-3">
          <RevealText immediate>
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] text-xs font-semibold">
              Research &amp; Perspectives
            </span>
          </RevealText>
          <RevealText immediate delay={0.06}>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight">
              The Vance Journal
            </h1>
          </RevealText>
          <RevealText immediate delay={0.12}>
            <p className="text-base text-[#475569] max-w-2xl leading-relaxed">
              Cross-border market analysis, architectural essays, and private wealth insights from New York, London, and Geneva.
            </p>
          </RevealText>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 sm:px-8 py-14 sm:py-18 space-y-12">
        {leadArticle && (
          <Reveal>
            <article
              role="button"
              tabIndex={0}
              onClick={() => setSelectedSlug(leadArticle.slug)}
              onKeyDown={(e) => handleCardKeyDown(e, leadArticle.slug)}
              aria-label={`Read featured essay: ${leadArticle.title}`}
              className="group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] grid grid-cols-1 lg:grid-cols-2 bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
            >
              <div className="relative aspect-[16/10] lg:aspect-auto lg:min-h-[380px] overflow-hidden bg-[#F1F5F9]">
                <img
                  src={leadArticle.image}
                  alt={leadArticle.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-[11px] font-semibold text-[#0F172A] shadow-xs">
                  Featured Lead Essay
                </span>
              </div>

              <div className="p-8 sm:p-12 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="px-3 py-1 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] font-semibold">
                      {leadArticle.category}
                    </span>
                    <span className="text-[#475569]">{leadArticle.region}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-[#475569] inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {leadArticle.readTime}
                    </span>
                  </div>

                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-tight">
                    {leadArticle.title}
                  </h2>

                  <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                    {leadArticle.excerpt}
                  </p>
                </div>

                <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs font-medium text-[#475569]">
                    By <strong className="text-[#0F172A]">{leadArticle.author}</strong> · {leadArticle.publishedAt}
                  </span>
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0284C7] text-white text-xs font-semibold group-hover:bg-[#0EA5E9] transition-colors shadow-xs">
                    Read Full Essay <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </article>
          </Reveal>
        )}

        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold text-[#0F172A]">
              More Dispatches
            </h2>
            <span className="text-xs font-medium text-[#475569]">
              {gridArticles.length} additional essays
            </span>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {gridArticles.map((article) => (
              <StaggerItem key={article.slug} className="h-full">
                <article
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedSlug(article.slug)}
                  onKeyDown={(e) => handleCardKeyDown(e, article.slug)}
                  aria-label={`Read essay: ${article.title}`}
                  className="group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] h-full flex flex-col bg-white border border-slate-200/80 rounded-2xl p-2.5 card-lift"
                >
                  <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#F1F5F9]">
                    <img
                      src={article.image}
                      alt={article.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 flex flex-col flex-1 gap-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#0284C7] font-semibold">
                          {article.category}
                        </span>
                        <span className="text-[#475569] inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {article.readTime}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                        {article.title}
                      </h3>
                      <p className="text-sm text-[#475569] leading-relaxed line-clamp-2">
                        {article.excerpt}
                      </p>
                    </div>
                    <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-[#475569]">
                        {article.author} · {article.publishedAt}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#0284C7] font-semibold">
                        Read <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      <AnimatePresence>
        {selected && (
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="journal-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            />
            <motion.article
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14 }}
              transition={MODERN_SPRING}
              className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white text-[#0F172A] rounded-3xl shadow-2xl border border-slate-200"
            >
              <button
                type="button"
                onClick={closeModal}
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 border border-slate-200 text-[#0F172A] flex items-center justify-center hover:text-[#0284C7] cursor-pointer shadow-sm"
                aria-label="Close article"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="aspect-[16/8] overflow-hidden bg-[#F1F5F9]">
                <img
                  src={selected.image}
                  alt={selected.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-8 sm:p-10 space-y-5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#0EA5E9]/10 text-[#0284C7] font-semibold">
                    {selected.category}
                  </span>
                  <span className="text-[#475569]">{selected.region}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-[#475569]">{selected.publishedAt}</span>
                </div>
                <h2
                  id="journal-modal-title"
                  className="font-display text-3xl sm:text-4xl font-bold leading-tight text-[#0F172A]"
                >
                  {selected.title}
                </h2>
                <p className="text-xs font-medium text-[#475569]">
                  By {selected.author} · {selected.readTime}
                </p>
                <div className="h-px bg-slate-200" />
                <div className="space-y-4 text-base leading-relaxed text-[#475569]">
                  {selected.body.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            </motion.article>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

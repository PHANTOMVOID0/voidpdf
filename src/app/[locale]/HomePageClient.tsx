'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import {
  ArrowRight,
  Zap,
  Wrench,
  Lock,
  Sparkles,
  Edit,
  FileImage,
  FolderOpen,
  Settings,
  ShieldCheck,
  Star,
  LayoutGrid,
} from 'lucide-react';
import { ToolGrid } from '@/components/tools/ToolGrid';
import { getAllTools, getToolsByCategory, getPopularTools } from '@/config/tools';
import { type Locale } from '@/lib/i18n/config';
import { type ToolCategory } from '@/types/tool';

export interface HomePageClientProps {
  locale: Locale;
  localizedToolContent?: Record<string, { title: string; description: string; [key: string]: any }>;
  [key: string]: any;
}

/* =========================================================================
   Main VOID PDF Home Page Client
   ========================================================================= */
export default function HomePageClient({ locale, localizedToolContent }: HomePageClientProps) {
  const t = useTranslations();
  const allTools = getAllTools();
  const popularTools = getPopularTools();

  // Core Value Pillars
  const features = [
    {
      icon: ShieldCheck,
      titleKey: 'home.features.privacy.title',
      descriptionKey: 'home.features.privacy.description',
      badge: 'Zero-Trace',
      accentColor: 'text-emerald-400',
      glowBg: 'bg-emerald-950/30 border-emerald-800/40',
    },
    {
      icon: Zap,
      titleKey: 'home.features.free.title',
      descriptionKey: 'home.features.free.description',
      badge: '100% Free',
      accentColor: 'text-cyan-400',
      glowBg: 'bg-cyan-950/30 border-cyan-800/40',
    },
    {
      icon: Wrench,
      titleKey: 'home.features.powerful.title',
      descriptionKey: 'home.features.powerful.description',
      badge: 'WebAssembly',
      accentColor: 'text-purple-400',
      glowBg: 'bg-purple-950/30 border-purple-800/40',
    },
  ];

  // Category Icon Mapping
  const categoryIcons: Record<ToolCategory, typeof Edit> = {
    'edit-annotate': Edit,
    'convert-to-pdf': FileImage,
    'convert-from-pdf': FileImage,
    'organize-manage': FolderOpen,
    'optimize-repair': Settings,
    'secure-pdf': ShieldCheck,
  };

  const categoryTranslationKeys: Record<ToolCategory, string> = {
    'edit-annotate': 'editAnnotate',
    'convert-to-pdf': 'convertToPdf',
    'convert-from-pdf': 'convertFromPdf',
    'organize-manage': 'organizeManage',
    'optimize-repair': 'optimizeRepair',
    'secure-pdf': 'securePdf',
  };

  const categoryOrder: ToolCategory[] = [
    'edit-annotate',
    'convert-to-pdf',
    'convert-from-pdf',
    'organize-manage',
    'optimize-repair',
    'secure-pdf',
  ];

  return (
    <div className="min-h-screen flex flex-col text-zinc-100 selection:bg-purple-500 selection:text-white">

      <div className="flex-1 relative">
        {/* =================================================================
            HERO SECTION: the Grand Black Hole (fixed background) shows through
            ================================================================= */}
        <section
          className="relative min-h-[calc(100svh-4rem)] flex items-center justify-center py-16"
          aria-labelledby="hero-title"
        >
          <div className="container mx-auto px-4 relative z-10 pointer-events-none">
            <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
              {/* Event Horizon Badge */}
              <div className="inline-flex max-w-full items-center gap-2 px-4 py-1.5 mb-6 rounded-full bg-zinc-950/80 border border-purple-500/40 shadow-[0_0_20px_rgba(168,85,247,0.25)] backdrop-blur-xl pointer-events-auto hover:border-purple-400 transition-all">
                <Sparkles className="h-4 w-4 text-purple-400 animate-pulse" aria-hidden="true" />
                <span className="text-xs font-mono font-medium tracking-wider uppercase text-purple-300">
                  VOID PDF • ZERO-TRACE WASM ENGINE
                </span>
              </div>

              {/* Title with Cosmic Accretion Glow */}
              <h1
                id="hero-title"
                className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-6 [text-shadow:0_2px_32px_rgba(2,0,10,0.9)]"
              >
                <span className="text-white">{t('home.hero.title')} </span>
                <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-violet-300 to-cyan-400 empty:hidden">
                  {t('home.hero.highlight')}
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-zinc-300 mb-8 max-w-2xl mx-auto leading-relaxed font-normal [text-shadow:0_1px_18px_rgba(2,0,10,0.95)]">
                {t('home.hero.subtitle')}
              </p>

              {/* Interactive CTA Controls */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pointer-events-auto">
                <Link
                  href={`/${locale}/studio`}
                  className="inline-flex h-12 items-center justify-center gap-2.5 px-8 text-base bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-[0_0_25px_rgba(147,51,234,0.4)] hover:shadow-[0_0_35px_rgba(147,51,234,0.6)] transition-all hover:-translate-y-0.5 border border-purple-400/30"
                >
                  <Sparkles className="h-4 w-4 text-purple-200" aria-hidden="true" />
                  <span>{locale === 'zh' ? '进入 Studio 工作台' : 'Open PDF Studio'}</span>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/20 text-white leading-none">
                    WASM
                  </span>
                </Link>

                <Link
                  href={`/${locale}/tools`}
                  className="inline-flex h-12 items-center justify-center gap-2 px-7 text-base rounded-xl transition-all hover:-translate-y-0.5 bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900 text-zinc-200 font-medium backdrop-blur-md"
                >
                  <LayoutGrid className="h-4 w-4 text-purple-400" aria-hidden="true" />
                  <span>{t('home.hero.cta')}</span>
                </Link>

                <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 bg-zinc-950/80 px-4 py-3 rounded-xl border border-zinc-800/80 backdrop-blur-md shadow-inner">
                  <Lock className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span>{t('common.footer.privacyBadge')}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            VALUE PROPOSITIONS: Cosmic Glass Cards
            ================================================================= */}
        <section className="py-12 relative z-20" aria-label="Features">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={index}
                    className="relative group p-6 rounded-2xl bg-[#080811]/80 border border-zinc-800/80 hover:border-purple-500/50 transition-all duration-300 hover:shadow-[0_0_25px_rgba(147,51,234,0.15)] hover:-translate-y-1"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl border ${feature.glowBg} ${feature.accentColor}`}>
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <span className="text-[10px] font-mono tracking-wider uppercase text-zinc-400 bg-zinc-900 px-2.5 py-1 rounded-full border border-zinc-800">
                        {feature.badge}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-zinc-100 mb-2 group-hover:text-purple-300 transition-colors">
                      {t(feature.titleKey)}
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed font-normal">
                      {t(feature.descriptionKey)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* =================================================================
            POPULAR TOOLS SECTION: Glassmorphic Deck
            ================================================================= */}
        <section id="tools" className="py-16 bg-[#040409]/90 border-y border-zinc-900 scroll-mt-20" aria-labelledby="popular-tools-heading">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 mb-3 rounded-full bg-purple-950/50 border border-purple-800/50 text-purple-300">
                <Star className="h-3.5 w-3.5 text-purple-400 fill-purple-400" aria-hidden="true" />
                <span className="text-xs font-mono uppercase tracking-wider font-semibold">
                  {t('home.popularTools.badge')}
                </span>
              </div>
              <h2 id="popular-tools-heading" className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
                {t('home.popularTools.title')}
              </h2>
              <p className="text-zinc-400 max-w-2xl mx-auto text-sm sm:text-base">
                {t('home.popularTools.description')}
              </p>
            </div>

            <ToolGrid
              tools={popularTools}
              locale={locale as any}
              localizedToolContent={localizedToolContent}
            />
          </div>
        </section>

        {/* =================================================================
            FEATURED CATEGORY: Organize & Manage Showcase
            ================================================================= */}
        <section className="py-16" aria-labelledby="featured-tools-heading">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 border-b border-zinc-900 pb-6">
              <div className="max-w-2xl">
                <h2 id="featured-tools-heading" className="text-2xl sm:text-3xl font-bold text-white mb-2">
                  {t(`home.categories.${categoryTranslationKeys['organize-manage']}`)}
                </h2>
                <p className="text-zinc-400 text-sm sm:text-base">
                  {t(`home.categoriesDescription.${categoryTranslationKeys['organize-manage']}`)}
                </p>
              </div>
              <Link
                href={`/${locale}/tools`}
                className="group inline-flex h-9 items-center justify-center gap-2 px-4 text-sm rounded-lg bg-zinc-900/80 border border-zinc-800 hover:border-purple-500/50 text-zinc-300 hover:text-white font-medium transition-colors"
              >
                <span>{t('common.navigation.tools')}</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform text-purple-400" aria-hidden="true" />
              </Link>
            </div>

            <ToolGrid
              tools={getToolsByCategory('organize-manage').slice(0, 8)}
              locale={locale as any}
              localizedToolContent={localizedToolContent}
            />
          </div>
        </section>

        {/* =================================================================
            TOOL CATEGORIES MATRIX: Void Deep Index
            ================================================================= */}
        <section className="py-16 bg-[#040409]/90 border-t border-zinc-900" aria-labelledby="categories-heading">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 id="categories-heading" className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
                {t('home.categoriesSection.title')}
              </h2>
              <p className="text-zinc-400 max-w-2xl mx-auto text-sm sm:text-base">
                {t('home.categoriesSection.description', { count: allTools.length })}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {categoryOrder.map((category) => {
                const categoryTools = getToolsByCategory(category);
                const Icon = categoryIcons[category];
                const categoryName = t(`home.categories.${categoryTranslationKeys[category]}`);
                const categoryDescription = t(`home.categoriesDescription.${categoryTranslationKeys[category]}`);

                return (
                  <Link
                    key={category}
                    href={`/${locale}/tools?category=${category}`}
                    className="group"
                  >
                    <div className="p-5 h-full rounded-2xl bg-[#080811]/90 border border-zinc-800/80 hover:border-purple-500/60 hover:bg-[#0c0c16] transition-all duration-300 hover:shadow-[0_0_20px_rgba(147,51,234,0.15)] hover:-translate-y-1 flex flex-col justify-between">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-11 h-11 rounded-xl bg-purple-950/40 border border-purple-800/40 flex items-center justify-center group-hover:scale-105 group-hover:border-purple-500 transition-transform">
                          <Icon className="h-5 w-5 text-purple-300" aria-hidden="true" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-base text-zinc-100 mb-1 group-hover:text-purple-300 transition-colors">
                            {categoryName}
                          </h3>
                          <p className="text-xs text-zinc-400 line-clamp-2 mb-3 leading-relaxed">
                            {categoryDescription}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-zinc-900 text-xs font-mono">
                        <span className="text-purple-400 bg-purple-950/60 border border-purple-900/60 px-2 py-0.5 rounded-md">
                          {t('home.categoriesSection.toolsCount', { count: categoryTools.length })}
                        </span>
                        <span className="text-zinc-500 group-hover:text-zinc-300 transition-colors flex items-center gap-1">
                          Browse <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* =================================================================
            TELEMETRY & STATS: Deep-Space Metric Readout
            ================================================================= */}
        <section className="py-16 border-t border-zinc-900 bg-[#020205]/90" aria-label="Statistics">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div className="p-6 rounded-2xl bg-[#080811]/60 border border-zinc-900">
                <div className="text-3xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-violet-300 mb-1">
                  {allTools.length}+
                </div>
                <div className="text-xs font-mono font-medium text-zinc-500 uppercase tracking-wider">
                  {t('home.stats.pdfTools')}
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#080811]/60 border border-zinc-900">
                <div className="text-3xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-300 mb-1">
                  100%
                </div>
                <div className="text-xs font-mono font-medium text-zinc-500 uppercase tracking-wider">
                  {t('home.stats.freeToUse')}
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#080811]/60 border border-zinc-900">
                <div className="text-3xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-300 mb-1">
                  9
                </div>
                <div className="text-xs font-mono font-medium text-zinc-500 uppercase tracking-wider">
                  {t('home.stats.languages')}
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#080811]/60 border border-zinc-900">
                <div className="text-3xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300 mb-1">
                  0
                </div>
                <div className="text-xs font-mono font-medium text-zinc-500 uppercase tracking-wider">
                  {t('home.stats.filesUploaded')} (CLIENT MEMORY)
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

    </div>
  );
}
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, Layers, Shield, Globe, Cpu } from 'lucide-react';
import { locales, localeNames, type Locale } from '@/lib/i18n/config';

export interface HeaderProps {
  locale?: string;

  [key: string]: any;
}

export function Header({ locale = 'en' }: HeaderProps) {
  const pathname = usePathname();
  const [langOpen, setLangOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-black/40 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href={`/${locale}`} className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 via-violet-600 to-rose-500 p-0.5 flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-all">
            <div className="w-full h-full bg-black/80 rounded-[7px] flex items-center justify-center">
              <span className="text-white font-black text-sm tracking-tighter">V</span>
            </div>
          </div>
          <span className="text-xl font-extrabold tracking-tight text-white flex items-center">
            void<span className="text-purple-400">pdf</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            href={`/${locale}/tools`}
            className="text-sm font-medium text-zinc-300 hover:text-white transition-colors flex items-center gap-1.5"
          >
            <Layers className="w-4 h-4 text-purple-400" />
            Tools
          </Link>
          <Link
            href={`/${locale}/studio`}
            className="text-sm font-medium text-zinc-300 hover:text-white transition-colors flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4 text-rose-400" />
            Studio
          </Link>
          <Link
            href={`/${locale}/about`}
            className="text-sm font-medium text-zinc-300 hover:text-white transition-colors"
          >
            About
          </Link>
          <Link
            href={`/${locale}/faq`}
            className="text-sm font-medium text-zinc-300 hover:text-white transition-colors"
          >
            FAQ
          </Link>
        </nav>

        {/* Right Side Controls */}
        <div className="flex items-center gap-3">
          {/* Privacy Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
            <Shield className="w-3.5 h-3.5" />
            <span>100% In-Browser</span>
          </div>

          {/* Language Switcher */}
          <div className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-all flex items-center gap-1.5 text-xs font-medium"
            >
              <Globe className="w-4 h-4 text-purple-400" />
              <span className="uppercase">{locale}</span>
            </button>

            {langOpen && (
              <div className="absolute right-0 mt-2 w-48 max-h-64 overflow-y-auto py-1 rounded-xl bg-zinc-900/95 border border-white/10 shadow-2xl backdrop-blur-xl z-50">
                {locales.map((l) => (
                  <Link
                    key={l}
                    href={pathname && pathname.startsWith(`/${locale}`) ? pathname.replace(`/${locale}`, `/${l}`) : `/${l}`}
                    onClick={() => setLangOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 text-xs transition-colors ${
                      locale === l
                        ? 'bg-purple-600/20 text-purple-300 font-semibold'
                        : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span>{localeNames[l] || l}</span>
                    <span className="text-[10px] text-zinc-500 uppercase">{l}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
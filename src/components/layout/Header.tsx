'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, Layers, Shield, Globe, Cpu, Menu, X } from 'lucide-react';
import { VoidLogo } from '@/components/brand/VoidLogo';
import { locales, localeNames, type Locale } from '@/lib/i18n/config';

export interface HeaderProps {
  locale?: string;

  [key: string]: any;
}

export function Header({ locale = 'en' }: HeaderProps) {
  const pathname = usePathname();
  const [langOpen, setLangOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = [
    { href: `/${locale}/tools`, label: 'Tools', icon: <Layers className="w-4 h-4 text-purple-400" /> },
    { href: `/${locale}/studio`, label: 'Studio', icon: <Sparkles className="w-4 h-4 text-rose-400" /> },
    { href: `/${locale}/about`, label: 'About', icon: null },
    { href: `/${locale}/faq`, label: 'FAQ', icon: null },
  ];

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-black/40 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href={`/${locale}`} className="flex items-center gap-2 group">
          <VoidLogo size={38} />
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
              <div className="absolute right-0 mt-2 w-48 max-w-[calc(100vw-2rem)] max-h-64 overflow-y-auto py-1 rounded-xl bg-zinc-900/95 border border-white/10 shadow-2xl backdrop-blur-xl z-50">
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

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => { setMenuOpen((v) => !v); setLangOpen(false); }}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="md:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-all"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation panel */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          className="md:hidden absolute top-full inset-x-0 border-b border-white/10 bg-black/90 backdrop-blur-xl px-4 py-3 flex flex-col gap-1 max-h-[calc(100svh-4rem)] overflow-y-auto"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-3 rounded-xl text-base font-medium text-zinc-200 hover:text-white hover:bg-white/5 transition-colors"
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
          <div className="flex items-center gap-1.5 px-3 pt-2 text-xs font-medium text-emerald-400">
            <Shield className="w-3.5 h-3.5" />
            <span>100% In-Browser</span>
          </div>
        </nav>
      )}
    </header>
  );
}
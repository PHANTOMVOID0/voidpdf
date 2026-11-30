'use client';

import React, { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { locales, localeConfig, type Locale, getLocalizedPath } from '@/lib/i18n/config';

export interface LanguageSelectorProps {
  currentLocale?: string;
  className?: string;
  [key: string]: any;
}

const PREF_KEY = 'voidpdf_locale_pref';

export function saveLanguagePreference(locale: string): void {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PREF_KEY, locale);
      document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore
    }
  }
}

export function getLanguagePreference(): string | null {
  if (typeof window !== 'undefined') {
    try {
      return localStorage.getItem(PREF_KEY);
    } catch {
      return null;
    }
  }
  return null;
}

export function LanguageSelector({ currentLocale = 'en', className = '' }: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (locale: Locale) => {
    setIsOpen(false);
    saveLanguagePreference(locale);
    const newPath = getLocalizedPath(pathname || `/${locale}`, locale);
    router.push(newPath);
  };

  const currentInfo = (localeConfig as any)?.[currentLocale] || { name: 'English', nativeName: 'English' };

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl cosmic-gray-glass border border-white/10 hover:border-purple-500/50 text-xs font-medium text-zinc-300 hover:text-white transition-all shadow-sm"
      >
        <Globe className="w-3.5 h-3.5 text-purple-400" />
        <span>{currentInfo.nativeName}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-52 max-h-72 overflow-y-auto rounded-xl cosmic-gray-glass border border-white/15 shadow-2xl backdrop-blur-2xl py-1 z-50">
          {locales.map((loc) => {
            const info = (localeConfig as any)?.[loc] || { name: loc, nativeName: loc };
            const isSelected = loc === currentLocale;
            return (
              <button
                key={loc}
                type="button"
                onClick={() => handleSelect(loc)}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-xs text-left transition-colors ${
                  isSelected ? 'bg-purple-600/30 text-purple-300 font-semibold' : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex flex-col">
                  <span className="font-medium">{info.nativeName}</span>
                  <span className="text-[10px] text-zinc-400">{info.name}</span>
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-purple-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LanguageSelector;

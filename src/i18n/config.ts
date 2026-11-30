export const locales = [
  'en', 'bn', 'es', 'fr', 'de', 'zh', 'ja', 'hi', 'ar', 'pt',
  'ru', 'it', 'ko', 'zh-TW', 'he', 'id', 'vi', 'ro', 'pl', 'cs'
] as const;

export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const rtlLocales: Locale[] = ['ar', 'he'];

export function isValidLocale(locale: any): locale is Locale {
  return typeof locale === 'string' && (locales as readonly string[]).includes(locale);
}

export const localeNames: Record<Locale, string> = {
  en: 'English',
  bn: 'বাংলা',
  es: 'Español',
  fr: 'Français',
  de: 'Deutsch',
  zh: '简体中文',
  ja: '日本語',
  hi: 'हिन्दी',
  ar: 'العربية',
  pt: 'Português',
  ru: 'Русский',
  it: 'Italiano',
  ko: '한국어',
  'zh-TW': '繁體中文',
  he: 'עברית',
  id: 'Bahasa Indonesia',
  vi: 'Tiếng Việt',
  ro: 'Română',
  pl: 'Polski',
  cs: 'Čeština',
};

export interface LocaleInfo {
  code: Locale;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  direction: 'ltr' | 'rtl';
}

export const localeConfig: Record<Locale, LocaleInfo> = {
  en: { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', direction: 'ltr' },
  bn: { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr', direction: 'ltr' },
  es: { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr', direction: 'ltr' },
  fr: { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr', direction: 'ltr' },
  de: { code: 'de', name: 'German', nativeName: 'Deutsch', dir: 'ltr', direction: 'ltr' },
  zh: { code: 'zh', name: 'Chinese (Simplified)', nativeName: '简体中文', dir: 'ltr', direction: 'ltr' },
  ja: { code: 'ja', name: 'Japanese', nativeName: '日本語', dir: 'ltr', direction: 'ltr' },
  hi: { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', direction: 'ltr' },
  ar: { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', direction: 'rtl' },
  pt: { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr', direction: 'ltr' },
  ru: { code: 'ru', name: 'Russian', nativeName: 'Русский', dir: 'ltr', direction: 'ltr' },
  it: { code: 'it', name: 'Italian', nativeName: 'Italiano', dir: 'ltr', direction: 'ltr' },
  ko: { code: 'ko', name: 'Korean', nativeName: '한국어', dir: 'ltr', direction: 'ltr' },
  'zh-TW': { code: 'zh-TW', name: 'Chinese (Traditional)', nativeName: '繁體中文', dir: 'ltr', direction: 'ltr' },
  he: { code: 'he', name: 'Hebrew', nativeName: 'עברית', dir: 'rtl', direction: 'rtl' },
  id: { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', dir: 'ltr', direction: 'ltr' },
  vi: { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr', direction: 'ltr' },
  ro: { code: 'ro', name: 'Romanian', nativeName: 'Română', dir: 'ltr', direction: 'ltr' },
  pl: { code: 'pl', name: 'Polish', nativeName: 'Polski', dir: 'ltr', direction: 'ltr' },
  cs: { code: 'cs', name: 'Czech', nativeName: 'Čeština', dir: 'ltr', direction: 'ltr' },
};

export function getLocalizedPath(pathname: string, targetLocale: string): string {
  if (!pathname) return `/${targetLocale}`;
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length > 0 && (locales as readonly string[]).includes(segments[0])) {
    segments[0] = targetLocale;
    return '/' + segments.join('/');
  }
  return `/${targetLocale}${pathname.startsWith('/') ? pathname : '/' + pathname}`;
}
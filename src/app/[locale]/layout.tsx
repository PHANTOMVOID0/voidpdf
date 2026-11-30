import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages , setRequestLocale } from 'next-intl/server';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import VoidCosmicCanvas from '@/components/cosmic/VoidCosmicCanvas';
import CosmicPortalProvider from '@/components/cosmic/CosmicPortalProvider';
import { locales, type Locale } from '@/i18n/config';
import { localeConfig } from '@/lib/i18n/config';
import { fontVariablesFor } from '@/lib/fonts';
import LocaleHtmlSync from '@/components/common/LocaleHtmlSync';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  title: 'voidpdf - Universal Client-Side PDF Workstation',
  description: '100% private, client-side, ultra-fast PDF manipulation suite powered by WebAssembly.',
};

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;

  if (!(locales as readonly string[]).includes(locale as Locale as string)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const direction = (localeConfig[locale as Locale]?.direction || 'ltr') as 'ltr' | 'rtl';

  return (
    <div lang={locale} dir={direction} className={`${fontVariablesFor(direction)} contents`}>
        <LocaleHtmlSync locale={locale} dir={direction} />
        <NextIntlClientProvider messages={messages} locale={locale as any}>
          {/* The Grand Black Hole: one fixed, centered background for every page */}
          <VoidCosmicCanvas />

          {/* Navigation Bar (stays put during transitions) */}
          <Header locale={locale as any} />

          {/* Suck & Throw: page content and footer are swallowed and thrown back out */}
          <CosmicPortalProvider>
            <div id="main-content" tabIndex={-1} className="void-main relative z-10 flex-1 min-h-[calc(100vh-140px)] outline-none">
              {children}
            </div>
            <Footer locale={locale as any} />
          </CosmicPortalProvider>
        </NextIntlClientProvider>
    </div>
  );
}

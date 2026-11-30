import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { getLocale } from 'next-intl/server';
import '@/app/globals.css';
import { siteConfig } from '@/config/site';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

// Root layout owns <html> and <body>; [locale]/layout.tsx supplies the providers.
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let locale = 'en';
  try {
    locale = await getLocale();
  } catch {
    // fall back to default locale (e.g. on the bare "/" redirect page)
  }

  return (
    <html lang={locale} className={`dark ${inter.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-transparent text-foreground antialiased overflow-x-hidden selection:bg-purple-500/30 selection:text-purple-200">
        {children}
      </body>
    </html>
  );
}

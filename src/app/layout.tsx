import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@/app/globals.css';
import { siteConfig } from '@/config/site';
import AnimatedFavicon from '@/components/brand/AnimatedFavicon';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    shortcut: '/favicon-32.png',
    apple: '/apple-touch-icon.png',
  },
};

// Root layout owns <html> and <body>. It must NOT read the locale from next-intl
// (getLocale() falls back to headers(), which breaks `output: 'export'`).
// The real lang/dir are applied by [locale]/layout.tsx via <LocaleHtmlSync />.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${inter.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-transparent text-foreground antialiased overflow-x-hidden selection:bg-purple-500/30 selection:text-purple-200">
        <AnimatedFavicon />
        {children}
      </body>
    </html>
  );
}

import { Inter, Noto_Sans_Sinhala } from "next/font/google";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import Navbar from '@/components/Navbar';
import AuthProvider from '@/components/AuthProvider';
import PayPalProvider from '@/components/PayPalProvider';
import "../globals.css";
import { Suspense } from 'react';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const notoSansSinhala = Noto_Sans_Sinhala({
  variable: "--font-noto-sinhala",
  subsets: ["sinhala", "latin"],
});

export const metadata = {
  title: "Premium E-Commerce & Services",
  description: "Graphic design, astrology, and crafted products",
};

// RootLayout is now synchronous to prevent blocking the entire page shell.
// Dynamic data access is moved to the LocalizedApp component wrapped in Suspense.
export default function RootLayout({ children, params }) {
  return (
    <html
      // We use a generic lang or omit it for the initial shell to avoid blocking.
      // The LocalizedApp component will handle the locale-specific rendering.
      className={`${inter.variable} ${notoSansSinhala.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col pt-16 font-sans">
        <Suspense fallback={
          <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        }>
          <LocalizedApp params={params}>
            {children}
          </LocalizedApp>
        </Suspense>
      </body>
    </html>
  );
}

async function LocalizedApp({ children, params }) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale)) {
    notFound();
  }

  // Providing all messages to the client side
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages} locale={locale}>
      <AuthProvider>
        <PayPalProvider>
          <Navbar />
          <main className="flex-grow">
            {children}
          </main>
        </PayPalProvider>
      </AuthProvider>
    </NextIntlClientProvider>
  );
}

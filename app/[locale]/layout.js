import { Inter, Noto_Sans_Sinhala } from "next/font/google";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import Navbar from '@/components/Navbar';
import AuthProvider from '@/components/AuthProvider';
import PayPalProvider from '@/components/PayPalProvider';
import "../globals.css";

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

export default async function RootLayout({ children, params }) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale)) {
    notFound();
  }

  // Providing all messages to the client side
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${notoSansSinhala.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col pt-16 font-sans">
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            <PayPalProvider>
              <Navbar />
              <main className="flex-grow">
                {children}
              </main>
            </PayPalProvider>
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

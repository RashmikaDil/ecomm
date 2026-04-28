import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Renamed from middleware to proxy as per Next.js 16 convention
export const proxy = createMiddleware(routing);

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(si|en)/:path*']
};

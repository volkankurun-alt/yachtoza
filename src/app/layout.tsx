import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { CurrencyProvider } from '@/components/CurrencyProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'Yachtoza — Global Yacht Sales & Charter Marketplace',
    template: '%s | Yachtoza',
  },
  description:
    'Buy or charter luxury motor yachts, catamarans, sailing yachts, and gulets directly from verified global yacht brokers and fleet owners.',
  keywords: [
    'yachts for sale',
    'yacht charter',
    'buy a yacht',
    'catamaran for sale',
    'gulet charter',
    'superyacht marketplace',
  ],
  openGraph: {
    title: 'Yachtoza — Global Yacht Sales & Charter Marketplace',
    description: 'Direct access to verified global yacht brokers and charter fleets worldwide.',
    url: 'https://yachtoza.com',
    siteName: 'Yachtoza',
    type: 'website',
  },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <CurrencyProvider>{children}</CurrencyProvider>
      </body>
    </html>
  );
}

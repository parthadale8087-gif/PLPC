import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'PRIME LATUR PATTERN CLASSES (PLPC) | Foundation, JEE, NEET & MHT-CET',
  description:
    'Official digital learning and institute management platform for PRIME LATUR PATTERN CLASSES (PLPC), Latur. Online admissions, attendance tracking, study materials, and fee portal.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-white text-slate-900 font-sans selection:bg-red-100 selection:text-red-900 flex flex-col">
        {children}
      </body>
    </html>
  );
}

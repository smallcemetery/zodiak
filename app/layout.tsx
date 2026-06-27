import type { Metadata } from 'next';
import { Creepster } from 'next/font/google';
import './globals.css';

const creepster = Creepster({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-creepster',
});

export const metadata: Metadata = {
  title: 'Убийца Зодиак — Википедия',
  description: 'Статья об убийце Зодиаке из свободной энциклопедии',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className={`${creepster.variable} antialiased`}>{children}</body>
    </html>
  );
}

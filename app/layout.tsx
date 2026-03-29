import './globals.css';
import { Inter } from 'next/font/google';
import { I18nProvider } from '@/components/I18nProvider';
import Navbar from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'AgriVerse',
  description: 'AI-powered agricultural assistance platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <I18nProvider>
          <Navbar />
          <main className="min-h-screen bg-gradient-to-b from-white to-green-50">
            {children}
          </main>
        </I18nProvider>
      </body>
    </html>
  );
}



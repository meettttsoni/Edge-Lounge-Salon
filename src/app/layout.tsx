import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { BackToTopRing, ScrollProgressLine } from '@/components/ui/MotionEffects';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant'
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta'
});

export const metadata: Metadata = {
  title: 'EDGE — The Lounge Salon | Luxury Unisex Salon in Ahmedabad (Est. 2009)',
  description:
    'Book haircuts, global colour, keratin & scalp spas, skin care, and bridal artistry across EDGE Bodakdev, Nehrunagar, and C.G. Road lounges in Ahmedabad.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col">
        <AuthProvider>
          <ScrollProgressLine />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <BackToTopRing />
        </AuthProvider>
      </body>
    </html>
  );
}

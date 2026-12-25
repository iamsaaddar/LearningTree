import type { Metadata } from 'next';
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LearningTree',
  description:
    'Minimalist AI-powered interactive skill tree that turns raw subject outlines into glowing, ordered study roadmaps.',
  openGraph: {
    title: 'LearningTree',
    description:
      'Minimalist AI-powered interactive skill tree that turns raw subject outlines into glowing, ordered study roadmaps.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LearningTree',
    description:
      'Minimalist AI-powered interactive skill tree that turns raw subject outlines into glowing, ordered study roadmaps.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="font-sans bg-[#05090F] text-[#F1F5F9] antialiased selection:bg-[#22D3EE]/25 selection:text-[#E0F2FE] overflow-hidden"
      >
        {children}
      </body>
    </html>
  );
}

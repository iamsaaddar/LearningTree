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
        className="font-sans bg-[#0A0A0A] text-[#FAFAFA] antialiased selection:bg-white/20 selection:text-white overflow-hidden"
      >
        {children}
      </body>
    </html>
  );
}

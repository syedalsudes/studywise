import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Studywise | AI Study Assistant',
    template: '%s | Studywise',
  },
  description:
    'Ask questions about anything and study more effectively with your own course materials.',
  applicationName: 'Studywise',
  keywords: ['AI study assistant', 'PDF study assistant', 'AI tutor', 'study notes'],
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

type RootLayoutProps = Readonly<{ children: React.ReactNode }>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

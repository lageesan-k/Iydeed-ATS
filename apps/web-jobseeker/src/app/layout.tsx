import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider, ToastProvider } from '@iydeed/ui';
import { SavedJobsProvider } from '@/features/jobs/saved-jobs-context';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-family-base' });

export const metadata: Metadata = {
  title: 'iydeed ATS',
  description: 'Applicant tracking and recruitment management system',
};

export const viewport: Viewport = {
  colorScheme: 'light',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="light" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <ToastProvider>
            <SavedJobsProvider>{children}</SavedJobsProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from 'next';
import { ThemeProvider, ToastProvider, UnsavedChangesProvider } from '@iydeed/ui';
import './globals.css';

export const metadata: Metadata = {
  title: 'iydeed ATS',
  description: 'Applicant tracking and recruitment management system',
};

export const viewport: Viewport = {
  colorScheme: 'light',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="light" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <ToastProvider>
            <UnsavedChangesProvider>{children}</UnsavedChangesProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

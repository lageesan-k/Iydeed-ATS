import type { ReactNode } from 'react';
import { Footer } from '@/components/footer';
import { TopBar } from '@/components/top-bar';

// Public pages (Find jobs, Search, Companies) get the top bar and footer.
// The (auth) pages do not: they are full-screen.
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* TODO US-031: signedIn comes from GET /v1/auth/me */}
      <TopBar signedIn={false} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

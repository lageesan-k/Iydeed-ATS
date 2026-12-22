import Link from 'next/link';

// TODO: these pages are not built yet (Terms of Use / Privacy Policy task, before launch).
const footerLinks = [
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Privacy policy', href: '/privacy-policy' },
  { label: 'Terms of use', href: '/terms-of-use' },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-page px-4 py-4 sm:px-8">
      <div className="mx-auto flex w-full max-w-screen-2xl flex-wrap items-center justify-between gap-6">
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-body text-text-secondary no-underline"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="text-body text-text-secondary">© 2026 iydeed. All rights reserved.</p>
      </div>
    </footer>
  );
}

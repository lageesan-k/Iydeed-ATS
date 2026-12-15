import Link from 'next/link';

export function SiteFooter() {
  const footerLinks = [
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
    { label: 'Privacy policy', href: '/privacy-policy' },
    { label: 'Terms of use', href: '/terms-of-use' },
  ];

  return (
    <footer className="border-t border-border bg-bg-page px-8 py-4">
      <div className="mx-auto flex w-full max-w-screen-2xl flex-wrap items-center justify-between gap-6">
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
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

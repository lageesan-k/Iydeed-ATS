import Link from 'next/link';

type VerifyEmailViewProps = {
  email: string;
};

export function VerifyEmailView({ email }: VerifyEmailViewProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-page p-4 text-text-body">
      <section className="w-full max-w-xl rounded-card border border-border bg-bg-card p-8 text-center shadow-card">
        <p className="mb-6 text-card-title font-bold text-primary-text">iydeed</p>

        <h1 className="mb-3 text-section-heading font-semibold">Verify your email</h1>

        <p className="mb-6 text-text-secondary">
          Your account has been created and is waiting for email verification.
        </p>

        {email && <p className="mb-6 text-body font-medium">{email}</p>}

        <Link
          className="iy-button iy-button--primary inline-flex items-center justify-center"
          href="/create-account"
        >
          Back to create account
        </Link>
      </section>
    </main>
  );
}

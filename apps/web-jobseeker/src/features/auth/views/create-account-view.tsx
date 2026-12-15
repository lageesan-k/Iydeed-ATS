import { CreateAccountForm } from '../components/create-account-form';

export function CreateAccountView() {
  return (
    <main className="min-h-screen bg-bg-page p-4 text-text-body sm:p-8">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-8">
        <div className="text-card-title font-bold text-primary-text">iydeed</div>

        <section className="grid w-full overflow-hidden rounded-card border border-border bg-bg-card shadow-card md:grid-cols-[0.8fr_1.2fr]">
          <aside className="flex flex-col justify-center gap-3 bg-primary-soft p-8 text-center">
            <h1 className="text-section-heading font-semibold">Create your account</h1>
            <p className="text-small text-text-secondary">Sign up to find and apply for jobs.</p>
          </aside>

          <div className="p-6 sm:p-10">
            <CreateAccountForm />
          </div>
        </section>
      </div>
    </main>
  );
}

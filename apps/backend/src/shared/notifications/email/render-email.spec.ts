import { renderEmail } from './render-email';

describe('renderEmail', () => {
  it('shows the code and no unsubscribe link for a mandatory email', () => {
    const email = renderEmail({
      title: 'Verify your email',
      text: 'Enter this code.',
      code: '482193',
      mandatory: true,
    });

    expect(email.subject).toBe('Verify your email');
    expect(email.html).toContain('482193');
    expect(email.text).toContain('Code: 482193');
    expect(email.html).not.toContain('Unsubscribe');
    expect(email.text).not.toContain('Unsubscribe');
  });

  it('adds the unsubscribe link to a non-mandatory email', () => {
    const email = renderEmail({
      title: 'Application submitted',
      text: 'We received your application.',
      button: { label: 'View application', url: 'http://localhost:3001/applications/1' },
      mandatory: false,
      unsubscribeUrl: 'http://localhost:3001/settings',
    });

    expect(email.html).toContain('href="http://localhost:3001/settings"');
    expect(email.text).toContain('Unsubscribe: http://localhost:3001/settings');
    expect(email.text).toContain('View application: http://localhost:3001/applications/1');
  });

  it('escapes HTML in the content', () => {
    const email = renderEmail({
      title: '<script>alert(1)</script>',
      text: 'Tom & "Jerry"',
      mandatory: true,
    });

    expect(email.html).not.toContain('<script>');
    expect(email.html).toContain('&lt;script&gt;');
    expect(email.html).toContain('Tom &amp; &quot;Jerry&quot;');
  });
});

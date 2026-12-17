import { renderEmail } from './render-email';

describe('renderEmail', () => {
  it('escapes text in the HTML and shows the code in both versions', () => {
    const email = renderEmail({ title: 'Hi <b>', content: ['a & b', { code: '123456' }] });

    expect(email.html).toContain('>iydeed<');
    expect(email.html).toContain('Hi &lt;b&gt;');
    expect(email.html).toContain('a &amp; b');
    expect(email.html).not.toContain('<b>');
    expect(email.text).toContain('123456');
  });

  it('shows the organization and escapes its logo address and name', () => {
    const email = renderEmail({
      title: 'Interview',
      content: ['Details'],
      sender: { name: 'ABC <Co>', logoUrl: 'https://cdn.example.com/logo.png"onerror="x' },
    });

    expect(email.html).toContain('src="https://cdn.example.com/logo.png&quot;onerror=&quot;x"');
    expect(email.html).toContain('alt="ABC &lt;Co&gt;"');
    expect(email.text).toContain('on behalf of ABC <Co>');
  });

  it('shows the organization name when the logo is not a public https address', () => {
    const email = renderEmail({
      title: 'Interview',
      content: ['Details'],
      sender: { name: 'ABC', logoUrl: 'http://localhost/logo.png' },
    });

    expect(email.html).not.toContain('<img');
    expect(email.html).toContain('>ABC<');
  });
});

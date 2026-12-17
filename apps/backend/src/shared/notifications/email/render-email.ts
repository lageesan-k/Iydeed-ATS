export type RenderedEmail = { html: string; text: string };

export type EmailBlock = string | { code: string };

export type EmailSender = {
  name: string;
  logoUrl?: string;
};

type EmailContent = {
  title: string;
  content: EmailBlock[];
  sender?: EmailSender;
};

const IYDEED: EmailSender = { name: 'iydeed' };

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]);
}

function headerHtml(sender: EmailSender): string {
  // Email apps can only load images from a public https address.
  if (sender.logoUrl?.startsWith('https://')) {
    return `<img src="${escapeHtml(sender.logoUrl)}" alt="${escapeHtml(sender.name)}" height="44" style="display:inline-block;height:44px;width:auto;border:0;">`;
  }
  return `<span style="font-size:24px;font-weight:bold;letter-spacing:-0.5px;color:#c2410c;">${escapeHtml(sender.name)}</span>`;
}

function blockToHtml(block: EmailBlock): string {
  if (typeof block === 'string') {
    return `<p style="margin:0 0 16px;font-size:15px;line-height:24px;color:#3f4255;">${escapeHtml(block)}</p>`;
  }
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
                  <tr>
                    <td align="center" style="padding:20px;border:1px dashed #fdba74;border-radius:10px;background:#fff7f0;font-family:'Courier New',Courier,monospace;font-size:32px;font-weight:bold;letter-spacing:8px;color:#090b29;">${escapeHtml(block.code)}</td>
                  </tr>
                </table>`;
}

function footerText(sender: EmailSender): string {
  const onBehalf = sender === IYDEED ? '' : ` on behalf of ${sender.name}`;
  return `This is an automatic email from iydeed${onBehalf}. Please do not reply.`;
}

export function renderEmail({ title, content, sender = IYDEED }: EmailContent): RenderedEmail {
  const footer = footerText(sender);
  const html = `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f7;">
      <tr>
        <td align="center" style="padding:40px 16px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="height:4px;line-height:4px;font-size:4px;background:#ff6208;">&nbsp;</td>
            </tr>
            <tr>
              <td align="center" style="padding:36px 40px 0;">
                ${headerHtml(sender)}
                <h1 style="margin:24px 0 0;font-size:22px;line-height:30px;font-weight:bold;color:#090b29;">${escapeHtml(title)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 40px;">
                <div style="height:1px;line-height:1px;font-size:1px;background:#e5e7eb;">&nbsp;</div>
              </td>
            </tr>
            <tr>
              <td style="padding:0 40px 32px;">
                ${content.map(blockToHtml).join('\n                ')}
              </td>
            </tr>
          </table>
          <p style="margin:24px 0 4px;font-size:12px;line-height:18px;color:#6b7280;">${escapeHtml(footer)}</p>
          <p style="margin:0;font-size:12px;line-height:18px;color:#9ca3af;">&copy; ${new Date().getFullYear()} iydeed</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    sender.name,
    title,
    ...content.map((block) => (typeof block === 'string' ? block : block.code)),
    '---',
    footer,
  ].join('\n\n');

  return { html, text };
}

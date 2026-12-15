export interface EmailContent {
  title: string;
  text: string;
  code?: string;
  button?: { label: string; url: string };
  logoUrl?: string;
}

export type RenderEmailInput = EmailContent &
  ({ mandatory: true } | { mandatory: false; unsubscribeUrl: string });

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
  mandatory: boolean;
}

const htmlEntities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => htmlEntities[char]);
}

export function renderEmail(input: RenderEmailInput): RenderedEmail {
  const logo = input.logoUrl
    ? `<img src="${escapeHtml(input.logoUrl)}" alt="" height="32" style="display:block;height:32px;width:auto;border:0;">`
    : '<span style="font-size:22px;font-weight:700;color:#ff6208;">iydeed</span>';

  const code = input.code
    ? `<p style="margin:24px 0 0;padding:16px;background:#fff1e7;border-radius:8px;font-size:28px;font-weight:700;letter-spacing:6px;text-align:center;color:#090b29;">${escapeHtml(input.code)}</p>`
    : '';

  const button = input.button
    ? `<p style="margin:24px 0 0;"><a href="${escapeHtml(input.button.url)}" style="display:inline-block;padding:12px 20px;background:#c2410c;border-radius:8px;color:#ffffff;font-weight:600;text-decoration:none;">${escapeHtml(input.button.label)}</a></p>`
    : '';

  const unsubscribe = input.mandatory
    ? ''
    : `<br><a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#4b526b;">Unsubscribe from these emails</a>`;

  const html = `<!doctype html>
<html>
<body style="margin:0;padding:24px;background:#f7f8fa;font-family:Arial,Helvetica,sans-serif;color:#090b29;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #e6e6ee;border-radius:12px;">
<tr><td style="padding:32px;">
${logo}
<h1 style="margin:24px 0 8px;font-size:20px;line-height:1.3;color:#090b29;">${escapeHtml(input.title)}</h1>
<p style="margin:0;font-size:14px;line-height:1.5;color:#4b526b;">${escapeHtml(input.text)}</p>
${code}${button}
</td></tr>
</table>
<p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:#4b526b;">You received this email from iydeed ATS.${unsubscribe}</p>
</td></tr></table>
</body>
</html>`;

  const lines = [input.title, '', input.text];
  if (input.code) lines.push('', `Code: ${input.code}`);
  if (input.button) lines.push('', `${input.button.label}: ${input.button.url}`);
  lines.push('', 'You received this email from iydeed ATS.');
  if (!input.mandatory) lines.push(`Unsubscribe: ${input.unsubscribeUrl}`);

  return { subject: input.title, html, text: lines.join('\n'), mandatory: input.mandatory };
}

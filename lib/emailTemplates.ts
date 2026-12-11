const BRAND_NAME = "Dove Lawns & Accommodation";

export function getEmailSender(): string | undefined {
  const configured = process.env.CONTACT_FROM_EMAIL?.trim();
  if (!configured) {
    return process.env.NODE_ENV === "production"
      ? undefined
      : `${BRAND_NAME} <onboarding@resend.dev>`;
  }

  const address = configured.match(/<([^<>]+)>/)?.[1]?.trim() || configured;
  return `${BRAND_NAME} <${address}>`;
}

export function getPublicSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/+$/, "");

  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000";
}

export function escapeEmailHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export function renderBrandedEmail(options: {
  preheader: string;
  title: string;
  content: string;
  buttonLabel?: string;
  buttonUrl?: string;
}): string {
  const siteUrl = getPublicSiteUrl();
  const button = options.buttonLabel && options.buttonUrl
    ? `<tr><td style="padding:24px 36px 0"><a href="${escapeEmailHtml(options.buttonUrl)}" style="display:inline-block;background:#163d32;color:#fff;text-decoration:none;padding:13px 20px;font-size:14px;font-weight:700">${escapeEmailHtml(options.buttonLabel)}</a></td></tr>`
    : "";

  return `
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeEmailHtml(options.preheader)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f1f6f3;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;color:#173b31">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#fff;border:1px solid #dce8e1">
          <tr><td style="padding:24px 36px;background:#163d32;border-bottom:4px solid #37c4d2">
            <a href="${escapeEmailHtml(siteUrl)}" style="color:#fff;text-decoration:none;font-size:18px;font-weight:700">Dove Lawns <span style="color:#8ce4e8">&amp; Accommodation</span></a>
          </td></tr>
          <tr><td style="padding:32px 36px 8px">
            <p style="margin:0 0 10px;color:#388b84;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase">Gayaza–Bulamu · Wakiso</p>
            <h1 style="margin:0;font-size:26px;line-height:1.25;color:#163d32">${escapeEmailHtml(options.title)}</h1>
          </td></tr>
          <tr><td style="padding:12px 36px 0;font-size:15px;line-height:1.75;color:#43594f">${options.content}</td></tr>
          ${button}
          <tr><td style="padding:28px 36px 30px">
            <p style="margin:0;border-top:1px solid #e4ece7;padding-top:18px;font-size:12px;line-height:1.7;color:#718177">
              This message was sent by ${BRAND_NAME}.<br>
              <a href="${escapeEmailHtml(siteUrl)}" style="color:#24746c;text-decoration:none">${escapeEmailHtml(siteUrl.replace(/^https?:\/\//, ""))}</a>
            </p>
          </td></tr>
        </table>
      </td></tr>
    </table>`;
}

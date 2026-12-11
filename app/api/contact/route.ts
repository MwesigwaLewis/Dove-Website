import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { checkRateLimit, getClientIdentifier } from '@/lib/rateLimit';
import { escapeEmailHtml, getEmailSender, getPublicSiteUrl, renderBrandedEmail } from '@/lib/emailTemplates';
import { createMailboxThread, MailboxThread, saveMailboxThread } from '@/lib/mailboxStore';

export async function POST(request: NextRequest) {
  if (Number(request.headers.get('content-length') || 0) > 16_384) {
    return NextResponse.json({ error: 'Request is too large' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  if (
    typeof input.name !== 'string' ||
    typeof input.email !== 'string' ||
    typeof input.message !== 'string' ||
    (input.phone !== undefined && typeof input.phone !== 'string') ||
    (input.requestType !== undefined && input.requestType !== 'contact' && input.requestType !== 'viewing')
  ) {
    return NextResponse.json({ error: 'Name, email, and message are required' }, { status: 400 });
  }

  const requestType = input.requestType === 'viewing' ? 'viewing' : 'contact';
  const name = input.name.trim().replace(/\s+/g, ' ');
  const email = input.email.trim();
  const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
  const message = input.message.trim();

  if (!name || !email || !message) {
    return NextResponse.json({ error: 'Name, email, and message are required' }, { status: 400 });
  }
  if (requestType === 'viewing' && !phone) {
    return NextResponse.json({ error: 'A contact number is required for viewing requests' }, { status: 400 });
  }
  if (name.length > 120 || email.length > 254 || phone.length > 40 || message.length > 5000) {
    return NextResponse.json({ error: 'One or more fields exceed the allowed length' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Enter a valid email address' }, { status: 400 });
  }

  let rateLimit;
  try {
    rateLimit = await checkRateLimit('contact-form', getClientIdentifier(request), 5, 15 * 60);
  } catch (error) {
    console.error('[contact] Rate limiter unavailable:', error);
    return NextResponse.json({ error: 'The enquiry service is temporarily unavailable' }, { status: 503 });
  }

  if (!rateLimit.success) {
    const response = NextResponse.json(
      { error: 'Too many messages. Please try again later.' },
      { status: 429 }
    );
    response.headers.set('Retry-After', String(Math.max(1, Math.ceil((rateLimit.reset - Date.now()) / 1000))));
    return response;
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = getEmailSender();
  if (!apiKey || !from) {
    console.error('[contact] RESEND_API_KEY and CONTACT_FROM_EMAIL must be configured.');
    return NextResponse.json({ error: 'The enquiry service is not configured' }, { status: 503 });
  }

  const toEmail = process.env.CONTACT_EMAIL || 'mwesigwalewis15@gmail.com';
  const configuredBccEmails = requestType === 'viewing' ? Array.from(
    new Set(
      (process.env.CONTACT_BCC_EMAILS || '')
        .split(/[,\n;]/)
        .map((address) => address.trim())
        .filter(Boolean),
    ),
  ) : [];
  if (configuredBccEmails.some((address) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))) {
    console.error('[contact] CONTACT_BCC_EMAILS contains an invalid email address.');
    return NextResponse.json({ error: 'The enquiry service is not configured correctly' }, { status: 503 });
  }
  const bccEmails = configuredBccEmails.filter(
    (address) => address.toLowerCase() !== toEmail.toLowerCase(),
  );

  let thread: MailboxThread;
  try {
    thread = await createMailboxThread({ requestType, name, email, phone, message });
  } catch (error) {
    console.error('[contact] Failed to save the enquiry to the mailbox:', error);
    return NextResponse.json(
      { error: 'Your request could not be saved. Please try again later.' },
      { status: 503 }
    );
  }

  try {
    const resend = new Resend(apiKey);
    const siteUrl = getPublicSiteUrl();
    const { error } = await resend.emails.send({
      from,
      to: toEmail,
      ...(bccEmails.length ? { bcc: bccEmails } : {}),
      subject: requestType === 'viewing'
        ? `New Viewing Request from ${name}`
        : `New Contact Form Message from ${name}`,
      html: renderBrandedEmail({
        preheader: `${requestType === 'viewing' ? 'Viewing request' : 'Website enquiry'} from ${name}`,
        title: requestType === 'viewing' ? 'A new viewing request' : 'A new website enquiry',
        content: `
          <p><strong>Name:</strong> ${escapeEmailHtml(name)}</p>
          <p><strong>Email:</strong> <a href="mailto:${escapeEmailHtml(email)}" style="color:#24746c">${escapeEmailHtml(email)}</a></p>
          <p><strong>Phone:</strong> ${escapeEmailHtml(phone || 'Not provided')}</p>
          <p style="margin-top:22px"><strong>Message</strong></p>
          <p style="white-space:pre-line">${escapeEmailHtml(message)}</p>
        `,
        buttonLabel: 'Open Dove inbox',
        buttonUrl: `${siteUrl}/admin/dashboard/mailbox`,
      }),
      replyTo: email,
    });

    if (error) {
      console.error('[contact] Resend rejected the message:', error);
      thread.notificationStatus = 'failed';
      thread.updatedAt = new Date().toISOString();
      await saveMailboxThread(thread);
      return NextResponse.json(
        { error: 'Your request was saved, but the team notification could not be sent. Please contact us directly if urgent.' },
        { status: 502 }
      );
    }

    thread.notificationStatus = 'sent';
    thread.updatedAt = new Date().toISOString();
    await saveMailboxThread(thread);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[contact] Failed to send message:', error);
    thread.notificationStatus = 'failed';
    thread.updatedAt = new Date().toISOString();
    try {
      await saveMailboxThread(thread);
    } catch (storageError) {
      console.error('[contact] Failed to update mailbox notification status:', storageError);
    }
    return NextResponse.json(
      { error: 'Failed to send message. Please try again later.' },
      { status: 500 }
    );
  }
}

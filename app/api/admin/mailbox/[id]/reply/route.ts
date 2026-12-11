import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { Resend } from "resend";
import { verifyToken } from "@/lib/auth";
import { escapeEmailHtml, getEmailSender, renderBrandedEmail } from "@/lib/emailTemplates";
import { getMailboxThread, MailboxMessage, saveMailboxThread } from "@/lib/mailboxStore";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: RouteContext) {
  const token = request.cookies.get("admin_token")?.value;
  if (!token || !(await verifyToken(token))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload) || typeof (payload as Record<string, unknown>).message !== "string") {
    return NextResponse.json({ error: "A reply message is required" }, { status: 400 });
  }

  const message = (payload as { message: string }).message.trim();
  if (!message || message.length > 5000) {
    return NextResponse.json({ error: "Reply must be between 1 and 5,000 characters" }, { status: 400 });
  }

  const { id } = await params;
  let thread;
  try {
    thread = await getMailboxThread(id);
  } catch (error) {
    console.error("[mailbox] Failed to load thread:", error);
    return NextResponse.json({ error: "The mailbox is temporarily unavailable" }, { status: 503 });
  }
  if (!thread) return NextResponse.json({ error: "Message not found" }, { status: 404 });

  const apiKey = process.env.RESEND_API_KEY;
  const from = getEmailSender();
  if (!apiKey || !from) {
    return NextResponse.json({ error: "The email service is not configured" }, { status: 503 });
  }

  const reply: MailboxMessage = {
    id: randomUUID(),
    direction: "outbound",
    text: message,
    createdAt: new Date().toISOString(),
    deliveryStatus: "sending",
  };
  thread.messages.push(reply);
  thread.updatedAt = reply.createdAt;

  try {
    await saveMailboxThread(thread);
  } catch (error) {
    console.error("[mailbox] Failed to save reply before sending:", error);
    return NextResponse.json({ error: "The reply could not be saved" }, { status: 503 });
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to: thread.email,
      replyTo: process.env.CONTACT_EMAIL || "mwesigwalewis15@gmail.com",
      subject: `Re: ${thread.subject} | Dove Lawns & Accommodation`,
      html: renderBrandedEmail({
        preheader: "A personal reply from the Dove Lawns team",
        title: "A note from our team",
        content: `<p>Dear ${escapeEmailHtml(thread.name)},</p><p style="white-space:pre-line">${escapeEmailHtml(message)}</p><p>Warm regards,<br><strong>The Dove Lawns &amp; Accommodation team</strong></p>`,
      }),
    });

    if (error) {
      console.error("[mailbox] Resend rejected the reply:", error);
      reply.deliveryStatus = "failed";
      thread.updatedAt = new Date().toISOString();
      await saveMailboxThread(thread);
      return NextResponse.json({ error: "The email could not be sent. Please try again." }, { status: 502 });
    }

    reply.deliveryStatus = "sent";
    thread.updatedAt = new Date().toISOString();
    await saveMailboxThread(thread);
    return NextResponse.json({ thread });
  } catch (error) {
    console.error("[mailbox] Failed to send reply:", error);
    reply.deliveryStatus = "failed";
    thread.updatedAt = new Date().toISOString();
    try {
      await saveMailboxThread(thread);
    } catch (storageError) {
      console.error("[mailbox] Failed to update reply delivery status:", storageError);
    }
    return NextResponse.json({ error: "The email could not be sent. Please try again." }, { status: 500 });
  }
}

"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { CalendarDays, Inbox, Loader2, Mail, MessageSquareText, Search, Send } from "lucide-react";
import toast from "react-hot-toast";

type MailboxMessage = {
  id: string;
  direction: "inbound" | "outbound";
  text: string;
  createdAt: string;
  deliveryStatus: "received" | "sending" | "sent" | "failed";
};

type MailboxThread = {
  id: string;
  requestType: "contact" | "viewing";
  name: string;
  email: string;
  phone: string;
  subject: string;
  createdAt: string;
  updatedAt: string;
  notificationStatus: "pending" | "sent" | "failed";
  messages: MailboxMessage[];
};

function formatDate(value: string) {
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function MailboxPage() {
  const [threads, setThreads] = useState<MailboxThread[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [search, setSearch] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [replyError, setReplyError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/mailbox")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load mailbox");
        return data as { threads: MailboxThread[] };
      })
      .then((data) => {
        if (!active) return;
        setThreads(data.threads);
        setSelectedId(data.threads[0]?.id || "");
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : "Could not load mailbox");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filteredThreads = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return threads;
    return threads.filter((thread) =>
      [thread.name, thread.email, thread.subject, ...thread.messages.map((item) => item.text)]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [search, threads]);

  const selected = filteredThreads.find((thread) => thread.id === selectedId) || null;

  async function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !reply.trim() || sending) return;

    setSending(true);
    setReplyError("");
    try {
      const response = await fetch(`/api/admin/mailbox/${selected.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: reply }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not send reply");
      setThreads((current) => current.map((thread) => thread.id === selected.id ? data.thread : thread));
      setReply("");
      toast.success("Reply sent");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not send reply";
      setReplyError(message);
      toast.error(message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-7">
      <header className="flex flex-col justify-between gap-4 border-b border-[#d8e4de] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-dove-green/45">Enquiries &amp; bookings</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-dove-green">Dove inbox</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-dove-green/55">Website enquiries and viewing requests arrive here. Reply from the workspace and your message is sent with Dove Lawns branding.</p>
        </div>
        <div className="inline-flex items-center gap-2 self-start border border-[#d8e4de] bg-white px-3 py-2 text-xs font-bold text-dove-green sm:self-auto">
          <Inbox className="h-4 w-4" /> {threads.length} conversation{threads.length === 1 ? "" : "s"}
        </div>
      </header>

      <section className="grid min-h-[620px] overflow-hidden border border-[#d8e4de] bg-white lg:grid-cols-[350px_minmax(0,1fr)]">
        <aside className="flex min-h-[360px] flex-col border-b border-[#d8e4de] lg:border-b-0 lg:border-r">
          <div className="border-b border-[#e5ede8] p-4">
            <label className="flex items-center gap-2 border border-[#d8e4de] px-3 py-2.5 text-dove-green/50">
              <Search className="h-4 w-4 shrink-0" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search conversations" className="min-w-0 flex-1 text-sm text-dove-green outline-none placeholder:text-dove-green/35" />
            </label>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex h-48 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-dove-green" /></div>
            ) : loadError ? (
              <div className="p-5 text-sm leading-6 text-red-700" role="alert">{loadError}</div>
            ) : filteredThreads.length ? filteredThreads.map((thread) => (
              <button key={thread.id} type="button" onClick={() => { setSelectedId(thread.id); setReplyError(""); }} className={`block w-full border-b border-[#edf1ee] p-4 text-left transition hover:bg-[#f5f8f6] ${selectedId === thread.id ? "bg-[#edf4f0]" : "bg-white"}`}>
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-dove-green">{thread.name}</span>
                    <span className="mt-1 block truncate text-xs text-dove-green/50">{thread.email}</span>
                  </span>
                  <span className="shrink-0 text-[10px] text-dove-green/40">{formatDate(thread.updatedAt)}</span>
                </span>
                <span className="mt-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-dove-green/50">
                  {thread.requestType === "viewing" ? <CalendarDays className="h-3.5 w-3.5" /> : <MessageSquareText className="h-3.5 w-3.5" />}
                  {thread.requestType === "viewing" ? "Viewing request" : "Website enquiry"}
                </span>
                <span className="mt-2 block truncate text-xs leading-5 text-dove-green/65">{thread.messages[thread.messages.length - 1]?.text || thread.subject}</span>
              </button>
            )) : (
              <div className="px-6 py-14 text-center">
                <Mail className="mx-auto h-7 w-7 text-dove-green/25" />
                <p className="mt-3 text-sm font-bold text-dove-green">{search ? "No matching conversations" : "Your inbox is clear"}</p>
                <p className="mt-1 text-xs leading-5 text-dove-green/45">{search ? "Try another name, email or keyword." : "Website enquiries and viewing requests will appear here."}</p>
              </div>
            )}
          </div>
        </aside>

        <section className="flex min-h-[500px] flex-col">
          {selected ? (
            <>
              <header className="border-b border-[#e5ede8] px-5 py-5 sm:px-7">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-xl font-bold text-dove-green">{selected.name}</h2>
                    <a href={`mailto:${selected.email}`} className="mt-1 block break-all text-sm text-dove-green/55 hover:text-dove-green">{selected.email}</a>
                    {selected.phone ? <p className="mt-1 text-xs text-dove-green/50">{selected.phone}</p> : null}
                  </div>
                  <span className="inline-flex items-center gap-1.5 self-start bg-[#edf4f0] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-dove-green">
                    {selected.requestType === "viewing" ? <CalendarDays className="h-3.5 w-3.5" /> : <MessageSquareText className="h-3.5 w-3.5" />}
                    {selected.requestType === "viewing" ? "Viewing request" : "Website enquiry"}
                  </span>
                </div>
              </header>

              <div className="flex-1 space-y-5 overflow-y-auto bg-[#fbfcfb] p-5 sm:p-7">
                <p className="text-center text-[11px] text-dove-green/40">Started {formatDate(selected.createdAt)}</p>
                {selected.messages.map((item) => (
                  <article key={item.id} className={`max-w-[90%] border p-4 sm:max-w-[80%] ${item.direction === "outbound" ? "ml-auto border-dove-green bg-dove-green text-white" : "border-[#dfe8e2] bg-white text-dove-ink"}`}>
                    <div className="flex items-center justify-between gap-4">
                      <p className={`text-[10px] font-bold uppercase tracking-[0.12em] ${item.direction === "outbound" ? "text-white/65" : "text-dove-green/50"}`}>{item.direction === "outbound" ? "Dove Lawns" : selected.name}</p>
                      <time className={`shrink-0 text-[10px] ${item.direction === "outbound" ? "text-white/45" : "text-dove-green/35"}`}>{formatDate(item.createdAt)}</time>
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{item.text}</p>
                    {item.deliveryStatus === "failed" ? <p className={`mt-3 text-xs font-bold ${item.direction === "outbound" ? "text-red-200" : "text-red-700"}`}>Email was not sent. Send a new reply to try again.</p> : null}
                    {item.deliveryStatus === "sending" ? <p className="mt-3 text-xs text-white/60">Sending…</p> : null}
                  </article>
                ))}
                {selected.notificationStatus === "failed" ? <p className="border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">The request is saved here, but the admin notification email failed to send.</p> : null}
              </div>

              <form onSubmit={sendReply} className="border-t border-[#e5ede8] bg-white p-4 sm:p-6">
                <label htmlFor="mailbox-reply" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.15em] text-dove-green/50">Reply as Dove Lawns &amp; Accommodation</label>
                <textarea id="mailbox-reply" rows={4} maxLength={5000} value={reply} onChange={(event) => setReply(event.target.value)} placeholder={`Write a thoughtful reply to ${selected.name}…`} className="w-full resize-y border border-[#d8e4de] p-3 text-sm leading-6 text-dove-ink outline-none focus:border-dove-green" />
                {replyError ? <p className="mt-2 text-xs text-red-700" role="alert">{replyError}</p> : null}
                <div className="mt-3 flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center">
                  <p className="text-[11px] text-dove-green/40">Sent using Dove Lawns&apos; configured email address.</p>
                  <button type="submit" disabled={sending || !reply.trim()} className="inline-flex items-center justify-center gap-2 bg-dove-green px-4 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    {sending ? "Sending reply…" : "Send reply"}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <Inbox className="h-9 w-9 text-dove-green/20" />
              <p className="mt-4 font-display text-lg font-bold text-dove-green">{loading ? "Loading inbox…" : "Choose a conversation"}</p>
              <p className="mt-1 max-w-sm text-sm leading-6 text-dove-green/45">Select a website enquiry or viewing request to review the details and respond.</p>
            </div>
          )}
        </section>
      </section>
    </div>
  );
}
